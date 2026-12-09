const fs = require('fs');
const path = require('path');

let withDangerousMod;
try {
  ({ withDangerousMod } = require('expo/config-plugins'));
} catch {
  try {
    ({ withDangerousMod } = require('@expo/config-plugins'));
  } catch {
    withDangerousMod = null;
  }
}

const PATCH_MARKER = 'WITH_FMT_CONSTEVAL_FIX_APPLIED';

const RUBY_POST_INSTALL_PATCH = `
    # ${PATCH_MARKER}
    # [Xcode 26 / Apple Clang 17+ Fix] Disable C++20 consteval in Pods/fmt
    # 1) Compile fmt target with C++17, enforce IPHONEOS_DEPLOYMENT_TARGET >= 15.1 for Xcode 26 (e.g. GoogleMobileAdsResources / UMP 12.0 bundles), and pass FMT_USE_CONSTEVAL=0
    installer.pods_project.build_configurations.each do |build_config|
      dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
      if dep_target.empty? || dep_target.to_f < 15.1
        build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
      end
    end
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
        if dep_target.empty? || dep_target.to_f < 15.1
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
        end
        if target.name == 'fmt'
          build_config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
        end

        defs = build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] || ['$(inherited)']
        defs = [defs] if defs.is_a?(String)
        defs << 'FMT_USE_CONSTEVAL=0' unless defs.include?('FMT_USE_CONSTEVAL=0')
        build_config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] = defs

        cpp_flags = build_config.build_settings['OTHER_CPLUSPLUSFLAGS'] || ['$(inherited)']
        cpp_flags = [cpp_flags] if cpp_flags.is_a?(String)
        cpp_flags << '-DFMT_USE_CONSTEVAL=0' unless cpp_flags.include?('-DFMT_USE_CONSTEVAL=0')
        build_config.build_settings['OTHER_CPLUSPLUSFLAGS'] = cpp_flags
      end
    end
    if installer.respond_to?(:generated_projects)
      installer.generated_projects.each do |project|
        project.targets.each do |target|
          target.build_configurations.each do |build_config|
            dep_target = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s
            if dep_target.empty? || dep_target.to_f < 15.1
              build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.1'
            end
          end
        end
      end
    end

    # 2) Safely append FMT_USE_CONSTEVAL=0 to aggregate xcconfig files without dropping existing macros
    installer.aggregate_targets.each do |agg_target|
      agg_target.xcconfigs.each_key do |config_name|
        xcconfig_path = agg_target.xcconfig_path(config_name)
        next unless File.exist?(xcconfig_path)
        xc_content = File.read(xcconfig_path)
        next if xc_content.include?('FMT_USE_CONSTEVAL=0')
        if xc_content.match?(/^GCC_PREPROCESSOR_DEFINITIONS\\s*=/)
          xc_content = xc_content.sub(/^GCC_PREPROCESSOR_DEFINITIONS\\s*=(.*)$/, 'GCC_PREPROCESSOR_DEFINITIONS =\\1 FMT_USE_CONSTEVAL=0')
        else
          xc_content << "\\nGCC_PREPROCESSOR_DEFINITIONS = $(inherited) FMT_USE_CONSTEVAL=0\\n"
        end
        if xc_content.match?(/^OTHER_CPLUSPLUSFLAGS\\s*=/)
          xc_content = xc_content.sub(/^OTHER_CPLUSPLUSFLAGS\\s*=(.*)$/, 'OTHER_CPLUSPLUSFLAGS =\\1 -DFMT_USE_CONSTEVAL=0')
        else
          xc_content << "\\nOTHER_CPLUSPLUSFLAGS = $(inherited) -DFMT_USE_CONSTEVAL=0\\n"
        end
        File.write(xcconfig_path, xc_content)
      end
    end

    # 3) Patch ALL fmt headers directly (fmt 11.0.2 uses '#  define FMT_USE_CONSTEVAL 1'
    #    with spaces after '#' and without '#ifndef FMT_USE_CONSTEVAL')
    sandbox_root = installer.sandbox.root.to_s
    fmt_headers = Dir.glob(File.join(sandbox_root, '**', 'fmt', '{base,core}.h'))
    fmt_headers += [
      File.join(sandbox_root, 'fmt', 'include', 'fmt', 'base.h'),
      File.join(sandbox_root, 'fmt', 'include', 'fmt', 'core.h'),
      File.join(__dir__, 'Pods', 'fmt', 'include', 'fmt', 'base.h'),
      File.join(__dir__, 'Pods', 'fmt', 'include', 'fmt', 'core.h')
    ]
    fmt_headers.select { |p| File.exist?(p) }.map { |p| File.realpath(p) }.uniq.each do |header_path|
      File.chmod(0644, header_path)
      src = File.read(header_path)
      patched = src.gsub(/#\\s*define\\s+FMT_USE_CONSTEVAL\\s+1\\b/, '#  define FMT_USE_CONSTEVAL 0')
      if patched != src
        File.write(header_path, patched)
        Pod::UI.puts "[withFmtConstevalFix] Patched #{header_path} (FMT_USE_CONSTEVAL=0)"
      end
    end

    # 4) Guard RNCWebView.mm against std::string(nullptr) when mainDocumentURL or title is nil on iOS/iPadOS
    rnc_webview_mm = File.join(__dir__, '..', 'node_modules', 'react-native-webview', 'apple', 'RNCWebView.mm')
    if File.exist?(rnc_webview_mm)
      File.chmod(0644, rnc_webview_mm)
      wv_src = File.read(rnc_webview_mm)
      wv_patched = wv_src.gsub(/UTF8String\\]\\)/, 'UTF8String] ?: "")')
      if wv_patched != wv_src
        File.write(rnc_webview_mm, wv_patched)
        Pod::UI.puts "[withFmtConstevalFix] Patched RNCWebView.mm for null-safe std::string conversion"
      end
    end
`;

/**
 * Injects the Ruby post_install patch AFTER react_native_post_install(...) so that
 * react_native_post_install cannot overwrite CLANG_CXX_LANGUAGE_STANDARD or flags.
 */
function injectPostInstallPatch(podfile) {
  if (podfile.includes(PATCH_MARKER)) {
    return podfile;
  }

  const postInstallIdx = podfile.indexOf('post_install do |installer|');
  if (postInstallIdx !== -1) {
    const rnCallIdx = podfile.indexOf('react_native_post_install(', postInstallIdx);
    if (rnCallIdx !== -1) {
      let depth = 0;
      let closeIdx = -1;
      for (let i = rnCallIdx + 'react_native_post_install'.length; i < podfile.length; i += 1) {
        const ch = podfile[i];
        if (ch === '(') depth += 1;
        else if (ch === ')') {
          depth -= 1;
          if (depth === 0) {
            closeIdx = i;
            break;
          }
        }
      }
      if (closeIdx !== -1) {
        const lineEnd = podfile.indexOf('\n', closeIdx);
        const insertPos = lineEnd === -1 ? podfile.length : lineEnd + 1;
        return `${podfile.slice(0, insertPos)}${RUBY_POST_INSTALL_PATCH}${podfile.slice(insertPos)}`;
      }
    }

    return podfile.replace(
      'post_install do |installer|',
      `post_install do |installer|${RUBY_POST_INSTALL_PATCH}`
    );
  }

  return `${podfile}\npost_install do |installer|${RUBY_POST_INSTALL_PATCH}\nend\n`;
}

/**
 * Fixes Xcode 26 / Apple Clang 17+ C++20 consteval compilation error in Pods/fmt
 * and guards RNCWebView.mm against null std::string crashes on iOS/iPadOS.
 */
function withFmtConstevalFix(config) {
  if (!withDangerousMod) {
    throw new Error('withFmtConstevalFix requires expo/config-plugins or @expo/config-plugins');
  }
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfilePath = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      if (!fs.existsSync(podfilePath)) {
        return cfg;
      }

      const podfile = fs.readFileSync(podfilePath, 'utf8');
      const updated = injectPostInstallPatch(podfile);
      if (updated !== podfile) {
        fs.writeFileSync(podfilePath, updated, 'utf8');
      }
      return cfg;
    },
  ]);
}

withFmtConstevalFix.injectPostInstallPatch = injectPostInstallPatch;
withFmtConstevalFix.PATCH_MARKER = PATCH_MARKER;

module.exports = withFmtConstevalFix;
