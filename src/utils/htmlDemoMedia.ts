import logo from '../assets/html-demo/logo.png?inline';
import banner from '../assets/html-demo/banner.png?inline';
import bannerWide from '../assets/html-demo/banner.webp?inline';
import bannerSmall from '../assets/html-demo/banner-small.webp?inline';
import demo from '../assets/html-demo/demo.mp4?inline';
import poster from '../assets/html-demo/poster.webp?inline';

const sources = new Map([
  ['html-demo/logo.png', logo],
  ['html-demo/banner.png', banner],
  ['html-demo/banner.webp', bannerWide],
  ['html-demo/banner-small.webp', bannerSmall],
  ['html-demo/demo.mp4', demo],
  ['html-demo/poster.webp', poster],
  // Saved drafts from earlier lessons may still use the original sample paths.
  ['https://picsum.photos/260/120', logo],
  ['https://picsum.photos/320/180', logo],
  ['https://picsum.photos/320/160', logo],
  ['https://placehold.co/900x420/1e293b/38bdf8.webp?text=WebP+Hero', bannerWide],
  ['https://placehold.co/900x420/1e293b/38bdf8.png?text=Fallback+Hero', banner],
  ['demo.mp4', demo],
  ['thumb.jpg', poster],
]);

export function inlineHtmlDemoMedia(html: string): string {
  return html.replace(
    /(\s)(srcset|src|poster)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/gi,
    (match, space, attribute, equals, doubleQuoted, singleQuoted, unquoted) => {
      const value: string = doubleQuoted ?? singleQuoted ?? unquoted;
      const replacement = attribute.toLowerCase() === 'srcset'
        ? value.replace(/(^|,\s*)([^,\s]+)/g, (candidate, prefix, url) => {
            const source = sources.get(url);
            return source ? prefix + source : candidate;
          })
        : sources.get(value.trim()) ?? value;
      return replacement === value ? match : `${space}${attribute}${equals}"${replacement}"`;
    }
  );
}
