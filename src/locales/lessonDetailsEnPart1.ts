import type { LocalizedLessonDetail } from './lessonDetailsEn';

interface CompactQuizSpec {
  id: string;
  question: string;
  options: string[];
  explanation: string;
}

interface CompactLessonSpec {
  topic: string;
  focus: string;
  objectives: string[];
  theorySections: { heading: string; body: string }[];
  codeExampleTitle: string;
  codeExampleExplanation: string;
  steps: [string, string][];
  hints: string[];
  ruleDescriptions?: Record<string, string>;
  mistake: [string, string, string];
  independent: [string, string, string, string];
  practical: {
    title: string;
    brief: string;
    instructions?: string;
    steps: string[];
    deliverable: string;
  };
  quiz: CompactQuizSpec[];
}

export function buildLocalizedLessonDetail(spec: CompactLessonSpec): LocalizedLessonDetail {
  const coreSections = spec.theorySections
    .map((s) => `### ${s.heading}\n\n${s.body}`)
    .join('\n\n');


  return {
    objectives: spec.objectives,
    theoryMarkdown: coreSections,
    codeExamples: [
      {
        title: spec.codeExampleTitle,
        explanation: spec.codeExampleExplanation,
      },
    ],
    stepByStepGuide: spec.steps.map(([title, description], idx) => ({ step: idx + 1, title, description })),
    interactiveExercise: {
      title: `Practice: ${spec.topic}`,
      instructions: spec.focus,
      task: spec.focus,
      hints: spec.hints,
      ruleDescriptions: spec.ruleDescriptions,
    },
    independentTask: {
      title: spec.independent[0],
      instructions: spec.independent[1],
      expectedOutcome: spec.independent[2],
      starterHint: spec.independent[3],
    },
    commonMistakes: [
      {
        mistake: spec.mistake[0],
        whyItHappens: spec.mistake[1],
        howToFix: spec.mistake[2],
      },
    ],
    practicalTask: spec.practical,
    quiz: spec.quiz,
    completionCriteria: [
      `Understand the core principles of ${spec.topic}`,
      'Pass all automated checks in the interactive code workshop',
      'Score at least 80% on the knowledge check quiz',
    ],
  };
}

export const LESSON_DETAILS_EN_PART1: Record<string, LocalizedLessonDetail> = {
  'fund-2': buildLocalizedLessonDetail({
    topic: 'Algorithms, CPU/RAM & Variables in Memory',
    focus: 'Write clean algorithmic conditionals and observe how JavaScript stores and evaluates variables in memory using the V8 engine.',
    objectives: [
      'Explain what an algorithm is as a finite sequence of precise instructions',
      'Understand why programs store live variables in RAM rather than directly on disk',
      'Distinguish how JavaScript executes on the V8 JIT engine in Chrome and Node.js',
    ],
    theorySections: [
      {
        heading: 'How Computers Execute Step-by-Step Instructions',
        body: 'An algorithm is a finite, unambiguous set of steps that transforms input data into an expected result. Your CPU executes instructions one after another while keeping active variables in fast Random Access Memory (RAM) so lookups take nanoseconds instead of milliseconds on disk.',
      },
      {
        heading: 'The V8 Engine & Just-In-Time (JIT) Compilation',
        body: 'Both Google Chrome and Node.js run JavaScript on Google’s V8 engine. V8 parses your source code, runs it immediately via an interpreter, and optimizes hot paths into native machine instructions using JIT compilation.',
      },
    ],
    codeExampleTitle: 'Step-by-step access check algorithm',
    codeExampleExplanation: 'This example models an explicit decision algorithm using variables in memory and conditional branching.',
    steps: [
      ['Inspect input variables', 'Review the age and permission variables stored in memory.'],
      ['Write the conditional branch', 'Evaluate the rule and print the expected confirmation string.'],
      ['Run and inspect console output', 'Execute the script in the sandbox and verify the console output.'],
    ],
    hints: [
      'Check the exact variable name and numeric threshold required by the checklist.',
      'Use console.log(...) inside the matching if branch so the output appears in the console.',
      'Confirm that the exact expected string literal is logged cleanly.',
    ],
    ruleDescriptions: {
      'r-f2-2': 'JavaScript logs the expected access confirmation string (`Dostęp przyznany`)',
    },
    mistake: [
      'Confusing assignment (=) with strict equality (===) inside conditions',
      'A single equals sign overwrites a variable instead of comparing values.',
      'Always use === or >= inside if(...) conditions.',
    ],
    independent: [
      'Extend the algorithm with a VIP override',
      'Add a boolean isVip flag that grants access even when the standard threshold is not met.',
      'Both VIP users and users meeting the age requirement receive access confirmation.',
      'Combine conditions with the logical OR operator (||).',
    ],
    practical: {
      title: 'Mini Algorithm Flowchart & Script',
      brief: 'Design a deterministic input-process-output routine for verifying ticket eligibility.',
      steps: [
        'Define input variables for age and ticket status.',
        'Branch cleanly with if / else statements.',
        'Log clear diagnostic output for each branch.',
        'Test edge values (0, 17, 18, 65) in the console.',
      ],
      deliverable: 'A working JavaScript decision script verified against boundary inputs.',
    },
    quiz: [
      {
        id: 'q-f-algo-1',
        question: 'What is the V8 engine used in Google Chrome and Node.js?',
        options: [
          'A CSS grid layout preprocessor',
          'A high-performance JavaScript runtime that executes and JIT-compiles JS to machine instructions',
          'A relational SQL database server',
          'A tool for compressing PNG images',
        ],
        explanation: 'V8 parses and JIT-compiles JavaScript into optimized machine code for both Chrome and Node.js.',
      },
      {
        id: 'q-f-algo-2',
        question: 'What is an algorithm in computer science?',
        options: [
          'A finite, precisely defined sequence of steps transforming inputs into a solution',
          'A physical memory module soldered onto the motherboard',
          'Any random trial-and-error guess without termination',
          'A visual color palette used in web design',
        ],
        explanation: 'An algorithm is a well-defined, terminating sequence of operations solving a specific problem.',
      },
      {
        id: 'q-f-algo-3',
        question: 'Why do running programs store active variables in RAM instead of exclusively on a hard drive?',
        options: [
          'RAM provides orders-of-magnitude faster read/write access so the CPU can update variables immediately',
          'Hard drives cannot store numbers or strings',
          'RAM keeps all files permanently even without power',
          'JavaScript syntax forbids reading files from disk',
        ],
        explanation: 'RAM is volatile high-speed memory designed for fast CPU reads and writes during program execution.',
      },
    ],
  }),

  'fund-3': buildLocalizedLessonDetail({
    topic: 'VS Code Setup, Shortcuts & Auto-Formatting',
    focus: 'Configure clean workspace metadata and practice Prettier + ESLint conventions used in every professional VS Code setup.',
    objectives: [
      'Distinguish the roles of Prettier (formatting) and ESLint (linting & bug detection)',
      'Navigate large codebases rapidly with VS Code Quick Open (Ctrl/Cmd + P)',
      'Enable Format on Save to enforce consistent team code style automatically',
    ],
    theorySections: [
      {
        heading: 'Prettier vs ESLint: Two Complementary Guards',
        body: 'Prettier focuses purely on visual formatting: indentation, quotes, trailing commas, and line wrapping. ESLint analyzes your abstract syntax tree to catch bugs, unused variables, and unsafe patterns before code ever runs.',
      },
      {
        heading: 'Keyboard-First Editing Productivity',
        body: 'Using Ctrl+P (Cmd+P on macOS) to jump directly to any file and enabling Format on Save eliminates manual reformatting and saves hours every week.',
      },
    ],
    codeExampleTitle: 'Recommended .vscode/settings.json configuration',
    codeExampleExplanation: 'Enables automatic Prettier formatting on save and consistent two-space indentation across the project.',
    steps: [
      ['Review workspace settings', 'Inspect the editor configuration properties in the starter file.'],
      ['Add formatting rules', 'Ensure Format on Save and Prettier defaults are properly declared.'],
      ['Verify configuration', 'Run the automated checklist to confirm every required setting is present.'],
    ],
    hints: [
      'Check the HTML/JS structure requested in the live checklist.',
      'Include clear labels for Prettier and ESLint configuration items.',
      'Verify exact tag names and keywords before clicking Check code.',
    ],
    mistake: [
      'Running conflicting formatters simultaneously in VS Code',
      'Two extensions competing on save create noisy diffs on every commit.',
      'Set Prettier explicitly as editor.defaultFormatter and turn off overlapping ESLint style rules.',
    ],
    independent: [
      'Add a tabSize rule to your editor configuration',
      'Extend the settings snippet with "editor.tabSize": 2 and "files.autoSave": "onFocusChange".',
      'Your workspace enforces uniform 2-space indentation automatically.',
      'Add both key-value entries inside the JSON settings object.',
    ],
    practical: {
      title: 'Team-Ready VS Code Workspace Profile',
      brief: 'Prepare a clean .vscode/settings.json and extensions checklist for a TypeScript + React repository.',
      steps: [
        'Enable editor.formatOnSave.',
        'Assign esbenp.prettier-vscode as the default formatter.',
        'Enable ESLint code actions on save.',
      ],
      deliverable: 'A reproducible VS Code settings configuration ready to commit to Git.',
    },
    quiz: [
      {
        id: 'q-f-vsc-1',
        question: 'How does Prettier differ from ESLint?',
        options: [
          'Prettier formats code style and indentation, while ESLint detects syntax issues and potential logic bugs',
          'ESLint only changes fonts, while Prettier deploys apps to the cloud',
          'Prettier replaces TypeScript compilation entirely',
          'Both tools are identical and cannot be used together',
        ],
        explanation: 'Prettier handles deterministic formatting whereas ESLint catches code-quality and correctness problems.',
      },
      {
        id: 'q-f-vsc-2',
        question: 'Which VS Code keyboard shortcut opens Quick Open to jump to any file by name?',
        options: [
          'Ctrl + P (or Cmd + P on macOS)',
          'Alt + F4',
          'Ctrl + Shift + Delete',
          'F11',
        ],
        explanation: 'Ctrl/Cmd + P opens Quick Open so you can fuzzy-search and open project files in milliseconds.',
      },
      {
        id: 'q-f-vsc-3',
        question: 'Why should developers enable "Format on Save" in their code editor?',
        options: [
          'It automatically normalizes indentation, quotes, and semicolons on every save, keeping diffs clean across the team',
          'It automatically pushes every saved file to production',
          'It skips TypeScript type checking',
          'It deletes all comments from source files',
        ],
        explanation: 'Format on Save guarantees consistent styling effortlessly and prevents formatting noise in pull requests.',
      },
    ],
  }),

  'fund-4': buildLocalizedLessonDetail({
    topic: 'Terminal Foundations: Navigating & Managing Files',
    focus: 'Practice essential POSIX shell commands (pwd, ls -a, cd .., mkdir) for fast project navigation.',
    objectives: [
      'Navigate up and down directory trees using cd and cd ..',
      'Reveal hidden configuration files such as .env and .gitignore with ls -a',
      'Create clean project directories from the terminal using mkdir',
    ],
    theorySections: [
      {
        heading: 'Why Every Developer Masters the Command Line (Bash/Zsh vs Windows PowerShell)',
        body: 'The terminal gives you direct, scriptable control over files, Git, package managers, tests, and servers. In macOS/Linux/Git Bash/WSL2 you use POSIX commands (`pwd`, `ls -la`, `cd ..`, `mkdir -p src/components`, `touch src/index.ts`), whereas in Windows PowerShell the native equivalents are `Get-Location` (alias `pwd`), `Get-ChildItem -Force` (reveals hidden dotfiles like `.env`), `Set-Location ..` (`cd ..`), `New-Item -ItemType Directory -Path src/components -Force`, and `New-Item -ItemType File -Path src/index.ts`.',
      },
      {
        heading: 'Hidden Dotfiles, Relative Paths & Pre-Flight Checks Before npm run dev',
        body: 'Files beginning with a dot (`.gitignore`, `.env`) are hidden by default: pass `-a` (`ls -la`) in Bash/Zsh or `-Force` (`Get-ChildItem -Force`) in PowerShell to inspect them. Before running `npm install` or `npm run dev`, always verify your current working directory (`pwd` / `Get-Location`) and confirm that `package.json` exists in that exact directory (`ls -la`), preventing `ENOENT: could not read package.json` errors.',
      },
    ],
    codeExampleTitle: 'Core terminal navigation workflow',
    codeExampleExplanation: 'Demonstrates inspecting the working directory, listing hidden files, creating src, and navigating cleanly.',
    steps: [
      ['Inspect the starter commands', 'Review the existing markup and command list in the editor.'],
      ['Add required CLI commands', 'Include the directory creation and navigation commands specified in the checklist.'],
      ['Validate your answer', 'Run Check code to confirm all terminal rules pass.'],
    ],
    hints: [
      'Remember that mkdir creates a directory and cd .. moves up one level.',
      'Use ls -a to display hidden dotfiles starting with a period.',
      'Double-check spelling of every command shown in the checklist.',
    ],
    mistake: [
      'Running rm -rf with an unintended path or trailing space',
      'Terminal deletion bypasses the operating system Recycle Bin permanently.',
      'Always verify your location with pwd and list contents with ls before deleting anything.',
    ],
    independent: [
      'Create a nested folder structure in one command',
      'Use mkdir -p src/components/ui to create intermediate folders automatically.',
      'All nested folders are created without raising a missing parent directory error.',
      'The -p flag tells mkdir to create parent directories as needed.',
    ],
    practical: {
      title: 'CLI Project Scaffolding Drill',
      brief: 'Bootstrap a clean web project directory tree exclusively via terminal commands.',
      steps: [
        'Run pwd to confirm your starting folder.',
        'Create a workspace folder with mkdir my-app and enter it.',
        'Create src and public folders inside my-app.',
        'Verify hidden and visible files using ls -a.',
      ],
      deliverable: 'A clean scaffolded project directory created purely through shell commands.',
    },
    quiz: [
      {
        id: 'q-f2-1',
        question: 'Which terminal command moves up one level to the parent directory?',
        options: ['cd /root', 'cd ..', 'ls --up', 'mkdir ..'],
        explanation: 'Two dots (..) represent the parent directory in POSIX and Windows shells, so cd .. moves up one level.',
      },
      {
        id: 'q-f2-2',
        question: 'What does the -a flag do in the command ls -a?',
        options: [
          'Sorts files alphabetically only',
          'Lists all files, including hidden dotfiles starting with a period (e.g. .env, .gitignore)',
          'Deletes empty folders automatically',
          'Archives all files into a ZIP package',
        ],
        explanation: 'The -a (--all) flag reveals hidden files whose names start with a leading dot.',
      },
      {
        id: 'q-f2-3',
        question: 'Which terminal command creates a new empty directory named "src"?',
        options: ['mkdir src', 'cd src', 'pwd src', 'cat src'],
        explanation: 'mkdir (make directory) creates a new folder with the given name.',
      },
    ],
  }),

  'fund-6': buildLocalizedLessonDetail({
    topic: 'Reading Error Messages & Browser DevTools (F12)',
    focus: 'Interpret JavaScript stack traces, inspect HTTP traffic in the Network tab, and handle runtime errors gracefully in UI.',
    objectives: [
      'Diagnose TypeError stack traces by reading the message and top frame first',
      'Inspect outgoing HTTP requests, status codes, headers, and JSON payloads in DevTools Network',
      'Surface user-friendly error banners and retry actions instead of silent crashes',
    ],
    theorySections: [
      {
        heading: 'How to Read a Stack Trace Calmly',
        body: 'An error message like TypeError: Cannot read properties of undefined (reading "id") tells you both what failed and where. The first frame immediately below the message points to the exact file and line that threw.',
      },
      {
        heading: 'Mastering the Console & Network Tabs',
        body: 'Press F12 to inspect DOM nodes, log structured objects in the Console, and open the Network tab to verify whether a bug originates on the frontend or from a 401/404/500 backend response.',
      },
    ],
    codeExampleTitle: 'Defensive error handling & DevTools inspection',
    codeExampleExplanation: 'Uses optional chaining and explicit status checks to prevent undefined crashes and present clear recovery feedback.',
    steps: [
      ['Inspect the error container', 'Review the UI markup designed to display diagnostic state.'],
      ['Add resilient error feedback', 'Render a clear error state and retry button in the markup.'],
      ['Verify checks', 'Run Check code to validate the error-state UI and logic.'],
    ],
    hints: [
      'Include clear error alert markup with a retry action button.',
      'Check the exact text labels expected by the automated checklist.',
      'Guard potentially undefined properties before accessing nested fields.',
    ],
    ruleDescriptions: {
      'r-f6-2': 'HTML markup includes the error message label (`Wystąpił błąd`)',
      'r-f6-3': 'HTML markup includes the retry button label (`Spróbuj ponownie`)',
    },
    mistake: [
      'Ignoring the top line of a stack trace and guessing randomly',
      'Random edits introduce new bugs instead of fixing the root cause.',
      'Always read the exact exception type, offending property name, and top file:line frame first.',
    ],
    independent: [
      'Add a structured console.error diagnostic log',
      'Log the failing endpoint URL and HTTP status code when a request fails.',
      'Developers can trace failing API requests immediately in DevTools.',
      'Pass an object `{ url, status }` as the second argument to console.error.',
    ],
    practical: {
      title: 'Live DevTools Debugging Checklist',
      brief: 'Audit a failing UI state using Console, Breakpoints, and Network inspection.',
      steps: [
        'Reproduce the TypeError in the sandbox console.',
        'Trace the offending variable back to its source line.',
        'Add defensive guards and a clean fallback UI message.',
      ],
      deliverable: 'A crash-free UI component with clear error messaging and retry action.',
    },
    quiz: [
      {
        id: 'q-f3-1',
        question: 'What does the error "TypeError: Cannot read properties of undefined (reading \'id\')" mean?',
        options: [
          'The CSS stylesheet failed to load',
          'The code attempted to access .id on a variable whose value is undefined',
          'The browser ran out of disk space',
          'The HTML document is missing a footer tag',
        ],
        explanation: 'JavaScript throws this TypeError whenever you read a property on undefined or null.',
      },
      {
        id: 'q-f3-2',
        question: 'Which line in a standard JavaScript stack trace points directly to where the error was thrown?',
        options: [
          'The very last line of the entire file',
          'The first stack frame immediately beneath the error message',
          'Only lines inside node_modules',
          'Stack traces do not include line numbers',
        ],
        explanation: 'The top frame right below the error message shows the exact call site where the exception occurred.',
      },
      {
        id: 'q-f3-3',
        question: 'What is the primary purpose of the "Network" tab in Browser DevTools (F12)?',
        options: [
          'Inspecting all HTTP requests sent by the page, including status codes (200, 401, 500), headers, and JSON responses',
          'Editing system BIOS settings',
          'Writing SQL migrations directly on the user’s computer',
          'Formatting JavaScript files with Prettier',
        ],
        explanation: 'The Network panel reveals every request/response lifecycle so you can debug API calls with precision.',
      },
    ],
  }),

  'fund-5': buildLocalizedLessonDetail({
    topic: 'Project Security: .env Files & .gitignore Hygiene',
    focus: 'Separate private secrets from public Git repositories using .env, .env.example, and .gitignore.',
    objectives: [
      'Keep database credentials and API keys out of Git commits via .gitignore',
      'Document required environment variables safely using .env.example',
      'Exclude generated dependency folders like node_modules from version control',
    ],
    theorySections: [
      {
        heading: 'Server Secrets vs Public Browser Variables (VITE_* / NEXT_PUBLIC_*)',
        body: 'In Full Stack apps, environment variables fall into two strict categories: (1) Server-only secrets (`DATABASE_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`), read exclusively inside Node.js via `process.env` and never exposed to browsers; and (2) Public browser configuration (`VITE_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`), which bundlers inline directly into public client JavaScript bundles visible in DevTools. Never prefix a private secret with `VITE_` or `NEXT_PUBLIC_`.',
      },
      {
        heading: '.env.example Onboarding & Emergency Secret Rotation After a Git Leak',
        body: 'Commit a safe `.env.example` template with placeholder values while keeping `.env` and `.env.local` in `.gitignore`. If a secret is ever accidentally committed to Git, simply adding `.env` to `.gitignore` in a later commit does NOT rescue it — the key remains permanently visible in `git log` history. You must immediately revoke and rotate (regenerate) the compromised key in your provider dashboard (Stripe, AWS, Neon, OpenAI) and purge the file from Git history (`git rm --cached .env`).',
      },
    ],
    codeExampleTitle: 'Safe .gitignore and .env.example pair',
    codeExampleExplanation: 'Ignores real .env files and node_modules while documenting required configuration keys cleanly.',
    steps: [
      ['Inspect environment rules', 'Check which secret files and dependency folders must be ignored.'],
      ['Complete the configuration', 'Add .env and node_modules entries cleanly as required.'],
      ['Verify security checks', 'Run Check code to verify secret hygiene rules pass.'],
    ],
    hints: [
      'Ensure .env is listed in the ignore rules so real credentials are never committed.',
      'Include .env.example as the safe template for teammates.',
      'Exclude node_modules because dependencies are restored via npm install.',
    ],
    mistake: [
      'Committing .env once and assuming a later delete commit erases the secret',
      'Git history permanently preserves previously committed blobs even after deleting the file.',
      'Immediately rotate any accidentally committed secret and add .env to .gitignore from day one.',
    ],
    independent: [
      'Add build output directories to .gitignore',
      'Exclude dist/ and coverage/ alongside .env and node_modules.',
      'Git status stays clean after running production builds and test coverage.',
      'List one ignored path pattern per line.',
    ],
    practical: {
      title: 'Repository Secret Hygiene Audit',
      brief: 'Prepare a secure repository baseline before your first git push.',
      instructions: 'Create a complete .gitignore and .env.example checklist protecting private keys and build artifacts.',
      steps: [
        'Add .env and .env.local to .gitignore.',
        'Add node_modules/ and dist/ to .gitignore.',
        'Document non-secret key names in .env.example.',
      ],
      deliverable: 'A clean, leak-free repository configuration template.',
    },
    quiz: [
      {
        id: 'q-fund5-1',
        question: 'Why must a .env file containing API keys and database passwords always be listed in .gitignore?',
        options: [
          'Automated bots scan public GitHub repositories within seconds and can steal leaked credentials, causing security breaches and financial loss',
          'Git refuses to track files starting with a period',
          'Adding .env to .gitignore doubles CPU speed',
          'Browsers automatically execute .env files as CSS',
        ],
        explanation: 'Never commit real credentials to Git; keep them in ignored .env files or managed secret stores.',
      },
      {
        id: 'q-fund5-2',
        question: 'What should be committed to Git as a safe configuration template for teammates instead of the real .env file?',
        options: [
          'A .env.example file containing only variable names with blank or placeholder values',
          'A plain-text passwords.txt file',
          'A screenshot of production keys',
          'The entire node_modules directory',
        ],
        explanation: '.env.example documents required configuration keys without exposing sensitive values.',
      },
      {
        id: 'q-fund5-3',
        question: 'Why do developers also add node_modules to .gitignore?',
        options: [
          'It contains thousands of package files that every developer can deterministically reinstall with npm install from package.json and lockfiles',
          'Node.js deletes node_modules if it is tracked in Git',
          'Git does not support JavaScript files',
          'npm install only works when package.json is deleted',
        ],
        explanation: 'Dependencies belong in package.json and lockfiles, not bloated Git history.',
      },
    ],
  }),

  'html-11': buildLocalizedLessonDetail({
    topic: 'Advanced Links: target="_blank", Anchors, mailto & tel',
    focus: 'Build secure external links with rel="noopener noreferrer", in-page anchor jumps (#section), and native mailto/tel links.',
    objectives: [
      'Open external URLs safely in a new tab using target="_blank" and rel="noopener noreferrer"',
      'Jump smoothly to page sections using fragment identifiers like href="#pricing"',
      'Trigger email clients and phone dialers cleanly with mailto: and tel: schemes',
    ],
    theorySections: [
      {
        heading: 'Safe External Links & In-Page Anchors',
        body: 'When opening external links in a new tab via target="_blank", always pair them with rel="noopener noreferrer" to prevent tabnabbing via window.opener. For same-page navigation, link href="#section-id" to an element with a matching id.',
      },
      {
        heading: 'Specialized Link Schemes',
        body: 'HTML anchors support protocol schemes beyond https://: use mailto:name@domain.com for email actions and tel:+15551234567 for one-tap mobile calls.',
      },
    ],
    codeExampleTitle: 'External, anchor, and contact links in HTML5',
    codeExampleExplanation: 'Demonstrates safe new-tab links, internal section anchors, and direct email/phone links.',
    steps: [
      ['Add an external link', 'Use target="_blank" with rel="noopener noreferrer".'],
      ['Create an anchor jump', 'Match href="#..." to an element id on the page.'],
      ['Test link attributes', 'Run Check code to verify all link requirements pass.'],
    ],
    hints: [
      'Always pair target="_blank" with rel="noopener noreferrer".',
      'Anchor links begin with # followed by the target section id.',
      'Use mailto: for email addresses and tel: for phone numbers.',
    ],
    mistake: [
      'Using target="_blank" without rel="noopener noreferrer"',
      'Older browsers expose window.opener, letting external tabs redirect your original page.',
      'Always add rel="noopener noreferrer" to external new-tab links.',
    ],
    independent: [
      'Add a Back to Top anchor link',
      'Add id="top" to the header and a footer link <a href="#top">Back to top</a>.',
      'Clicking the footer link scrolls smoothly back to the top of the document.',
      'Ensure the id attribute has no # prefix while href includes #.',
    ],
    practical: {
      title: 'Accessible Contact & Navigation Strip',
      brief: 'Build a semantic header/footer navigation bar using internal anchors, external docs links, and contact schemes.',
      steps: [
        'Add an in-page anchor link to a target section.',
        'Add a safe external documentation link with rel="noopener noreferrer".',
      ],
      deliverable: 'A verified HTML navigation snippet with secure external and anchor links.',
    },
    quiz: [
      {
        id: 'q-h11-1',
        question: 'Which attribute opens a link in a new browser tab when clicked?',
        options: [
          'target="_blank" (paired with rel="noopener noreferrer")',
          'open="new-tab"',
          'window="popup"',
          'href="blank"',
        ],
        explanation: 'target="_blank" opens the URL in a new tab; pairing it with rel="noopener noreferrer" keeps the origin tab secure.',
      },
      {
        id: 'q-h11-2',
        question: 'How should you write href on a link that scrolls down to <section id="cennik"> on the same page?',
        options: ['href="#cennik"', 'href=".cennik"', 'href="@cennik"', 'href="/id/cennik"'],
        explanation: 'A leading hash (#) targets the element with that exact id on the current page.',
      },
      {
        id: 'q-h11-3',
        question: 'Why should external target="_blank" links include rel="noopener noreferrer"?',
        options: [
          'For security and privacy — it blocks the newly opened tab from accessing window.opener on the originating page',
          'Because browsers refuse to render blue link underlines without it',
          'It compresses images on the target website',
          'It disables HTTPS encryption',
        ],
        explanation: 'noopener prevents reverse tabnabbing attacks via window.opener, and noreferrer omits the Referer header.',
      },
    ],
  }),

  'html-4': buildLocalizedLessonDetail({
    topic: 'Images (img), Captions (figure/figcaption) & Lazy Loading',
    focus: 'Embed accessible, performance-friendly images with meaningful alt descriptions, figure captions, and loading="lazy".',
    objectives: [
      'Specify image sources with src and accessible descriptions with alt',
      'Group editorial images with captions using <figure> and <figcaption>',
      'Defer below-the-fold image downloads with native loading="lazy"',
    ],
    theorySections: [
      {
        heading: 'Accessible & Resilient Images',
        body: 'Every informative <img> needs a concise alt description so screen readers convey its meaning, fallback text appears if the asset fails to load, and search engines index the visual context.',
      },
      {
        heading: 'Native Performance with loading="lazy"',
        body: 'Adding loading="lazy" instructs the browser to postpone fetching off-screen images until the user scrolls near them, speeding up initial page loads dramatically.',
      },
    ],
    codeExampleTitle: 'Semantic figure with lazy-loaded image',
    codeExampleExplanation: 'Combines figure, img with alt and loading="lazy", and figcaption cleanly.',
    steps: [
      ['Wrap with <figure>', 'Place your image and caption inside a semantic figure block.'],
      ['Add src, alt, and loading', 'Provide clear alt text and loading="lazy".'],
      ['Add <figcaption>', 'Describe the visual concisely underneath the image.'],
    ],
    hints: [
      '<img> is a void tag — it does not take a closing </img> tag.',
      'Always include a descriptive alt attribute describing what the image shows.',
      'Use loading="lazy" for images positioned below the initial viewport.',
    ],
    mistake: [
      'Leaving alt empty or writing generic placeholders like alt="image"',
      'Screen-reader users lose context and accessibility audits flag missing alt text.',
      'Describe the actual subject concisely (or use alt="" solely for purely decorative graphics).',
    ],
    independent: [
      'Set explicit width and height attributes on <img>',
      'Reserve intrinsic image dimensions so the layout never jumps while loading.',
      'Prevents Cumulative Layout Shift (CLS) in Core Web Vitals.',
      'Add numeric width="640" height="360" attributes alongside src and alt.',
    ],
    practical: {
      title: 'Accessible Gallery Card',
      brief: 'Create a semantic image card combining figure, descriptive alt text, and lazy loading.',
      steps: [
        'Wrap an <img> inside <figure>.',
        'Provide a meaningful alt attribute and loading="lazy".',
        'Add a matching <figcaption>.',
      ],
      deliverable: 'An accessible, fast-loading HTML image block.',
    },
    quiz: [
      {
        id: 'q-h4-1',
        question: 'Which attribute on <img> specifies the path or URL of the image file?',
        options: ['src (source)', 'href', 'path', 'link'],
        explanation: 'The src attribute defines the image URL or relative file path.',
      },
      {
        id: 'q-h4-2',
        question: 'Why should every meaningful <img> element include a clear alt attribute?',
        options: [
          'It describes the visual for screen readers, acts as fallback text if loading fails, and improves SEO',
          'It automatically converts JPG images into SVG',
          'It changes the browser background color',
          'HTML5 throws a fatal crash without alt',
        ],
        explanation: 'Alternative text is essential for WCAG accessibility, resilience, and search engine understanding.',
      },
      {
        id: 'q-h4-3',
        question: 'What does adding loading="lazy" to an <img> tag do?',
        options: [
          'The browser defers downloading the image until the user scrolls close to it',
          'The image renders in grayscale',
          'The image is deleted after 5 seconds',
          'It forces the browser to preload the image before HTML finishes parsing',
        ],
        explanation: 'Native lazy loading reduces initial bandwidth and speeds up Largest Contentful Paint.',
      },
    ],
  }),

  'html-12': buildLocalizedLessonDetail({
    topic: 'Semantic Data Tables (table, thead, tbody, th, td, colspan)',
    focus: 'Structure tabular datasets cleanly with thead, tbody, tfoot, header cells (th), and column spanning (colspan).',
    objectives: [
      'Separate table headers (thead / th) from table body data (tbody / td)',
      'Merge horizontal cells cleanly using colspan',
      'Improve screen-reader navigation and print pagination using semantic table sections',
    ],
    theorySections: [
      {
        heading: 'Accessible Tabular Data Structure',
        body: 'Use HTML tables strictly for structured tabular data—never for general page layouts. Dividing tables into <thead>, <tbody>, and <tfoot> allows assistive technology, CSS, and browser printing engines to interpret headers and summaries properly.',
      },
      {
        heading: 'Headers (<th>) vs Data Cells (<td>)',
        body: '<th> designates column or row headings (bold and semantically linked to data cells), whereas <td> holds individual cell values. Use colspan="2" to span a cell across multiple columns.',
      },
    ],
    codeExampleTitle: 'Structured pricing & schedule table',
    codeExampleExplanation: 'Uses thead, tbody, tfoot, th, td, and colspan for clean tabular presentation.',
    steps: [
      ['Create table sections', 'Add <thead> and <tbody> inside <table>.'],
      ['Define header and data rows', 'Use <th> inside header rows and <td> for data values.'],
      ['Verify structure', 'Run Check code to validate table semantics.'],
    ],
    hints: [
      'Each row is wrapped in <tr>...</tr>.',
      'Use <th> for column titles and <td> for regular values.',
      'Use colspan="2" when a summary or banner cell spans two columns.',
    ],
    mistake: [
      'Using <td> everywhere instead of <th> for column headings',
      'Screen readers cannot announce which column each value belongs to.',
      'Always mark header cells with <th scope="col"> inside <thead>.',
    ],
    independent: [
      'Add a <tfoot> summary row with colspan',
      'Include a total row at the bottom of your table spanning the first two columns.',
      'The footer visually and semantically summarizes the dataset.',
      'Use <td colspan="2">Total</td> followed by the summary metric cell.',
    ],
    practical: {
      title: 'Course Schedule Table',
      brief: 'Build a clean 3-column HTML data table with semantic sections and a summary footer.',
      steps: [
        'Add <thead> with three <th> column headers.',
        'Add <tbody> rows using <td> and a <tfoot> summary row.',
      ],
      deliverable: 'A well-structured, accessible HTML5 table.',
    },
    quiz: [
      {
        id: 'q-h12-1',
        question: 'How does a <th> cell differ from a <td> cell in an HTML table?',
        options: [
          '<th> defines a semantic header cell (column/row title), whereas <td> holds standard table data',
          '<td> can only contain numbers while <th> only holds links',
          '<th> creates a new row automatically',
          'There is no difference between them',
        ],
        explanation: '<th> provides semantic heading metadata for assistive tech and styling, while <td> holds data values.',
      },
      {
        id: 'q-h12-2',
        question: 'Which attribute merges two adjacent cells in the same row into one wider cell?',
        options: ['colspan="2"', 'merge="2"', 'width="2cols"', 'spanrow="2"'],
        explanation: 'colspan specifies how many horizontal columns a cell should span.',
      },
      {
        id: 'q-h12-3',
        question: 'Why should structured HTML tables be divided into <thead>, <tbody>, and <tfoot>?',
        options: [
          'It clarifies structure for screen readers, allows independent styling per section, and repeats headers across printed pages',
          'Tables cannot render borders without <tfoot>',
          'It encrypts numeric table cells automatically',
          'It replaces the need for <tr> tags',
        ],
        explanation: 'Semantic table sections improve accessibility, maintainability, and scrolling/printing behavior.',
      },
    ],
  }),

  'html-9': buildLocalizedLessonDetail({
    topic: 'Grouping Elements (div, span), Classes, IDs & data-* Attributes',
    focus: 'Distinguish block containers (div) from inline wrappers (span) and target elements cleanly with class, unique id, and custom data-* attributes.',
    objectives: [
      'Differentiate block-level <div> containers from inline <span> elements',
      'Apply reusable class names and page-unique id identifiers properly',
      'Attach structured metadata to DOM nodes with HTML5 data-* attributes',
    ],
    theorySections: [
      {
        heading: 'Block vs Inline Containers',
        body: '<div> is a generic block-level container that starts on a new line and spans available width, ideal for grouping layout sections when no semantic tag fits. <span> is an inline wrapper used to style or highlight a word or phrase inside a single line of text.',
      },
      {
        heading: 'Reusable Classes vs Unique IDs',
        body: 'A class can be shared across dozens of cards or buttons, whereas an id must be unique across the entire HTML document so anchor links, labels, and document.getElementById() target one exact element.',
      },
    ],
    codeExampleTitle: 'Grouping card content with div, span, and data-*',
    codeExampleExplanation: 'Shows block grouping, inline badge styling, unique id, and custom data-id attributes.',
    steps: [
      ['Group card elements with <div>', 'Wrap related content inside a classed block container.'],
      ['Highlight inline text with <span>', 'Style a short phrase inline without breaking the paragraph.'],
      ['Add unique id and data-*', 'Verify your markup against the live checklist.'],
    ],
    hints: [
      'Use class="..." for reusable styles and id="..." for a single unique element.',
      'Use <span> for inline text highlights inside a paragraph.',
    ],
    mistake: [
      'Reusing the exact same id="card" on multiple elements',
      'Duplicate IDs break label associations, anchor links, and JavaScript queries.',
      'Use class="card" for repeated components and keep every id unique.',
    ],
    independent: [
      'Add a custom data-role attribute',
      'Attach data-role="featured" to your container card so JavaScript can read element.dataset.role.',
      'The custom metadata is accessible cleanly without polluting standard HTML attributes.',
      'Custom attributes always begin with the data- prefix.',
    ],
    practical: {
      title: 'Profile Badge Component Markup',
      brief: 'Build a structured card using div for layout grouping, span for inline status text, and data-* metadata.',
      steps: [
        'Create a container <div> with a unique id and reusable class.',
        'Highlight a status keyword inline using <span>.',
        'Attach a custom data-* attribute.',
      ],
      deliverable: 'Clean, well-structured container markup ready for CSS and JS hooks.',
    },
    quiz: [
      {
        id: 'q-h9-1',
        question: 'What is the main difference between <div> and <span>?',
        options: [
          '<div> is a block-level container starting on a new line, whereas <span> is an inline wrapper operating within a line of text',
          '<span> is only allowed inside <head>',
          '<div> can only contain images',
          'Both render identically as inline text',
        ],
        explanation: '<div> creates a block box for layout sections while <span> wraps inline content without line breaks.',
      },
      {
        id: 'q-h9-2',
        question: 'What is the core rule for using the id attribute on an HTML page?',
        options: [
          'Every id value must be unique within the document — never assign the same id to multiple elements',
          'Every element must share the same id="main"',
          'IDs can only contain uppercase letters',
          'IDs cannot be targeted in CSS',
        ],
        explanation: 'Unique IDs guarantee predictable DOM lookups, label bindings, and fragment navigation.',
      },
      {
        id: 'q-h9-3',
        question: 'When should you choose <span> instead of <div>?',
        options: [
          'When styling or highlighting a short fragment of text inline inside a sentence',
          'When wrapping the entire page header and navigation',
          'When embedding an external video stream',
          'When defining a table row',
        ],
        explanation: '<span> preserves inline text flow while giving you a styling or scripting hook.',
      },
    ],
  }),

  'html-2': buildLocalizedLessonDetail({
    topic: 'Semantic HTML5 Page Layout (header, nav, main, article, footer)',
    focus: 'Replace generic div soup with meaningful HTML5 landmarks (header, nav, main, section, article, footer) for accessibility and SEO.',
    objectives: [
      'Wrap the primary unique content of a page inside a single <main> landmark',
      'Use <nav> for primary navigation links and <header>/<footer> for landmarks',
      'Distinguish self-contained <article> units from thematic <section> groupings',
    ],
    theorySections: [
      {
        heading: 'Why Semantic Landmarks Matter',
        body: 'Screen readers let visually impaired visitors jump straight to <nav>, <main>, or <footer> landmarks in one keystroke. Search engines also use semantic tags to identify your core content reliably.',
      },
      {
        heading: '<article> vs <section>',
        body: 'Use <article> for standalone content that makes sense even when syndicated independently (like a blog post or product card). Use <section> to group a thematic slice of a larger document.',
      },
    ],
    codeExampleTitle: 'Semantic HTML5 application layout',
    codeExampleExplanation: 'Illustrates header, nav, main, article, and footer working together without div soup.',
    steps: [
      ['Define header and nav', 'Add a top <header> containing a <nav> list.'],
      ['Wrap primary content in <main>', 'Place your core <article> or <section> inside <main>.'],
      ['Add a closing <footer>', 'Verify all semantic landmarks pass the automated checklist.'],
    ],
    hints: [
      'Include only one visible <main> landmark per page.',
      'Wrap primary navigation links inside <nav>.',
      'Use <article> for standalone posts or cards and <footer> at the bottom.',
    ],
    mistake: [
      'Nesting multiple <main> landmarks or building everything with plain <div> elements',
      'Assistive technologies lose clear landmark navigation and SEO clarity drops.',
      'Use header, nav, main, article/section, and footer for structural regions.',
    ],
    independent: [
      'Add a complementary <aside> sidebar',
      'Insert an <aside> block with related links alongside your main article.',
      'Secondary content is clearly distinguished from primary content.',
      'Place <aside> adjacent to the primary content block.',
    ],
    practical: {
      title: 'Semantic Blog Layout Skeleton',
      brief: 'Refactor a div-only page skeleton into clean HTML5 landmarks.',
      steps: [
        'Structure <header>, <nav>, <main>, <article>, and <footer>.',
        'Verify proper heading hierarchy starting with <h1>.',
      ],
      deliverable: 'An accessible, SEO-ready semantic HTML5 layout.',
    },
    quiz: [
      {
        id: 'q-h2-1',
        question: 'What is the purpose of the <main> element on a web page?',
        options: [
          'Loading external JavaScript libraries',
          'Wrapping the dominant, unique primary content of the page (used once per page)',
          'Displaying copyright notices at the bottom',
          'Creating a dropdown select menu',
        ],
        explanation: '<main> identifies the primary content landmark so screen readers can skip repeated navigation.',
      },
      {
        id: 'q-h2-2',
        question: 'Which semantic HTML5 tag is best suited for wrapping the primary navigation links of a website?',
        options: ['<nav>', '<aside>', '<span>', '<pre>'],
        explanation: '<nav> explicitly designates a major navigation landmark.',
      },
      {
        id: 'q-h2-3',
        question: 'How does <article> differ from <section> in semantic HTML5?',
        options: [
          '<article> represents self-contained content meaningful on its own (e.g. blog post, card), while <section> groups a thematic part of a larger whole',
          '<section> can only contain images while <article> holds headings',
          'They are deprecated aliases of <div>',
          '<article> can only appear inside <footer>',
        ],
        explanation: 'Think of <article> as independently distributable content and <section> as a chapter or thematic grouping.',
      },
    ],
  }),

  'html-3': buildLocalizedLessonDetail({
    topic: 'HTML5 Forms Part 1: Labels, Inputs & Native Validation',
    focus: 'Construct accessible web forms pairing <label for="..."> with <input id="...">, proper input types, required validation, and explicit button types.',
    objectives: [
      'Connect every form control to a <label> using matching for and id attributes',
      'Leverage native HTML5 validation with type="email" and required',
      'Specify explicit button types (submit vs button) inside <form> elements',
    ],
    theorySections: [
      {
        heading: 'Accessible Form Controls',
        body: 'Pairing <label for="user-email"> with <input id="user-email"> makes clicking the label focus the input and ensures screen readers announce the exact purpose of every field.',
      },
      {
        heading: 'Native Validation & Button Defaults',
        body: 'Adding required and semantic input types (email, url, number) activates instant browser validation. Always set type="submit" or type="button" explicitly because an untyped <button> inside a <form> defaults to submitting the form.',
      },
    ],
    codeExampleTitle: 'Accessible registration form',
    codeExampleExplanation: 'Pairs labels with inputs, enforces email validation, and uses an explicit submit button.',
    steps: [
      ['Create the <form> wrapper', 'Add a semantic form container.'],
      ['Pair labels and inputs', 'Match every label for attribute with the input id and add required.'],
      ['Add the submit button', 'Include <button type="submit"> and run Check code.'],
    ],
    hints: [
      'Match <label for="email"> with <input id="email" type="email" required>.',
      'Always add the required attribute on mandatory fields.',
      'Include a <button type="submit"> inside the form.',
    ],
    mistake: [
      'Relying only on placeholder text without a real <label>',
      'Placeholders disappear as soon as the user starts typing and fail WCAG accessibility checks.',
      'Always render a visible <label> explicitly linked via for/id.',
    ],
    independent: [
      'Add a password input with minlength="8"',
      'Insert a paired password label and <input type="password" minlength="8" required>.',
      'The browser prevents submitting passwords shorter than 8 characters.',
      'Use autocomplete="new-password" for password manager compatibility.',
    ],
    practical: {
      title: 'Newsletter Signup Form',
      brief: 'Build a clean, accessible HTML5 signup form with native browser validation.',
      steps: [
        'Wrap controls inside <form>.',
        'Pair <label> and <input type="email" required>.',
        'Add an explicit <button type="submit">.',
      ],
      deliverable: 'An accessible, natively validated HTML5 form.',
    },
    quiz: [
      {
        id: 'q-h3-1',
        question: 'What does adding the "required" attribute to <input type="email" required> do?',
        options: [
          'Encrypts the email on the client CPU',
          'Marks the field as mandatory so the browser blocks submitting the form while it is empty',
          'Automatically fills in the user’s Gmail address',
          'Hides the field from mobile devices',
        ],
        explanation: 'The boolean required attribute enforces client-side presence validation before form submission.',
      },
      {
        id: 'q-h3-2',
        question: 'How do you properly associate a <label> element with <input id="user-email">?',
        options: [
          'Add for="user-email" to the <label> tag',
          'Give both elements the same placeholder text',
          'Place the label inside <footer>',
          'Add target="user-email" to the <input>',
        ],
        explanation: 'Matching the label’s for attribute to the input’s id binds them for clicks and screen readers.',
      },
      {
        id: 'q-h3-3',
        question: 'What is the default type of a <button> placed inside a <form> if no type attribute is specified?',
        options: ['submit (submits the form)', 'button (does nothing)', 'reset', 'link'],
        explanation: 'Inside a <form>, an untyped <button> defaults to type="submit", which can trigger accidental submissions.',
      },
    ],
  }),

  'html-13': buildLocalizedLessonDetail({
    topic: 'HTML5 Forms Part 2: Textarea, Select, Radio, Checkbox & Fieldset',
    focus: 'Build rich multi-control forms with multiline <textarea>, grouped radio buttons sharing name, independent checkboxes, and <select> menus.',
    objectives: [
      'Collect multiline feedback cleanly using <textarea>',
      'Group mutually exclusive radio buttons by sharing a common name attribute',
      'Use checkboxes for multi-select options and <fieldset>/<legend> for accessible grouping',
    ],
    theorySections: [
      {
        heading: 'Choosing the Right Form Control',
        body: 'Use <textarea> for multiline text messages, <input type="radio"> when exactly one choice is allowed within a shared name group, and <input type="checkbox"> when users can toggle multiple independent selections.',
      },
      {
        heading: 'Grouping Controls with <fieldset> and <legend>',
        body: 'Wrapping related radio buttons or checkboxes in <fieldset> with a descriptive <legend> announces the shared question context to assistive technology.',
      },
    ],
    codeExampleTitle: 'Extended contact & preferences form',
    codeExampleExplanation: 'Combines select dropdown, radio group with shared name, checkboxes, and multiline textarea.',
    steps: [
      ['Add a multiline message box', 'Insert a <textarea> with paired label.'],
      ['Group radio choices', 'Give related radio buttons the exact same name attribute.'],
      ['Add checkboxes or select', 'Verify every control passes the automated checks.'],
    ],
    hints: [
      'Radio buttons only act as a mutually exclusive group when they share the exact same name="...".',
      'Use <textarea>...</textarea> (with a closing tag) for multi-line messages.',
      'Use <input type="checkbox"> for independent boolean toggles.',
    ],
    mistake: [
      'Giving every radio button a different name attribute',
      'Users end up able to select all radio buttons simultaneously and cannot unselect them.',
      'Share one name across the group and differentiate choices with distinct value attributes.',
    ],
    independent: [
      'Wrap your radio group inside <fieldset> and <legend>',
      'Provide a clear <legend> heading describing the choice group.',
      'Screen readers announce the group prompt before each individual radio option.',
      'Place <legend> as the very first child inside <fieldset>.',
    ],
    practical: {
      title: 'Survey & Feedback Form',
      brief: 'Construct an accessible multi-input survey combining select, radio group, checkboxes, and textarea.',
      steps: [
        'Add a grouped radio choice with shared name.',
        'Add independent checkboxes and a multiline <textarea>.',
      ],
      deliverable: 'A complete semantic multi-control HTML5 form.',
    },
    quiz: [
      {
        id: 'q-h13-1',
        question: 'Which HTML tag creates a large, multi-line input area for writing a longer contact message?',
        options: ['<textarea>...</textarea>', '<input type="multiline">', '<textbox>', '<p contenteditable>'],
        explanation: '<textarea> is the standard native form element for multi-line text input.',
      },
      {
        id: 'q-h13-2',
        question: 'What must multiple <input type="radio"> buttons share so selecting one automatically unchecks the others?',
        options: [
          'The exact same name attribute value (e.g. name="payment")',
          'The exact same id attribute',
          'The exact same value attribute',
          'The exact same CSS class',
        ],
        explanation: 'Browsers treat radio inputs with identical name attributes within the same form as one mutually exclusive group.',
      },
      {
        id: 'q-h13-3',
        question: 'Which form input allows a user to check multiple independent options at the same time?',
        options: ['<input type="checkbox">', '<input type="radio">', '<input type="hidden">', '<input type="submit">'],
        explanation: 'Checkboxes toggle independently so users can select zero, one, or many options.',
      },
    ],
  }),

  'html-6': buildLocalizedLessonDetail({
    topic: 'Multimedia: Video, Audio & Scalable Vector Graphics (SVG)',
    focus: 'Embed native HTML5 <video> and <audio> players with controls, handle autoplay muted policies, and render razor-sharp inline <svg> icons.',
    objectives: [
      'Include the controls attribute so users can play, pause, and adjust media volume',
      'Understand browser autoplay policies requiring the muted attribute on videos',
      'Explain why vector <svg> graphics stay crisp at any resolution and adapt to CSS colors',
    ],
    theorySections: [
      {
        heading: 'Native HTML5 Video & Audio Players',
        body: 'HTML5 renders media natively without plugins. Always add controls unless building custom accessible controls, and pair autoplay with muted because modern browsers block unsolicited audio playback.',
      },
      {
        heading: 'Why Developers Prefer SVG for Icons & Logos',
        body: 'Unlike pixel-based PNG or JPG bitmaps, SVG defines paths mathematically. That makes SVGs resolution-independent on 4K/Retina displays, tiny in file size, and directly stylable via CSS fill and stroke.',
      },
    ],
    codeExampleTitle: 'Video player with controls and inline SVG badge',
    codeExampleExplanation: 'Demonstrates accessible video attributes alongside crisp inline vector markup.',
    steps: [
      ['Add media controls', 'Ensure <video> or <audio> includes the controls attribute.'],
      ['Add inline SVG graphic', 'Define a clean <svg viewBox="..."> element with geometric shapes.'],
      ['Validate markup', 'Run Check code to confirm all media elements pass.'],
    ],
    hints: [
      'Always include controls on <video> so Play/Pause buttons are visible.',
      'Combine autoplay with muted when auto-playing background loops.',
      'Set a clear viewBox on <svg> so vector shapes scale smoothly.',
    ],
    mistake: [
      'Adding autoplay without muted and wondering why the video never starts',
      'Chrome, Safari, and Firefox enforce strict autoplay policies blocking unmuted playback.',
      'Add muted playsinline alongside autoplay, or let users click Play via controls.',
    ],
    independent: [
      'Add a fallback <track kind="captions"> element',
      'Include a caption track inside <video> for deaf and hard-of-hearing viewers.',
      'Your video player supports accessible closed captions.',
      'Place <track kind="captions" srclang="en" label="English" /> inside <video>.',
    ],
    practical: {
      title: 'Media Showcase Card',
      brief: 'Build a lightweight media showcase featuring a native video player and a custom inline SVG icon.',
      steps: [
        'Insert a <video controls> block with fallback text.',
        'Add an inline <svg> icon styled via CSS.',
      ],
      deliverable: 'An accessible HTML5 multimedia component.',
    },
    quiz: [
      {
        id: 'q-h6-1',
        question: 'What happens if you write <video src="movie.mp4"></video> and forget the "controls" attribute?',
        options: [
          'The user sees no Play, Pause, or volume buttons and cannot easily start playback',
          'The browser automatically downloads the movie to the desktop',
          'The video plays at 10x speed',
          'HTML converts the video into an audio file',
        ],
        explanation: 'Without controls (or custom JS controls), browsers display only the first frame with no playback UI.',
      },
      {
        id: 'q-h6-2',
        question: 'What is the primary advantage of <svg> vector graphics over PNG/JPG for icons and logos?',
        options: [
          'They stay razor-sharp at any zoom level (Retina/4K) and can be styled dynamically with CSS',
          'They automatically include background music',
          'They work only on 3D GPUs',
          'They are always larger than raw camera photos',
        ],
        explanation: 'Vector paths scale infinitely without pixelation and integrate natively with CSS.',
      },
      {
        id: 'q-h6-3',
        question: 'Why should you add the muted attribute to a <video> tag when using autoplay?',
        options: [
          'Modern browsers block automatic video playback with sound — autoplay works reliably only when muted',
          'Muted videos skip the first 30 seconds',
          'HTML forbids audio tracks inside MP4 files',
          'It disables fullscreen mode',
        ],
        explanation: 'Browser autoplay policies block unexpected audio to protect user experience.',
      },
    ],
  }),

  'html-14': buildLocalizedLessonDetail({
    topic: 'Native Interactive HTML5: details/summary, dialog & iframe',
    focus: 'Build zero-JS FAQ accordions with <details>/<summary>, native Top-Layer modals with <dialog>, and accessible <iframe title="..."> embeds.',
    objectives: [
      'Create accessible collapsible FAQ accordions without JavaScript using <details> and <summary>',
      'Add descriptive title attributes to every embedded <iframe> for screen readers',
      'Open native modal dialogs on the browser Top Layer using dialog.showModal()',
    ],
    theorySections: [
      {
        heading: 'Zero-JavaScript Accordions with <details> & <summary>',
        body: 'HTML5 provides native expandable disclosures out of the box. Place the clickable heading inside <summary> as the first child of <details> to get keyboard support and toggle state automatically.',
      },
      {
        heading: 'Native Modals (<dialog>) & Accessible Embeds (<iframe>)',
        body: 'Calling dialog.showModal() promotes a modal onto the browser Top Layer with a ::backdrop overlay and built-in Escape key dismissal. Always include title="..." on <iframe> embeds so assistive tools announce what is embedded.',
      },
    ],
    codeExampleTitle: 'Native FAQ accordion and accessible modal dialog',
    codeExampleExplanation: 'Shows details/summary disclosures alongside a native dialog and titled iframe.',
    steps: [
      ['Create a <details> block', 'Add a <summary> heading and expandable answer paragraph.'],
      ['Add native modal or iframe', 'Include <dialog> or <iframe title="..."> as specified.'],
      ['Run checks', 'Verify every interactive HTML5 element passes.'],
    ],
    hints: [
      '<summary> must be the first child inside <details>.',
      'Always add a meaningful title="..." attribute to <iframe>.',
      'Native dialogs open modally via element.showModal().',
    ],
    mistake: [
      'Omitting title on <iframe> embeds',
      'Screen readers simply announce "frame" without explaining whether it is a map, video, or sandbox.',
      'Always set a concise, descriptive title attribute on every <iframe>.',
    ],
    independent: [
      'Pre-open the first FAQ item by default',
      'Add the boolean open attribute to your first <details open> element.',
      'The first answer is visible immediately on load while remaining collapsible.',
      'No JavaScript is needed to toggle <details>.',
    ],
    practical: {
      title: 'Interactive FAQ & Info Modal',
      brief: 'Assemble a zero-dependency FAQ section using native HTML5 elements.',
      steps: [
        'Build two <details>/<summary> FAQ entries.',
        'Include an accessible <dialog> or titled <iframe>.',
      ],
      deliverable: 'A clean, accessible native HTML5 disclosure component.',
    },
    quiz: [
      {
        id: 'q-h14-1',
        question: 'Which pair of HTML5 elements creates a collapsible accordion (such as an FAQ) without writing JavaScript?',
        options: [
          '<details> containing a <summary> element',
          '<accordion> containing <toggle>',
          '<collapse> containing <header>',
          '<section> containing <hide>',
        ],
        explanation: '<details> and <summary> implement native expandable disclosures with built-in keyboard accessibility.',
      },
      {
        id: 'q-h14-2',
        question: 'Why should every <iframe src="..."> element include a descriptive title="..." attribute?',
        options: [
          'So screen-reader users know what content is embedded inside the frame (e.g. "Location Map")',
          'Without title, CSS styles cannot load on the parent page',
          'Browsers block JavaScript on the parent page without iframe title',
          'It translates the iframe content into English automatically',
        ],
        explanation: 'Screen readers rely on the iframe title to announce the purpose of the embedded document.',
      },
      {
        id: 'q-h14-3',
        question: 'What native capability does <dialog> provide when opened with .showModal() in JavaScript?',
        options: [
          'It renders on the browser Top Layer with a ::backdrop overlay and built-in Escape key handling',
          'It opens a brand-new browser window on a second monitor',
          'It automatically submits all forms on the page',
          'It disables all CSS rules inside the modal',
        ],
        explanation: 'dialog.showModal() manages focus trapping, Top Layer stacking, ::backdrop, and Escape dismissal natively.',
      },
    ],
  }),

  'html-15': buildLocalizedLessonDetail({
    topic: 'Advanced HTML: Responsive Images (<picture>, srcset, sizes) & LCP Priority',
    focus: 'Serve AVIF/WebP variants with <picture> and <source>, pick optimal widths with srcset/sizes, and boost LCP using fetchpriority="high".',
    objectives: [
      'Deliver next-gen AVIF/WebP formats with clean fallbacks using <picture> and <source>',
      'Match image resolution to screen width using srcset width descriptors and sizes',
      'Improve Core Web Vitals (LCP and CLS) using width, height, and fetchpriority="high"',
    ],
    theorySections: [
      {
        heading: 'Art Direction & Format Fallbacks (<picture> and <source>)',
        body: 'The <picture> container lets the browser pick the first matching <source> (such as image/avif, image/webp, or a desktop media query) and render it through the final fallback <img> element carrying the alt attribute.',
      },
      {
        heading: 'Resolution Switching (srcset, sizes) & LCP Optimization',
        body: 'Pairing srcset width descriptors (400w, 800w, 1200w) with sizes prevents mobile devices from downloading huge desktop files. For the primary above-the-fold hero image, avoid loading="lazy" and set explicit width, height, and fetchpriority="high".',
      },
    ],
    codeExampleTitle: 'Production hero image with <picture>, WebP, srcset, and fetchpriority="high"',
    codeExampleExplanation: 'Browsers with WebP support pick the optimized <source>, while fallback <img> reserves layout dimensions and prioritizes LCP.',
    steps: [
      ['Wrap in <picture>', 'Place modern format <source> elements inside <picture>.'],
      ['Add srcset and type', 'Configure <source srcset="..." type="image/webp" /> before <img>.'],
      ['Optimize <img> for LCP', 'Add alt, width, height, and fetchpriority="high" on the fallback <img>.'],
    ],
    hints: [
      'Start with <picture> containing <source srcset="..." type="image/webp" />.',
      'Place <img src="..." alt="..." width="900" height="420" fetchpriority="high" /> last inside <picture>.',
      'Run the validator to verify every responsive image and LCP rule.',
    ],
    mistake: [
      'Putting loading="lazy" on the primary hero image',
      'Lazy-loading above-the-fold media delays Largest Contentful Paint (LCP) significantly.',
      'Reserve loading="lazy" for below-the-fold images and use fetchpriority="high" on the hero image.',
    ],
    independent: [
      'Add an AVIF source above WebP',
      'Insert <source srcset="..." type="image/avif" /> as the first child inside <picture>.',
      'Supporting browsers automatically prefer AVIF, then WebP, then PNG/JPG.',
      'Always order <source> elements from most compressed to widest fallback.',
    ],
    practical: {
      title: 'LCP-Ready Responsive Hero Image',
      brief: 'Build a modern <picture> hero image with WebP <source>, srcset, and fetchpriority="high".',
      steps: [
        'Add <picture> and <source srcset="..." type="image/webp">.',
        'Include fallback <img> with alt, dimensions, and fetchpriority="high".',
      ],
      deliverable: 'A production-optimized responsive hero component.',
    },
    quiz: [
      {
        id: 'q-h15-1',
        question: 'Why must a <picture> element always contain a standard <img> element at the end?',
        options: [
          'The <img> renders the chosen source, supplies alt text, and acts as the fallback for older browsers',
          'Without <img>, CSS stylesheets are ignored',
          '<picture> requires two separate visible images on screen',
          '<img> is only used for SVG icons inside <picture>',
        ],
        explanation: '<picture> delegates actual rendering and accessibility metadata to its inner <img> element.',
      },
      {
        id: 'q-h15-2',
        question: 'How should you optimize the main above-the-fold Hero image (LCP element)?',
        options: [
          'Set width, height, and fetchpriority="high" (and avoid loading="lazy")',
          'Always apply loading="lazy" to the top banner',
          'Omit width and height so the browser guesses dimensions',
          'Embed the hero image inside a hidden <iframe>',
        ],
        explanation: 'fetchpriority="high" accelerates LCP while explicit dimensions prevent Cumulative Layout Shift (CLS).',
      },
      {
        id: 'q-h15-3',
        question: 'What does sizes="(max-width: 600px) 100vw, 50vw" tell the browser alongside srcset?',
        options: [
          'The rendered slot width so the browser can select the best srcset file before CSS finishes loading',
          'How to crop the image file on the server',
          'To convert PNG images into SVG vectors',
          'To disable 2x Retina image selection',
        ],
        explanation: 'sizes lets the HTML preload scanner choose the smallest sharp image candidate immediately.',
      },
    ],
  }),

  'html-16': buildLocalizedLessonDetail({
    topic: 'Advanced Forms: <datalist>, <output>, pattern, inputmode & autocomplete',
    focus: 'Enhance form UX natively using <datalist> suggestions, regex pattern validation, mobile inputmode keypads, autofill tokens, and <output>.',
    objectives: [
      'Connect <input list="..."> to <datalist> suggestions while still permitting free-text input',
      'Enforce formats with pattern and trigger tailored mobile keypads with inputmode',
      'Render calculated form values semantically inside <output> and enable autofill via autocomplete',
    ],
    theorySections: [
      {
        heading: 'Native Autocomplete (<datalist>) & Mobile UX (inputmode, pattern)',
        body: 'Unlike a rigid <select>, <input list="cities"> paired with <datalist id="cities"> offers filterable suggestions while accepting custom text. Use inputmode="numeric" on postal or SMS codes to show a mobile number pad without the formatting quirks of type="number", and add pattern for native regex validation.',
      },
      {
        heading: 'Autofill Tokens (autocomplete) & Semantic Results (<output>)',
        body: 'Standard autocomplete values like "postal-code", "email", and "one-time-code" let browsers and OS autofill fill forms in one tap. Display live totals inside <output>, which carries an implicit ARIA status role.',
      },
    ],
    codeExampleTitle: 'Accessible HTML5 form with <datalist>, pattern, inputmode, and <output>',
    codeExampleExplanation: 'Combines native autocomplete suggestions, mobile numeric keypad hints, regex validation, and semantic calculation output.',
    steps: [
      ['Attach <datalist>', 'Link <input list="city-list"> with <datalist id="city-list"> and <option> items.'],
      ['Add inputmode and pattern', 'Set inputmode="numeric" and pattern="[0-9]{2}-[0-9]{3}" on the postal code field.'],
      ['Display result in <output>', 'Wrap the calculated shipping or total value inside <output>.'],
    ],
    hints: [
      'Match list="city-list" on the input with id="city-list" on <datalist>.',
      'Add inputmode="numeric" and pattern="[0-9]{2}-[0-9]{3}" on the postal code input.',
      'Add <output name="shipping">0 PLN</output> inside the form.',
    ],
    mistake: [
      'Using name="..." instead of id="..." on <datalist>',
      'The input list attribute only binds to a matching id attribute on <datalist>.',
      'Always ensure <input list="x"> matches <datalist id="x">.',
    ],
    independent: [
      'Add a 2FA one-time code field',
      'Add an input with inputmode="numeric" and autocomplete="one-time-code".',
      'Mobile browsers automatically suggest incoming SMS verification codes.',
      'Keep type="text" so leading zeros are never stripped.',
    ],
    practical: {
      title: 'Mobile-First Native HTML5 Checkout Form',
      brief: 'Upgrade a delivery form with <datalist>, inputmode, pattern, and <output>.',
      steps: [
        'Link <datalist> to the city input.',
        'Add inputmode="numeric" and pattern to postal code.',
        'Render total inside <output>.',
      ],
      deliverable: 'A smooth, mobile-friendly form powered entirely by native HTML5.',
    },
    quiz: [
      {
        id: 'q-h16-1',
        question: 'How does <input list="..."> with <datalist> differ from a standard <select>?',
        options: [
          '<datalist> offers searchable suggestions while still allowing users to type any custom value',
          '<datalist> disables keyboard input completely',
          '<datalist> only works with checkboxes',
          'There is no difference between them',
        ],
        explanation: '<datalist> blends autocomplete convenience with the flexibility of a standard text input.',
      },
      {
        id: 'q-h16-2',
        question: 'Why prefer type="text" with inputmode="numeric" over type="number" for postal or SMS codes?',
        options: [
          'It preserves leading zeros and hyphens, hides spinner arrows, and still opens the numeric keypad on mobile',
          'inputmode="numeric" encrypts form fields with AES-256',
          'type="number" is removed from modern browsers',
          'inputmode automatically submits the form via POST',
        ],
        explanation: 'Postal and verification codes are formatted strings rather than math quantities, so inputmode gives great UX without stripping characters.',
      },
      {
        id: 'q-h16-3',
        question: 'What is the purpose of the semantic <output> element in HTML5 forms?',
        options: [
          'Displaying calculated results (such as cart totals or slider values) with an implicit ARIA status role',
          'Running SQL queries directly from HTML',
          'Masking password inputs',
          'Downloading files from the server',
        ],
        explanation: '<output> semantically represents the result of a calculation or user interaction inside a form.',
      },
    ],
  }),

  'html-17': buildLocalizedLessonDetail({
    topic: 'Modern Zero-JS HTML: Popover API (popover), <template> & inert',
    focus: 'Build Top-Layer popovers with popover and popovertarget, define inert DOM fragments with <template>, and lock background subtrees with inert.',
    objectives: [
      'Create Top-Layer popovers with automatic light-dismiss and Escape handling using popover and popovertarget',
      'Store reusable offscreen DOM markup cleanly inside <template>',
      'Disable pointer events, Tab focus, and screen-reader access on background containers using inert',
    ],
    theorySections: [
      {
        heading: 'Zero-JavaScript Overlays with the Popover API',
        body: 'Adding popover to a panel and popovertarget="panel-id" to a button promotes the panel onto the browser Top Layer without z-index conflicts, automatically supporting light-dismiss when clicking outside or pressing Escape.',
      },
      {
        heading: 'Reusable Markup (<template>) & Subtree Locking (inert)',
        body: 'Markup inside <template> is parsed without rendering or fetching nested assets until cloned into the DOM. Meanwhile, adding the boolean inert attribute freezes an entire container against clicks, Tab navigation, and assistive tools.',
      },
    ],
    codeExampleTitle: 'Native Popover API help panel and reusable <template>',
    codeExampleExplanation: 'Toggles a Top-Layer panel without any JavaScript while holding a ready-to-clone toast template.',
    steps: [
      ['Add trigger button', 'Create <button type="button" popovertarget="tip-popover">Show tip</button>.'],
      ['Add popover panel', 'Add <div id="tip-popover" popover>Panel content</div> matching the target ID.'],
      ['Define <template>', 'Include a <template> element storing a reusable notification snippet.'],
    ],
    hints: [
      'Set popovertarget="tip-popover" on your button without a # prefix.',
      'Add id="tip-popover" and popover on the target panel element.',
      'Include a <template> tag and run the validator.',
    ],
    mistake: [
      'Adding a # symbol inside popovertarget="#menu"',
      'popovertarget takes the raw ID value, not a CSS selector.',
      'Write popovertarget="menu" to match id="menu".',
    ],
    independent: [
      'Test the inert attribute on a wrapper',
      'Add <div inert><button>Locked</button></div> and try clicking or tabbing into it.',
      'The browser blocks focus and pointer events across the entire inert subtree.',
      'Pair inert with drawers or custom overlays to keep keyboard focus trapped cleanly.',
    ],
    practical: {
      title: 'Zero-JS Top-Layer Popover & DOM Template',
      brief: 'Combine popovertarget, popover, and <template> into a clean native interactive widget.',
      steps: [
        'Add a button with popovertarget.',
        'Add the matching popover panel.',
        'Define a reusable <template>.',
      ],
      deliverable: 'A working Top-Layer popover powered purely by modern HTML.',
    },
    quiz: [
      {
        id: 'q-h17-1',
        question: 'What does a native element with the popover attribute (auto mode) provide out of the box?',
        options: [
          'Top-Layer rendering plus automatic light-dismiss on outside clicks or Escape with zero JavaScript',
          'Automatic persistence into a SQL database',
          'Exporting the page to a PDF file',
          'Requiring manual z-index: 999999 rules on every element',
        ],
        explanation: 'The Popover API handles Top-Layer stacking, light-dismiss, and Escape key closing natively.',
      },
      {
        id: 'q-h17-2',
        question: 'How does the browser treat content inside a <template> tag on page load?',
        options: [
          'It parses the markup but does not render it or fetch resources until cloned into the live DOM',
          'It displays it immediately at the bottom of the footer',
          'It deletes it as a syntax error',
          'It executes nested scripts before <head> loads',
        ],
        explanation: '<template> holds an inert DocumentFragment ready for efficient cloning via JavaScript.',
      },
      {
        id: 'q-h17-3',
        question: 'What does adding the boolean inert attribute to a container (e.g. <main inert>) do?',
        options: [
          'Blocks pointer clicks, keyboard Tab focus, and screen-reader navigation across the entire subtree',
          'Speeds up CSS animations by 200%',
          'Removes the element from browser memory immediately',
          'Turns the element into a Popover overlay',
        ],
        explanation: 'inert freezes interactivity and accessibility on background content in a single attribute.',
      },
    ],
  }),

  'html-18': buildLocalizedLessonDetail({
    topic: 'Advanced HTML: ARIA Live Regions, JSON-LD (Schema.org) & Link Security',
    focus: 'Announce dynamic status updates with aria-live="polite", ship Schema.org JSON-LD structured data, and harden external links with rel="noopener noreferrer".',
    objectives: [
      'Announce dynamic UI status messages to screen readers using role="status" and aria-live="polite"',
      'Expose toggle state cleanly with aria-expanded and aria-controls',
      'Embed Schema.org JSON-LD in <script type="application/ld+json"> and secure target="_blank" links with rel="noopener noreferrer"',
    ],
    theorySections: [
      {
        heading: 'First Rule of ARIA & Live Status Regions',
        body: 'Always prefer native semantic HTML elements over custom ARIA roles. Reserve ARIA for dynamic state that HTML alone cannot express: use role="status" with aria-live="polite" for non-intrusive feedback messages and aria-expanded/aria-controls for toggle widgets.',
      },
      {
        heading: 'Technical SEO (Canonical, Open Graph, JSON-LD) & Link Security',
        body: 'Combine <link rel="canonical">, Open Graph meta tags, and <script type="application/ld+json"> Schema.org objects so search engines understand your content structure. Always pair target="_blank" links with rel="noopener noreferrer" to isolate window.opener and referrer headers.',
      },
    ],
    codeExampleTitle: 'Accessible ARIA status region, secure external link, and Schema.org JSON-LD',
    codeExampleExplanation: 'Demonstrates polite screen-reader notifications, hardened new-tab links, and machine-readable SEO metadata.',
    steps: [
      ['Add ARIA status region', 'Insert <div role="status" aria-live="polite">...</div>.'],
      ['Harden external link', 'Add rel="noopener noreferrer" to the target="_blank" anchor.'],
      ['Embed JSON-LD', 'Add a <script type="application/ld+json"> block describing the Article.'],
    ],
    hints: [
      'Add <div role="status" aria-live="polite">Article ready to publish.</div>.',
      'Add rel="noopener noreferrer" onto the <a> element.',
      'Add <script type="application/ld+json">{"@context":"https://schema.org","@type":"Article"}</script>.',
    ],
    mistake: [
      'Building clickable controls with <div role="button"> instead of <button>',
      'A div lacks built-in focus, Enter/Space activation, and disabled handling.',
      'Use a native <button type="button"> and add ARIA only for dynamic states like aria-expanded.',
    ],
    independent: [
      'Add an accessible expandable button',
      'Add <button aria-expanded="false" aria-controls="toc">Table of contents</button>.',
      'Screen readers announce both the button name and whether its controlled panel is expanded.',
      'Toggle aria-expanded between "true" and "false" when the panel opens or closes.',
    ],
    practical: {
      title: 'Production Accessibility & Structured SEO Audit',
      brief: 'Equip an article snippet with ARIA live feedback, secure external links, and JSON-LD.',
      steps: [
        'Add role="status" and aria-live="polite".',
        'Add rel="noopener noreferrer" on target="_blank".',
        'Embed valid <script type="application/ld+json">.',
      ],
      deliverable: 'A production-ready article block passing accessibility, SEO, and security checks.',
    },
    quiz: [
      {
        id: 'q-h18-1',
        question: 'What does aria-live="polite" do on a status notification container?',
        options: [
          'Instructs screen readers to announce dynamically inserted text once the current utterance finishes',
          'Automatically refreshes the page every 5 seconds',
          'Hides the element from all visitors',
          'Converts a div into a form element',
        ],
        explanation: 'aria-live="polite" announces updates like "Saved" smoothly without interrupting the user.',
      },
      {
        id: 'q-h18-2',
        question: 'What is the purpose of a <script type="application/ld+json"> block on a web page?',
        options: [
          'Providing Schema.org structured data (JSON-LD) so search engines can display rich results',
          'Running JavaScript faster than standard script tags',
          'Loading Tailwind CSS stylesheets',
          'Blocking Google crawlers from indexing the page',
        ],
        explanation: 'Browsers do not execute application/ld+json as JS; search crawlers parse it to understand page entities.',
      },
      {
        id: 'q-h18-3',
        question: 'Why add rel="noopener noreferrer" on external links using target="_blank"?',
        options: [
          'It prevents the opened tab from accessing window.opener and avoids leaking the Referer URL',
          'It forces the link to open in full-screen mode',
          'It increases RAM allocation for the new tab',
          'It replaces HTTPS encryption on the target domain',
        ],
        explanation: 'rel="noopener noreferrer" isolates the new browsing context and protects referrer privacy.',
      },
    ],
  }),

  'html-5': buildLocalizedLessonDetail({
    topic: 'Digital Accessibility (WCAG / ARIA) & SEO Foundations',
    focus: 'Apply WCAG AA contrast rules, label icon-only controls with aria-label, and write clear SEO meta descriptions.',
    objectives: [
      'Provide accessible names for icon-only buttons using aria-label',
      'Meet the WCAG AA minimum 4.5:1 text-to-background contrast ratio',
      'Configure <meta name="description"> for clear search engine snippets',
    ],
    theorySections: [
      {
        heading: 'Accessible Controls & WCAG Contrast',
        body: 'An icon-only button like "×" is ambiguous to screen readers unless labeled with aria-label="Close". For readable typography, WCAG AA requires at least a 4.5:1 contrast ratio for standard body text.',
      },
      {
        heading: 'Technical SEO Basics in <head>',
        body: 'Search engines read <title>, <meta name="description" content="...">, semantic headings (<h1>–<h3>), and descriptive alt text to index and present your site accurately in search results.',
      },
    ],
    codeExampleTitle: 'Accessible icon button & SEO metadata',
    codeExampleExplanation: 'Shows meta description setup alongside an aria-labeled icon button.',
    steps: [
      ['Add SEO meta description', 'Include <meta name="description" content="..."> inside <head>.'],
      ['Label icon buttons with ARIA', 'Add aria-label to controls lacking visible text.'],
      ['Verify accessibility rules', 'Run Check code to validate every WCAG/SEO check.'],
    ],
    hints: [
      'Add aria-label="..." to icon-only buttons so screen readers announce their action.',
      'Keep <meta name="description"> concise (roughly 120–160 characters).',
      'Use semantic <button> tags rather than clickable <div> elements.',
    ],
    mistake: [
      'Using clickable <div> elements instead of native <button> elements',
      'Divs lack keyboard focus (Tab), Enter/Space activation, and button semantics.',
      'Use <button type="button"> with aria-label whenever triggering an in-page action.',
    ],
    independent: [
      'Add a Skip to Main Content link',
      'Add <a href="#main-content" class="skip-link">Skip to content</a> at the top of <body>.',
      'Keyboard users can bypass repeated navigation menus immediately.',
      'Pair the href target with <main id="main-content">.',
    ],
    practical: {
      title: 'WCAG & SEO Page Header Audit',
      brief: 'Harden a page header with complete SEO meta tags and accessible ARIA button labels.',
      steps: [
        'Add <meta name="description"> in <head>.',
        'Ensure all icon-only buttons carry clear aria-label attributes.',
      ],
      deliverable: 'An accessible, search-friendly HTML5 header snippet.',
    },
    quiz: [
      {
        id: 'q-h5-1',
        question: 'Why should an icon-only button displaying just "X" include aria-label="Close"?',
        options: [
          'So screen readers announce a clear action ("Close") instead of an ambiguous symbol',
          'To automatically turn the button red',
          'Because browsers ignore click events without aria-label',
          'To double the button font size',
        ],
        explanation: 'aria-label provides an accessible name for controls that have no visible text label.',
      },
      {
        id: 'q-h5-2',
        question: 'What minimum text-to-background contrast ratio does WCAG AA recommend for standard body text?',
        options: ['4.5 : 1', '1.2 : 1', '2.0 : 1', '25 : 1'],
        explanation: 'WCAG 2.1 Level AA mandates at least 4.5:1 contrast for normal-sized text (3:1 for large text).',
      },
      {
        id: 'q-h5-3',
        question: 'Which tag inside <head> defines the concise page summary frequently displayed in Google search snippets?',
        options: [
          '<meta name="description" content="...">',
          '<link rel="summary">',
          '<header name="seo">',
          '<footer description="...">',
        ],
        explanation: 'The meta description tag supplies search engines with a concise summary of the page content.',
      },
    ],
  }),

  'css-6': buildLocalizedLessonDetail({
    topic: 'CSS Selectors, Specificity, Colors & rem Units',
    focus: 'Master CSS cascade specificity, accessible :focus-visible keyboard rings, and scalable rem units.',
    objectives: [
      'Calculate selector specificity (ID > class/pseudo-class > element)',
      'Convert rem units cleanly relative to the root <html> font size',
      'Highlight keyboard navigation cleanly with :focus-visible',
    ],
    theorySections: [
      {
        heading: 'The Cascade & Selector Specificity',
        body: 'When two CSS rules target the same element, the browser picks the selector with higher specificity: IDs (#header = 100) outweigh classes (.btn = 10), which outweigh element tags (button = 1). Prefer low-specificity classes for maintainable stylesheets.',
      },
      {
        heading: 'Scalable rem Units & :focus-visible',
        body: '1rem equals the root <html> font size (16px by default, so 1.5rem = 24px). Using rem respects user browser zoom preferences. Pair interactive controls with :focus-visible to show crisp outlines for keyboard Tab users.',
      },
    ],
    codeExampleTitle: 'Scalable typography and keyboard focus styles',
    codeExampleExplanation: 'Uses rem sizing, modern color values, and accessible :focus-visible outlines.',
    steps: [
      ['Inspect starter stylesheet', 'Review the existing selectors and root sizing.'],
      ['Apply rem sizing & focus styles', 'Style elements with scalable rem units and pseudo-classes.'],
      ['Validate rules', 'Run Check code to verify all CSS requirements pass.'],
    ],
    hints: [
      '1.5rem equals 24px when the default root font-size is 16px.',
      'Use :focus-visible instead of removing outline completely.',
    ],
    mistake: [
      'Writing outline: none on buttons without providing a replacement focus indicator',
      'Keyboard-only users can no longer tell which button is currently focused.',
      'Style :focus-visible with a clear high-contrast outline and outline-offset.',
    ],
    independent: [
      'Style alternating list rows with :nth-child(even)',
      'Apply a subtle background tint to every even list item.',
      'Long lists become significantly easier to scan visually.',
      'Use li:nth-child(even) { background: #f1f5f9; }.',
    ],
    practical: {
      title: 'Accessible Button & Typography System',
      brief: 'Create a reusable CSS rule set using rem units, clean class selectors, and :focus-visible rings.',
      steps: [
        'Define scalable font sizes and spacing in rem.',
        'Add :hover and :focus-visible states to buttons and links.',
      ],
      deliverable: 'A clean, accessible CSS styling snippet.',
    },
    quiz: [
      {
        id: 'q-css6-1',
        question: 'How many pixels is 1.5rem when the root <html> font size is the browser default of 16px?',
        options: ['15px', '18px', '24px', '32px'],
        explanation: '1.5 × 16px = 24px.',
      },
      {
        id: 'q-css6-2',
        question: 'Which CSS selector has the highest specificity?',
        options: ['ID selector #header (100)', 'Class selector .header (10)', 'Element selector header (1)', 'Universal selector * (0)'],
        explanation: 'An ID selector carries far higher specificity than classes or element tags.',
      },
      {
        id: 'q-css6-3',
        question: 'Why do developers style interactive buttons and links with the :focus-visible pseudo-class?',
        options: [
          'To display a clear focus ring specifically for keyboard navigators (Tab key) without cluttering mouse clicks',
          'To hide buttons on mobile phones',
          'To speed up image downloads',
          'To disable form submission',
        ],
        explanation: ':focus-visible preserves WCAG keyboard accessibility while keeping pointer clicks visually clean.',
      },
    ],
  }),

  'css-1': buildLocalizedLessonDetail({
    topic: 'The CSS Box Model & box-sizing: border-box',
    focus: 'Control element spacing predictably with content, padding, border, margin, and box-sizing: border-box.',
    objectives: [
      'Explain how box-sizing: border-box includes padding and border inside width/height',
      'Distinguish internal padding from external margin spacing',
      'Read two-value CSS shorthands like padding: 12px 24px accurately',
    ],
    theorySections: [
      {
        heading: 'Inside the Box Model',
        body: 'Every rendered element is a rectangular box made of four concentric layers: content, padding (inside the border), border, and margin (space separating neighboring boxes).',
      },
      {
        heading: 'Why border-box Is Universal',
        body: 'Under the legacy content-box model, adding 20px padding to a 300px card expands its total width to 340px and breaks grids. Setting box-sizing: border-box keeps total width fixed at 300px.',
      },
    ],
    codeExampleTitle: 'Predictable card sizing with border-box',
    codeExampleExplanation: 'Applies box-sizing: border-box alongside clear padding, border, and margin.',
    steps: [
      ['Enable border-box', 'Apply box-sizing: border-box to keep dimensions predictable.'],
      ['Set internal padding & outer margin', 'Separate inner content cleanly from surrounding cards.'],
      ['Verify in live preview', 'Run Check code and inspect the rendered box spacing.'],
    ],
    hints: [
      'Always declare box-sizing: border-box; so padding does not inflate element width.',
      'Padding adds breathing room inside the border; margin pushes sibling elements away.',
      'Two values like padding: 12px 24px apply vertical first, horizontal second.',
    ],
    mistake: [
      'Forgetting box-sizing: border-box on width: 100% inputs with padding',
      'Inputs overflow their parent card horizontally and cause unwanted page scrollbars.',
      'Include *, *::before, *::after { box-sizing: border-box; } at the top of your CSS.',
    ],
    independent: [
      'Center a fixed-width card horizontally',
      'Apply max-width: 420px and margin: 0 auto to center your card.',
      'The card stays centered across desktop and tablet screens.',
      'Horizontal auto margins distribute remaining space evenly.',
    ],
    practical: {
      title: 'Consistent Card Box Model',
      brief: 'Style a clean content card using border-box sizing, balanced padding, subtle border, and vertical margins.',
      steps: [
        'Set box-sizing: border-box on the card.',
        'Configure padding, border, and margin cleanly.',
      ],
      deliverable: 'A predictable, overflow-free CSS card component.',
    },
    quiz: [
      {
        id: 'q-css1-1',
        question: 'What happens to an element’s dimensions when box-sizing: border-box is applied?',
        options: [
          'Padding and border are included within the declared width and height instead of expanding the box outward',
          'Margins are deleted automatically',
          'The element becomes hidden',
          'Borders double in thickness',
        ],
        explanation: 'border-box keeps the rendered box width equal to the declared width regardless of padding or border.',
      },
      {
        id: 'q-css1-2',
        question: 'What is the main difference between padding and margin in the CSS Box Model?',
        options: [
          'padding is space INSIDE the element (between content and border), while margin is space OUTSIDE between neighboring elements',
          'margin is inside the border while padding is outside',
          'padding only affects text color',
          'margin cannot accept pixel values',
        ],
        explanation: 'Padding expands the interior background area; margin creates transparent outer separation.',
      },
      {
        id: 'q-css1-3',
        question: 'What does the shorthand padding: 12px 24px; set?',
        options: [
          '12px on top and bottom, and 24px on the left and right',
          '12px on left and right, and 24px on top and bottom',
          '12px on top only and 24px on bottom only',
          '36px on every side',
        ],
        explanation: 'Two-value CSS box shorthands always follow vertical (top/bottom) then horizontal (left/right).',
      },
    ],
  }),

  'css-8': buildLocalizedLessonDetail({
    topic: 'CSS Positioning (relative, absolute, fixed, sticky) & z-index',
    focus: 'Layer badges, sticky headers, and overlays accurately using positioning contexts and z-index.',
    objectives: [
      'Anchor position: absolute children to a position: relative parent container',
      'Create scroll-aware headers using position: sticky and top: 0',
      'Control overlapping stacking order intentionally using z-index',
    ],
    theorySections: [
      {
        heading: 'Containing Blocks for absolute Positioning',
        body: 'An element with position: absolute positions itself relative to the nearest ancestor whose position is anything other than static (typically position: relative). Without one, it falls back to the initial viewport.',
      },
      {
        heading: 'Sticky Headers & Stacking with z-index',
        body: 'position: sticky scrolls normally until hitting its threshold (such as top: 0), then sticks inside its parent container. Use z-index on positioned elements to decide which layer sits on top.',
      },
    ],
    codeExampleTitle: 'Relative card with absolute badge and sticky bar',
    codeExampleExplanation: 'Demonstrates anchoring a corner badge cleanly and keeping a header visible on scroll.',
    steps: [
      ['Create a relative parent', 'Add position: relative to the card container.'],
      ['Position the badge or sticky bar', 'Apply position: absolute or position: sticky with coordinates and z-index.'],
      ['Verify layout', 'Run Check code and inspect the overlay in Live Preview.'],
    ],
    hints: [
      'Always set position: relative on the parent of an absolute badge.',
      'Sticky elements need a threshold coordinate like top: 0 to activate.',
    ],
    mistake: [
      'Setting z-index on a static element and wondering why it has no effect',
      'z-index only applies to positioned elements (or flex/grid children).',
      'Add position: relative (or sticky/fixed/absolute) alongside z-index.',
    ],
    independent: [
      'Pin a floating action button in the bottom-right corner',
      'Style a button with position: fixed; bottom: 16px; right: 16px; z-index: 20.',
      'The button stays anchored to the viewport corner during scrolling.',
      'position: fixed anchors directly to the browser viewport.',
    ],
    practical: {
      title: 'Card Badge & Sticky Navigation Bar',
      brief: 'Combine relative, absolute, sticky, and z-index in a clean layered UI.',
      steps: [
        'Anchor a status badge inside a relative card.',
        'Make the top header sticky with top: 0 and appropriate z-index.',
      ],
      deliverable: 'A layered CSS positioning demo with zero accidental overlaps.',
    },
    quiz: [
      {
        id: 'q-css8-1',
        question: 'Relative to what does an element with position: absolute calculate its top/left coordinates?',
        options: [
          'Always relative to the previous sibling element',
          'Relative to its nearest ancestor with position other than static (e.g. relative), falling back to the initial containing block if none exists',
          'Relative to the browser bookmarks bar',
          'Always centered in the middle of the screen',
        ],
        explanation: 'Setting position: relative on the parent establishes the reference coordinate box for absolute children.',
      },
      {
        id: 'q-css8-2',
        question: 'How does an element with position: sticky; top: 0; behave as the user scrolls?',
        options: [
          'It scrolls normally inside its container until reaching top: 0, where it sticks while its parent remains in view',
          'It disappears completely once scrolling begins',
          'It always floats permanently outside its parent',
          'It disables vertical scrolling',
        ],
        explanation: 'Sticky positioning transitions smoothly between relative flow and fixed behavior within its parent bounds.',
      },
      {
        id: 'q-css8-3',
        question: 'Which CSS property controls vertical stacking order (which layer renders in front) for positioned elements?',
        options: ['z-index', 'layer-order', 'depth-rank', 'stack-top'],
        explanation: 'Higher z-index values paint above lower values within the same stacking context.',
      },
    ],
  }),

  'css-3': buildLocalizedLessonDetail({
    topic: 'CSS Grid: Modern Two-Dimensional Layouts',
    focus: 'Build responsive card grids using display: grid, fr units, gap, repeat(auto-fit, minmax(...)), and grid-column spanning.',
    objectives: [
      'Divide available track space proportionally with CSS Grid fr units',
      'Create fluid, media-query-free grids with repeat(auto-fit, minmax(260px, 1fr))',
      'Span featured items across multiple tracks using grid-column: span 2',
    ],
    theorySections: [
      {
        heading: 'Fractional Units (fr) & Explicit Tracks',
        body: 'In CSS Grid, 1fr represents one share of the remaining free space in the grid container. Combined with gap, it replaces brittle percentage math and negative margins.',
      },
      {
        heading: 'Intrinsic Responsiveness with auto-fit & minmax',
        body: 'grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) automatically packs as many 260px+ columns as fit on screen and expands them evenly across every viewport width.',
      },
    ],
    codeExampleTitle: 'Responsive CSS Grid card gallery',
    codeExampleExplanation: 'Uses display: grid, auto-fit/minmax, gap, and a featured spanning card.',
    steps: [
      ['Activate Grid container', 'Add display: grid and gap to the wrapper.'],
      ['Define responsive columns', 'Configure grid-template-columns with fr units or repeat(...).'],
      ['Verify grid rules', 'Run Check code and resize preview to test responsiveness.'],
    ],
    hints: [
      'Start with display: grid; on the parent container.',
      'Use gap to add uniform row and column gutters.',
      'Use grid-column: span 2; to make a featured card span two columns.',
    ],
    mistake: [
      'Using percentage widths with gap and causing horizontal overflow',
      'Three 33.33% columns plus two 16px gaps exceed 100% container width.',
      'Use 1fr tracks (e.g. repeat(3, 1fr)) so CSS Grid subtracts gap before dividing space.',
    ],
    independent: [
      'Highlight the first card across two columns',
      'Add a .featured class with grid-column: span 2 on desktop screens.',
      'The hero card spans double width seamlessly inside the grid.',
      'Apply grid-column: span 2; to the featured child element.',
    ],
    practical: {
      title: 'Auto-Responsive Dashboard Grid',
      brief: 'Build a responsive metric card layout with CSS Grid and consistent gutters.',
      steps: [
        'Enable display: grid and gap.',
        'Define responsive columns using repeat and fr units.',
        'Span one highlight card across two columns.',
      ],
      deliverable: 'A fluid two-dimensional CSS Grid layout.',
    },
    quiz: [
      {
        id: 'q-css3-1',
        question: 'What does the "1fr" unit represent in CSS Grid?',
        options: [
          'Exactly 100 physical pixels',
          'One fraction (share) of the available free space inside the grid container',
          'One frame per second of animation',
          'One font-relative line height',
        ],
        explanation: 'fr distributes remaining grid track space proportionally after fixed tracks and gaps are accounted for.',
      },
      {
        id: 'q-css3-2',
        question: 'What layout does grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); produce?',
        options: [
          'An automatically responsive grid of columns at least 260px wide that adjusts column count to screen width without @media queries',
          'A single fixed 260px column on all monitors',
          'Exactly 260 tiny columns side by side',
          'An invalid CSS syntax error',
        ],
        explanation: 'auto-fit + minmax lets the browser calculate optimal column counts fluidly.',
      },
      {
        id: 'q-css3-3',
        question: 'How do you make a specific CSS Grid child span across 2 adjacent columns?',
        options: ['grid-column: span 2;', 'col-width: 200%;', 'flex-grow: 2;', 'column-merge: 2;'],
        explanation: 'grid-column: span 2 instructs the grid placement engine to allocate two column tracks.',
      },
    ],
  }),

  'css-4': buildLocalizedLessonDetail({
    topic: 'Responsive Design, Viewport Meta & Mobile-First Media Queries',
    focus: 'Design Mobile-First stylesheets starting from small screens and scaling upward cleanly using @media (min-width: ...).',
    objectives: [
      'Write Mobile-First base styles enhanced progressively via @media (min-width: ...)',
      'Configure <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      'Use rem units for accessible typography and component scaling',
    ],
    theorySections: [
      {
        heading: 'Why Mobile-First Wins',
        body: 'Writing compact single-column styles as your default keeps mobile CSS lean and fast. As screen widths grow, @media (min-width: 768px) and @media (min-width: 1024px) progressively unlock multi-column desktop layouts.',
      },
      {
        heading: 'The Essential Viewport Meta Tag',
        body: 'Without <meta name="viewport" content="width=device-width, initial-scale=1.0" />, mobile browsers render pages at a shrunken ~980px desktop width, making text unreadable until zoomed.',
      },
    ],
    codeExampleTitle: 'Mobile-First responsive layout with min-width',
    codeExampleExplanation: 'Starts with a clean stacked mobile layout and switches to multi-column on tablet and desktop.',
    steps: [
      ['Style the mobile base layout', 'Keep default rules single-column and touch-friendly.'],
      ['Add a min-width media query', 'Expand columns cleanly at 768px or wider.'],
      ['Verify responsive rules', 'Run Check code to validate your media query rules.'],
    ],
    hints: [
      'Mobile-First queries use @media (min-width: 768px) { ... }.',
      'Ensure your HTML includes the viewport meta tag when building full documents.',
    ],
    mistake: [
      'Writing desktop styles first and overriding dozens of rules with max-width queries',
      'Produces bloated CSS where mobile devices download and undo desktop layout code.',
      'Start with the simplest single-column mobile default and layer enhancements with min-width.',
    ],
    independent: [
      'Add a large desktop breakpoint at 1024px',
      'Expand your layout to 3 columns and widen max-width inside @media (min-width: 1024px).',
      'The layout adapts seamlessly across phones, tablets, and desktops.',
      'Nest your desktop grid update inside @media (min-width: 1024px) { ... }.',
    ],
    practical: {
      title: 'Mobile-First Landing Section',
      brief: 'Build a responsive section that stacks cleanly on mobile and expands on tablet/desktop.',
      steps: [
        'Write single-column base styles.',
        'Add @media (min-width: 768px) to activate multi-column layout.',
        'Verify spacing with rem units.',
      ],
      deliverable: 'A clean Mobile-First responsive stylesheet.',
    },
    quiz: [
      {
        id: 'q-css4-1',
        question: 'Why does Mobile-First CSS prefer min-width media queries over max-width?',
        options: [
          'Base styles target small screens directly, and min-width queries progressively enhance the layout as screen width grows',
          'Browsers deprecated max-width in CSS3',
          'min-width queries only run on iOS devices',
          'max-width cannot change grid columns',
        ],
        explanation: 'Progressive enhancement via min-width produces cleaner, leaner stylesheets.',
      },
      {
        id: 'q-css4-2',
        question: 'Why must HTML pages include <meta name="viewport" content="width=device-width, initial-scale=1.0" /> in <head>?',
        options: [
          'So mobile browsers match layout width to the actual device screen width instead of shrinking a desktop viewport',
          'To enable dark mode automatically',
          'To load Google Fonts faster',
          'To block right-click context menus',
        ],
        explanation: 'The viewport meta tag tells mobile browsers to render at 1:1 CSS pixels matching the device width.',
      },
      {
        id: 'q-css4-3',
        question: 'Which CSS unit scales typography and component spacing relative to the root <html> font size?',
        options: ['rem', 'px', 'cm', 'deg'],
        explanation: 'rem (root em) scales consistently with the user’s root font-size setting.',
      },
    ],
  }),

  'css-5': buildLocalizedLessonDetail({
    topic: 'Modern CSS: Custom Properties (--vars), GPU Animations & Reduced Motion',
    focus: 'Theme UIs with CSS Custom Properties (:root { --brand }), animate smoothly on the GPU using transform & opacity, and respect prefers-reduced-motion.',
    objectives: [
      'Declare reusable design tokens in :root and reference them via var(--token)',
      'Animate smoothly at 60fps using GPU-composited transform and opacity properties',
      'Respect user accessibility settings with @media (prefers-reduced-motion: reduce)',
    ],
    theorySections: [
      {
        heading: 'CSS Variables (Custom Properties)',
        body: 'Define palette tokens once inside :root { --brand: #4f46e5; } and consume them anywhere with var(--brand). Updating a single variable enables instant dark-mode or brand theming.',
      },
      {
        heading: '60fps GPU Animations & Motion Accessibility',
        body: 'Animating width, top, or margin forces expensive layout recalculations every frame. Animate transform and opacity instead, and always respect @media (prefers-reduced-motion: reduce) for motion-sensitive users.',
      },
    ],
    codeExampleTitle: 'Design tokens and GPU-accelerated hover card',
    codeExampleExplanation: 'Combines :root CSS variables, smooth transform transitions, and reduced-motion safeguards.',
    steps: [
      ['Declare :root variables', 'Define reusable color tokens using --name syntax.'],
      ['Apply var() and smooth transitions', 'Use var(--...) and transition on transform/opacity.'],
      ['Check motion accessibility', 'Run Check code to validate your modern CSS rules.'],
    ],
    hints: [
      'Custom properties always start with two hyphens, e.g. --brand.',
      'Read custom properties using var(--brand).',
      'Prefer transform and opacity for smooth 60fps transitions.',
    ],
    mistake: [
      'Animating top/left/width instead of transform: translateY()',
      'Triggers layout thrashing on the main thread and causes janky animations on mobile.',
      'Use transform and opacity so animations run smoothly on the GPU compositor.',
    ],
    independent: [
      'Add a @media (prefers-reduced-motion: reduce) block',
      'Disable transitions and animations for users who prefer reduced motion.',
      'Your UI remains accessible and comfortable for motion-sensitive visitors.',
      'Set transition: none; animation: none; inside the reduced-motion query.',
    ],
    practical: {
      title: 'Themed Interactive Card with CSS Tokens',
      brief: 'Create a tokenized card component featuring CSS variables and GPU-friendly hover motion.',
      steps: [
        'Define tokens inside :root.',
        'Style the card using var() references.',
        'Animate hover elevation via transform and add reduced-motion fallback.',
      ],
      deliverable: 'A smooth, accessible modern CSS component.',
    },
    quiz: [
      {
        id: 'q-css5-1',
        question: 'Which CSS properties are the most performant to animate because they run on the GPU compositor?',
        options: ['transform and opacity', 'width and height', 'margin and padding', 'border-width and font-size'],
        explanation: 'transform and opacity skip expensive Layout and Paint stages, sustaining smooth 60fps frames.',
      },
      {
        id: 'q-css5-2',
        question: 'How do you declare a global CSS variable for a brand color and use it on a button?',
        options: [
          ':root { --brand: #4f46e5; } and background: var(--brand);',
          '$brand: #4f46e5; and background: $brand;',
          'global { brand = #4f46e5; }',
          'var(--brand = #4f46e5);',
        ],
        explanation: 'Native CSS Custom Properties are declared with --name on :root and retrieved via var(--name).',
      },
      {
        id: 'q-css5-3',
        question: 'What is the purpose of @media (prefers-reduced-motion: reduce)?',
        options: [
          'It allows disabling or toning down animations for users who enabled reduced motion in their OS for accessibility',
          'It pauses video streams on low battery only',
          'It slows CSS parsing down by 50%',
          'It hides all images on desktop screens',
        ],
        explanation: 'Respecting prefers-reduced-motion prevents vestibular discomfort for motion-sensitive users.',
      },
    ],
  }),

  'css-9': buildLocalizedLessonDetail({
    topic: 'Tailwind CSS: Utility-First Responsive & Dark Mode Styling',
    focus: 'Compose responsive layouts rapidly with Tailwind CSS utility classes, Mobile-First breakpoints (md:), and dark: mode variants.',
    objectives: [
      'Combine Flexbox/Grid utilities like flex items-center justify-between gap-4',
      'Apply responsive Mobile-First modifiers such as md:grid-cols-3',
      'Style dark-theme surfaces cleanly using the dark: variant prefix',
    ],
    theorySections: [
      {
        heading: 'Utility-First Composition',
        body: 'Tailwind CSS provides small, composable utility classes that map directly to design tokens. Instead of inventing bespoke class names for every wrapper, compose flex items-center justify-between gap-4 directly on your markup.',
      },
      {
        heading: 'Responsive Breakpoints & Dark Mode',
        body: 'Tailwind follows Mobile-First breakpoints: grid-cols-1 applies everywhere, while md:grid-cols-3 kicks in at 768px and above. Prefix utilities with dark: (e.g. dark:bg-slate-900) to adapt surfaces automatically in dark mode.',
      },
    ],
    codeExampleTitle: 'Responsive Tailwind card grid with dark mode',
    codeExampleExplanation: 'Demonstrates utility composition, md: responsive columns, and dark: color tokens.',
    steps: [
      ['Add layout utilities', 'Use flex or grid utilities with gap spacing.'],
      ['Add responsive & dark variants', 'Include md: breakpoint and dark: styling classes.'],
      ['Verify markup', 'Run Check code to validate your Tailwind class composition.'],
    ],
    hints: [
      'md:grid-cols-3 activates a 3-column grid at 768px and wider.',
      'flex items-center justify-between aligns items vertically centered and spaced apart.',
      'Use dark:bg-slate-900 to style dark mode backgrounds.',
    ],
    mistake: [
      'Constructing dynamic Tailwind class names via string concatenation like `bg-${color}-500`',
      'Tailwind scans source files statically at build time and will purge dynamically assembled class names.',
      'Always write complete static class strings or map states to full class literals.',
    ],
    independent: [
      'Add smooth hover elevation utilities',
      'Add hover:-translate-y-0.5 transition-transform to your card element.',
      'Cards respond subtly to pointer hover without custom CSS files.',
      'Combine transition utilities with hover: variants.',
    ],
    practical: {
      title: 'Utility-First Pricing Grid',
      brief: 'Build a responsive 3-card pricing grid using Tailwind layout, breakpoint, and dark-mode utilities.',
      steps: [
        'Use grid grid-cols-1 md:grid-cols-3 gap-6.',
        'Align card headers with flex items-center justify-between.',
        'Add dark: surface and text utilities.',
      ],
      deliverable: 'A responsive Tailwind CSS UI component.',
    },
    quiz: [
      {
        id: 'q-css9-1',
        question: 'What does the class "md:grid-cols-3" mean in Tailwind CSS’s Mobile-First system?',
        options: [
          'The grid displays 3 columns on medium screens (768px) and larger',
          'The grid displays 3 columns only on small phones under 400px',
          'The grid adds 3px of margin',
          'The grid hides 3 columns permanently',
        ],
        explanation: 'Tailwind breakpoints use min-width, so md: targets 768px and all wider viewports.',
      },
      {
        id: 'q-css9-2',
        question: 'What does the Tailwind utility combination "flex items-center justify-between gap-4" do?',
        options: [
          'Creates a Flexbox container, vertically centers children, pushes them to opposite edges, and adds 1rem (16px) spacing',
          'Creates a 4-column table with centered borders',
          'Positions elements absolutely at 4px from the top',
          'Hides elements on tablet devices',
        ],
        explanation: 'Each utility maps directly to display:flex, align-items:center, justify-content:space-between, and gap:1rem.',
      },
      {
        id: 'q-css9-3',
        question: 'What does the dark: prefix mean in a Tailwind class such as dark:bg-slate-900?',
        options: [
          'bg-slate-900 is applied only when dark mode is active',
          'The element stays permanently black in every theme',
          'It reduces screen brightness by 50%',
          'It only applies when printing the page',
        ],
        explanation: 'The dark: variant conditionally activates utilities when dark mode is enabled.',
      },
    ],
  }),

  'js-6': buildLocalizedLessonDetail({
    topic: 'Conditionals, Strict Equality (===), Truthy/Falsy & Logical Operators',
    focus: 'Write predictable JavaScript branching logic using strict equality (===), logical operators (&&, ||), and safe Truthy/Falsy checks.',
    objectives: [
      'Prefer strict equality (===) over loose equality (==) to prevent type coercion surprises',
      'Identify JavaScript Falsy values and remember that [] and {} are Truthy',
      'Combine conditions clearly with && (AND), || (OR), and Nullish Coalescing (??)',
    ],
    theorySections: [
      {
        heading: 'Strict Equality (===) vs Loose Equality (==)',
        body: 'The loose == operator silently coerces types, causing confusing bugs such as 0 == "" evaluating to true. Always use === and !== to compare both value and type cleanly.',
      },
      {
        heading: 'Truthy, Falsy & Empty Arrays',
        body: 'Only false, 0, -0, 0n, "", null, undefined, and NaN are Falsy. Surprisingly to beginners, an empty array [] and an empty object {} are Truthy—so check array.length === 0 to test emptiness.',
      },
    ],
    codeExampleTitle: 'Role & discount eligibility checks',
    codeExampleExplanation: 'Uses strict equality, logical AND, and nullish fallback cleanly.',
    steps: [
      ['Inspect the condition inputs', 'Review the variables passed to the conditional function.'],
      ['Implement strict checks', 'Use === and && to return the exact expected result.'],
      ['Run runtime tests', 'Click Check code to execute your logic inside the isolated sandbox.'],
    ],
    hints: [
      'Always use === instead of == for reliable comparisons.',
      'Use && when both conditions must hold simultaneously.',
      'Check empty arrays via arr.length === 0 rather than !arr.',
    ],
    mistake: [
      'Using if (!items) expecting it to detect an empty array []',
      'Boolean([]) is true in JavaScript, so !items evaluates to false even when empty.',
      'Check if (items.length === 0) instead.',
    ],
    independent: [
      'Handle missing configuration with Nullish Coalescing (??)',
      'Return config.timeout ?? 3000 so 0 is preserved while null/undefined falls back to 3000.',
      'Zero values are not accidentally overwritten like they would be with ||.',
      'Use ?? whenever 0 or "" are valid inputs.',
    ],
    practical: {
      title: 'Access Control Guard Function',
      brief: 'Build a clean authorization helper evaluating user status, role, and fallback defaults.',
      steps: [
        'Use strict === comparisons for roles.',
        'Combine flags with && and ||.',
        'Test both valid and edge inputs.',
      ],
      deliverable: 'A bug-free JavaScript conditional helper.',
    },
    quiz: [
      {
        id: 'q-js6-1',
        question: 'What does Boolean([]) evaluate to in JavaScript?',
        options: [
          'false because the array has no items',
          'true — in JavaScript both [] and {} are Truthy, so check array.length === 0 for emptiness',
          'null',
          'Throws a SyntaxError',
        ],
        explanation: 'Every object reference (including empty arrays) is Truthy in JavaScript.',
      },
      {
        id: 'q-js6-2',
        question: 'Why should JavaScript comparisons almost always use === instead of ==?',
        options: [
          '=== checks both value and type without implicit coercion, avoiding traps like 0 == ""',
          '== is not supported in modern browsers',
          '=== runs 100x faster on strings only',
          '== only works inside while loops',
        ],
        explanation: 'Strict equality eliminates hidden type-coercion bugs.',
      },
      {
        id: 'q-js6-3',
        question: 'What does the logical && (AND) operator do in if (isLoggedIn && isAdmin)?',
        options: [
          'Evaluates to true only when both conditions are true simultaneously',
          'Evaluates to true if either condition is true',
          'Negates both booleans',
          'Concatenates both variables into a string',
        ],
        explanation: 'Logical AND requires every operand to be truthy.',
      },
    ],
  }),

  'js-8': buildLocalizedLessonDetail({
    topic: 'Functions and return values',
    focus: 'Start with one function that takes two numbers and returns their product.',
    objectives: [
      'Call a function with arguments and use its returned value',
      'Write an arrow function with an implicit return',
      'Read default parameters and identify where a variable is visible',
    ],
    theorySections: [
      {
        heading: 'Return a result',
        body: 'A function takes input and does work. In calculateArea(5, 4), the arguments fill the width and height parameters. Return width * height to give the caller the result. console.log just shows a value in the console. An ordinary function that reaches the end without return yields undefined.',
      },
      {
        heading: 'Write the same function as an arrow',
        body: 'The expression body in (width, height) => width * height returns its value automatically. A block body with braces needs an explicit return. A default parameter such as height = 1 is used when the caller omits the argument or passes undefined.',
      },
      {
        heading: 'Find where a variable is visible',
        body: 'A const declared inside a function is not visible by name from outside it. An inner function can still access bindings from the outer function even after it has returned. This is a closure.',
      },
    ],
    codeExampleTitle: 'Calculate an area with a default height',
    codeExampleExplanation: 'The first call passes both arguments. The second uses the default height of 1.',
    steps: [
      ['Define the required function', 'Match the exact function name and parameter list.'],
      ['Return the computed result', 'Avoid only calling console.log when a return value is tested.'],
      ['Run automated runtime assertions', 'Click Check code to verify your function with multiple inputs.'],
    ],
    hints: [
      'Use the multiplication operator * between the parameters.',
      'Return the result with return width * height.',
    ],
    mistake: [
      'Writing const sum = (a, b) => { a + b } without return',
      'Adding curly braces turns an arrow function into a block body that returns undefined.',
      'Either omit the braces for an implicit return or write return a + b; explicitly.',
    ],
    independent: [
      'Write a pure calculateTotal(price, tax = 0.23) helper',
      'Compute total rounded to 2 decimals with a default 23% VAT rate.',
      'Calling calculateTotal(100) returns 123 while calculateTotal(100, 0.08) returns 108.',
      'Use Number((price * (1 + tax)).toFixed(2)).',
    ],
    practical: {
      title: 'Reusable Utility Functions Library',
      brief: 'Create concise pure utility functions with default parameters and arrow syntax.',
      steps: [
        'Write arrow helpers with explicit or implicit returns.',
        'Add default parameters to guard missing inputs.',
      ],
      deliverable: 'A tested set of pure JavaScript utility functions.',
    },
    quiz: [
      {
        id: 'q-js8-1',
        question: 'What does an ordinary JavaScript function return when it reaches the end of its body without a return statement?',
        options: ['The number 0', 'undefined', 'An empty string ""', 'It throws a compile error'],
        explanation: 'An ordinary function returns undefined when it reaches the end of its body without a return statement.',
      },
      {
        id: 'q-js8-2',
        question: 'What is the arrow function const add = (a, b) => a + b;?',
        options: [
          'A concise function expression with an implicit return because it uses a single expression without curly braces',
          'An infinite loop construct',
          'A special associative array type',
          'A comment ignored by JavaScript',
        ],
        explanation: 'Arrow functions without block braces automatically return the evaluated expression.',
      },
      {
        id: 'q-js8-3',
        question: 'What do default parameters like function greet(name = "Guest") do?',
        options: [
          'Substitute "Guest" whenever greet() is called without an argument or with undefined',
          'Prevent callers from passing a custom name',
          'Convert every argument into an array',
          'Execute the function twice',
        ],
        explanation: 'Default parameters activate automatically for omitted or undefined arguments.',
      },
    ],
  }),

  'js-7': buildLocalizedLessonDetail({
    topic: 'Arrays & Loops (for, for...of, push, slice)',
    focus: 'Store ordered collections in arrays, iterate cleanly with loops, and understand zero-based indexing.',
    objectives: [
      'Index arrays accurately starting at 0 (last index = length - 1)',
      'Append and inspect items using .push(), .includes(), and .slice()',
      'Iterate over collections cleanly with for and for...of loops',
    ],
    theorySections: [
      {
        heading: 'Zero-Based Array Indexing',
        body: 'JavaScript arrays are zero-indexed: the first item sits at index 0 and the last item at array.length - 1. Reading an out-of-bounds index returns undefined rather than crashing.',
      },
      {
        heading: 'Core Array Operations & Clean Iteration',
        body: 'Use .push() to append an item to the end, .slice() to copy a portion without mutating the original array, and for (const item of list) for readable iteration without off-by-one index errors.',
      },
    ],
    codeExampleTitle: 'Iterating and aggregating array values',
    codeExampleExplanation: 'Uses for...of and core array methods to process a list cleanly.',
    steps: [
      ['Inspect the starter array', 'Check the initial elements and required output.'],
      ['Loop and accumulate', 'Iterate with for or for...of and apply the requested array method.'],
      ['Verify runtime behavior', 'Click Check code to run the automated sandbox tests.'],
    ],
    hints: [
      'Remember the last element of a 10-item array is at index 9.',
      'Use .push(item) to append to the end of an array.',
    ],
    mistake: [
      'Writing i <= arr.length in a classic for loop',
      'On the final iteration arr[arr.length] is undefined, producing NaN or broken strings.',
      'Always use i < arr.length or prefer for (const item of arr).',
    ],
    independent: [
      'Compute the average of a numeric array safely',
      'Return 0 when the array is empty instead of NaN.',
      'Calling average([]) returns 0 and average([10, 20, 30]) returns 20.',
      'Guard with if (nums.length === 0) return 0; before dividing.',
    ],
    practical: {
      title: 'Shopping List Processor',
      brief: 'Build array helper functions to append items and sum quantities cleanly.',
      steps: [
        'Use .push() and for...of loops.',
        'Verify empty-array edge cases safely.',
      ],
      deliverable: 'A working array processing script passing all runtime tests.',
    },
    quiz: [
      {
        id: 'q-js7-1',
        question: 'What is the index of the last element in an array with 10 elements (array.length === 10)?',
        options: [
          '10',
          '9 (because JavaScript array indexing always starts at 0)',
          '11',
          '-1',
        ],
        explanation: 'Indices run from 0 to length - 1, so the 10th item is at index 9.',
      },
      {
        id: 'q-js7-2',
        question: 'Which method appends a new element to the very END of an existing JavaScript array?',
        options: ['.push()', '.pop()', '.shift()', '.slice()'],
        explanation: '.push() adds one or more elements to the end of an array and returns the new length.',
      },
      {
        id: 'q-js7-3',
        question: 'What does accessing an out-of-bounds index such as ["HTML", "CSS"][5] return?',
        options: ['undefined', 'null', 'false', '0'],
        explanation: 'Reading a missing array index in JavaScript safely evaluates to undefined.',
      },
    ],
  }),

  'js-9': buildLocalizedLessonDetail({
    topic: 'Objects, Destructuring, Optional Chaining & LocalStorage',
    focus: 'Model structured entities with objects, extract fields cleanly with destructuring, guard nested lookups with ?., and persist JSON in localStorage.',
    objectives: [
      'Extract object properties concisely via destructuring (const { name, role } = user)',
      'Prevent TypeError crashes on nested data with optional chaining (?.)',
      'Serialize and restore objects in localStorage using JSON.stringify and JSON.parse',
    ],
    theorySections: [
      {
        heading: 'Destructuring & Optional Chaining (?.)',
        body: 'Object destructuring unpacks named properties into local constants cleanly. When reading deeply nested optional objects (user?.profile?.avatar), optional chaining short-circuits to undefined instead of throwing a TypeError.',
      },
      {
        heading: 'Persisting Objects with JSON & localStorage',
        body: 'Browser localStorage stores strings exclusively. Always serialize objects with JSON.stringify(obj) when saving and deserialize with JSON.parse(raw) wrapped in try/catch when reading.',
      },
    ],
    codeExampleTitle: 'Structured user object and safe JSON serialization',
    codeExampleExplanation: 'Combines destructuring, optional chaining, and JSON serialization cleanly.',
    steps: [
      ['Inspect the object shape', 'Review the fields required by the exercise.'],
      ['Apply destructuring & JSON', 'Extract properties and serialize/read cleanly.'],
      ['Verify runtime output', 'Run Check code to test your implementation in the isolated sandbox.'],
    ],
    hints: [
      'Use const { name, role } = user; to unpack object properties.',
      'Convert objects to strings with JSON.stringify before storing in localStorage.',
      'Use ?. to safely access potentially missing nested properties.',
    ],
    mistake: [
      'Passing a raw JavaScript object directly to localStorage.setItem("user", user)',
      'JavaScript coerces it to the useless literal string "[object Object]".',
      'Always call localStorage.setItem("user", JSON.stringify(user)).',
    ],
    independent: [
      'Clone and update an object immutably with Spread (...)',
      'Create const updated = { ...user, role: "admin" } without mutating the original object.',
      'The original user retains its old role while updated reflects the change.',
      'Spread properties first, then override the fields you want to change.',
    ],
    practical: {
      title: 'User Preferences Storage Helper',
      brief: 'Implement safe saveSettings and loadSettings helpers using JSON and optional chaining.',
      steps: [
        'Serialize settings with JSON.stringify.',
        'Parse stored JSON inside try/catch with sensible fallback defaults.',
        'Read nested options safely using ?.',
      ],
      deliverable: 'A resilient client-side object persistence utility.',
    },
    quiz: [
      {
        id: 'q-js9-1',
        question: 'Why must you call JSON.stringify(obj) before storing an object in localStorage?',
        options: [
          'Because localStorage stores strings only — saving a raw object turns it into the unusable string "[object Object]"',
          'To encrypt passwords against attackers',
          'Because CSS stops working without it',
          'It is a PostgreSQL server requirement',
        ],
        explanation: 'localStorage is a string key-value store; JSON.stringify preserves structured object data.',
      },
      {
        id: 'q-js9-2',
        question: 'How do you destructure the name and role properties from a user object most cleanly?',
        options: [
          'const { name, role } = user;',
          'const [name, role] = user;',
          'extract(user, "name", "role");',
          'user -> (name, role);',
        ],
        explanation: 'Curly braces destructure named properties from objects (square brackets are for arrays).',
      },
      {
        id: 'q-js9-3',
        question: 'What does optional chaining (?.) do in user?.profile?.avatar?',
        options: [
          'Safely evaluates to undefined instead of throwing a TypeError if user or profile is null/undefined',
          'Automatically fetches missing fields from a remote server',
          'Deletes the avatar property',
          'Converts the object to JSON',
        ],
        explanation: 'Optional chaining short-circuits gracefully when encountering nullish references.',
      },
    ],
  }),

  'js-3': buildLocalizedLessonDetail({
    topic: 'DOM Manipulation, Events (addEventListener) & XSS Safety',
    focus: 'Query DOM elements with querySelector, wire click and submit handlers with addEventListener, and update text safely with textContent.',
    objectives: [
      'Locate elements flexibly using document.querySelector',
      'Prevent unwanted full-page reloads inside form submit handlers via event.preventDefault()',
      'Insert user-supplied strings safely via .textContent instead of .innerHTML to prevent XSS',
    ],
    theorySections: [
      {
        heading: 'Selecting & Updating the DOM Safely',
        body: 'document.querySelector accepts any CSS selector and returns the first matching element. When updating displayed text, prefer element.textContent over innerHTML so untrusted input is never interpreted as executable HTML/scripts (preventing XSS).',
      },
      {
        heading: 'Handling Events Cleanly',
        body: 'Attach interactive handlers using element.addEventListener("click", ...). Inside form submit listeners, call event.preventDefault() immediately so JavaScript handles the submission without refreshing the page.',
      },
    ],
    codeExampleTitle: 'Safe interactive DOM counter & form handler',
    codeExampleExplanation: 'Queries DOM elements, calls preventDefault on submit, and updates UI via textContent.',
    steps: [
      ['Select DOM targets', 'Grab the button and display elements with querySelector.'],
      ['Attach an event listener', 'Wire addEventListener to update the UI when clicked.'],
      ['Update text safely', 'Set .textContent and run Check code to test real click behavior.'],
    ],
    hints: [
      'Use document.querySelector("#id") or document.getElementById("id").',
      'Always use .textContent when inserting plain text.',
      'Call event.preventDefault() inside form submit handlers.',
    ],
    mistake: [
      'Assigning user input directly to element.innerHTML',
      'An attacker entering <img src=x onerror=...> executes arbitrary JavaScript in the victim’s browser (XSS).',
      'Always render plain text via .textContent.',
    ],
    independent: [
      'Add a toggle class button',
      'Call card.classList.toggle("active") on click to highlight an item.',
      'Clicking toggles the active visual state smoothly.',
      'classList.toggle adds the class if absent and removes it if present.',
    ],
    practical: {
      title: 'Interactive DOM Widget',
      brief: 'Wire up a live DOM counter and safe text previewer using addEventListener and textContent.',
      steps: [
        'Query interactive controls via document.querySelector.',
        'Attach click/submit listeners with preventDefault where appropriate.',
        'Update output nodes exclusively via .textContent.',
      ],
      deliverable: 'An interactive, XSS-safe DOM script.',
    },
    quiz: [
      {
        id: 'q-js3-1',
        question: 'Why should you use .textContent instead of .innerHTML when displaying text from a user form?',
        options: [
          '.textContent prevents XSS (Cross-Site Scripting) attacks by treating HTML markup as harmless plain text',
          '.innerHTML works only in Safari',
          '.textContent automatically translates text to English',
          '.innerHTML is forbidden by HTML5',
        ],
        explanation: 'textContent never parses HTML tags or executes injected script handlers.',
      },
      {
        id: 'q-js3-2',
        question: 'What does calling event.preventDefault() inside a form submit listener do?',
        options: [
          'Stops the browser from reloading the entire page so JavaScript can handle the submission without losing state',
          'Clears all user input from the form',
          'Closes the current browser tab',
          'Disables CSS styling on the form',
        ],
        explanation: 'preventDefault cancels the browser’s default full-page form submission navigation.',
      },
      {
        id: 'q-js3-3',
        question: 'Which method on document finds the first element matching any CSS selector (e.g. ".card button")?',
        options: ['document.querySelector()', 'document.getAll()', 'document.findCss()', 'document.selectElement()'],
        explanation: 'document.querySelector returns the first matching Element or null.',
      },
    ],
  }),

  'js-2': buildLocalizedLessonDetail({
    topic: 'Modern Array Pipelines: map, filter, find & reduce',
    focus: 'Transform, filter, search, and aggregate collections immutably using higher-order array methods.',
    objectives: [
      'Transform arrays without mutating the source using .map()',
      'Distinguish .filter() (returns all matches as an array) from .find() (returns first match)',
      'Aggregate totals cleanly with .reduce()',
    ],
    theorySections: [
      {
        heading: 'Immutable Array Transformations (.map & .filter)',
        body: 'Modern JavaScript and React rely on immutable data flows. Calling .map() or .filter() leaves the original array completely untouched and returns a brand-new array with transformed or filtered items.',
      },
      {
        heading: 'Single Lookups (.find) & Aggregation (.reduce)',
        body: 'Use .find() when you want the first object matching a predicate (or undefined if absent). Use .reduce((acc, item) => ..., initialValue) to fold an array of products or scores into a single total.',
      },
    ],
    codeExampleTitle: 'Chaining filter, map, and reduce on products',
    codeExampleExplanation: 'Filters in-stock items, maps labels, and computes the total price immutably.',
    steps: [
      ['Inspect the dataset', 'Review the input array and required transformation.'],
      ['Apply map, filter, or reduce', 'Write pure callback predicates without mutating the source array.'],
      ['Verify results', 'Click Check code to test your array transformations in the isolated sandbox.'],
    ],
    hints: [
      '.filter() returns a new array of matching items; .find() returns only the first match.',
      'Always provide an explicit initial value (such as 0) as the second argument to .reduce().',
    ],
    mistake: [
      'Omitting the initial value in .reduce() on an empty array',
      'Calling [].reduce(fn) without an initial value throws a TypeError.',
      'Always pass the initial accumulator: items.reduce((sum, x) => sum + x.price, 0).',
    ],
    independent: [
      'Chain filter and map to list discounted titles',
      'Return an uppercase array of names for items priced under 100.',
      'Original items remain unmodified while the new array holds formatted names.',
      'Chain items.filter(i => i.price < 100).map(i => i.name.toUpperCase()).',
    ],
    practical: {
      title: 'E-Commerce Cart Analytics Pipeline',
      brief: 'Compute active items, search by ID, and calculate total order cost immutably.',
      steps: [
        'Filter available items with .filter().',
        'Format display strings with .map().',
        'Calculate total order value with .reduce(..., 0).',
      ],
      deliverable: 'A pure, immutable JavaScript collection utility.',
    },
    quiz: [
      {
        id: 'q-js2-1',
        question: 'Does the .map() method mutate the original array it was called on?',
        options: [
          'Yes, it overwrites elements directly in place',
          'No, it creates and returns a brand-new array containing the transformed results',
          'Only if the array contains strings',
          'It depends on the browser',
        ],
        explanation: '.map() is non-mutating and always returns a new array of the same length.',
      },
      {
        id: 'q-js2-2',
        question: 'How does .filter() differ from .find()?',
        options: [
          '.filter() always returns a NEW array with all matching items, whereas .find() returns only the FIRST matching item (or undefined)',
          '.find() mutates the original array in place',
          '.filter() returns only the numeric count of matches',
          'Both always return identical values',
        ],
        explanation: 'Use .filter() for subsets and .find() when searching for a single item.',
      },
      {
        id: 'q-js2-3',
        question: 'What is the most common use of .reduce() on an array of objects (such as a shopping cart)?',
        options: [
          'Folding the array into a single summary value, such as calculating the total price of all items',
          'Removing the first item from the array',
          'Sorting items alphabetically',
          'Converting JSON directly to HTML',
        ],
        explanation: '.reduce() accumulates array elements into a single computed value (number, object, or map).',
      },
    ],
  }),

  'js-4': buildLocalizedLessonDetail({
    topic: 'Asynchronous JavaScript: Event Loop, Promises & async/await',
    focus: 'Understand how single-threaded JavaScript schedules microtasks and macrotasks, and write clean async/await workflows.',
    objectives: [
      'Predict execution order across synchronous code, Microtasks (Promises), and Macrotasks (setTimeout)',
      'Understand the three Promise lifecycle states: pending, fulfilled, and rejected',
      'Use await cleanly inside async functions with try/catch error handling',
    ],
    theorySections: [
      {
        heading: 'The Event Loop in Plain English',
        body: 'JavaScript executes synchronous statements on the Call Stack first. Once the Call Stack clears, the Event Loop drains every queued Microtask (resolved Promise callbacks) before running the next Macrotask (like setTimeout). That is why console.log(1), setTimeout(2, 0), console.log(3) prints 1, 3, 2.',
      },
      {
        heading: 'Promises & async/await',
        body: 'A Promise starts pending and settles as either fulfilled (resolved value) or rejected (error). Marking a function async lets you pause cleanly with await until a Promise settles without nesting .then() callbacks.',
      },
    ],
    codeExampleTitle: 'Async workflow with Promise and async/await',
    codeExampleExplanation: 'Demonstrates clean asynchronous resolution and error catching inside an async function.',
    steps: [
      ['Review async function structure', 'Ensure the function is declared with the async keyword.'],
      ['Await the asynchronous operation', 'Handle resolution and errors cleanly with try/catch.'],
      ['Run checks', 'Click Check code to verify your async implementation.'],
    ],
    hints: [
      'await can only be used inside an async function (or top-level ES module).',
      'Wrap awaited operations in try { ... } catch (err) { ... }.',
      'Remember synchronous logs always execute before setTimeout(..., 0).',
    ],
    mistake: [
      'Forgetting await before an async helper call',
      'Without await, you receive a pending Promise object instead of the resolved data.',
      'Always await async calls (or return the Promise intentionally to the caller).',
    ],
    independent: [
      'Run two Promises in parallel with Promise.all',
      'Fetch user profile and notifications concurrently instead of sequentially.',
      'Total wait time equals the slower request rather than the sum of both.',
      'Use const [profile, alerts] = await Promise.all([getProfile(), getAlerts()]);.',
    ],
    practical: {
      title: 'Async Data Loader Routine',
      brief: 'Write an async loader handling resolved payloads and rejected errors gracefully.',
      steps: [
        'Return a Promise resolving simulated data.',
        'Consume it with async/await inside try/catch.',
        'Log clean status messages.',
      ],
      deliverable: 'A clean async/await module verified in the sandbox.',
    },
    quiz: [
      {
        id: 'q-js4-1',
        question: 'In what order does this snippet log: console.log(1); setTimeout(() => console.log(2), 0); console.log(3);?',
        options: ['1, 2, 3', '1, 3, 2', '2, 1, 3', '3, 2, 1'],
        explanation: 'Synchronous statements (1 and 3) finish on the Call Stack before the queued setTimeout callback (2) runs.',
      },
      {
        id: 'q-js4-2',
        question: 'Where is the await operator permitted in standard JavaScript (outside top-level ES modules)?',
        options: [
          'Inside a function declared with the async keyword',
          'Inside any ordinary synchronous function',
          'Only inside CSS files',
          'Only inside a while(true) loop',
        ],
        explanation: 'await requires an enclosing async function context.',
      },
      {
        id: 'q-js4-3',
        question: 'What are the three possible states of a JavaScript Promise?',
        options: [
          'pending, fulfilled, rejected',
          'loading, cached, deleted',
          'start, middle, end',
          'open, closed, paused',
        ],
        explanation: 'A Promise starts pending and settles permanently as either fulfilled or rejected.',
      },
    ],
  }),

  'js-5': buildLocalizedLessonDetail({
    topic: 'Fetch API, HTTP Methods & JSON Error Handling',
    focus: 'Fetch and submit JSON data over HTTP using fetch(), inspect response.ok for 404/500 statuses, and parse responses safely.',
    objectives: [
      'Understand that fetch() only rejects on network failures—not HTTP 404 or 500 statuses',
      'Check response.ok before calling response.json() and throw descriptive errors',
      'Use semantic HTTP methods (GET, POST, PATCH, DELETE) with JSON headers',
    ],
    theorySections: [
      {
        heading: 'The Classic fetch() Gotcha: Checking response.ok',
        body: 'Unlike some HTTP libraries, native fetch() resolves its Promise even when the server replies with 404 Not Found or 500 Internal Server Error. Always check if (!response.ok) throw new Error(...) before parsing JSON.',
      },
      {
        heading: 'REST Methods & JSON Payloads',
        body: 'Use GET to read resources without side effects, POST to create new records (passing headers: { "Content-Type": "application/json" } and JSON.stringify(body)), and PATCH/DELETE for updates and removals.',
      },
    ],
    codeExampleTitle: 'Resilient async fetch() helper',
    codeExampleExplanation: 'Checks response.ok, throws on HTTP errors, and parses JSON inside try/catch.',
    steps: [
      ['Call fetch inside async/try', 'Send the request and await the response object.'],
      ['Guard with response.ok', 'Throw a clear Error when response.ok is false.'],
      ['Parse JSON safely', 'Await response.json() and verify all tests pass.'],
    ],
    hints: [
      'Always check if (!response.ok) immediately after await fetch(...).',
      'Call await response.json() to deserialize the response body.',
      'Use GET for read-only requests and POST for creating data.',
    ],
    mistake: [
      'Assuming a 404 or 500 response automatically jumps into catch(err)',
      'fetch() treats HTTP error responses as resolved Promises with response.ok === false.',
      'Explicitly throw when !response.ok so your catch block handles HTTP errors uniformly.',
    ],
    independent: [
      'Write a JSON POST helper',
      'Send { title: "New Task" } with method: "POST" and Content-Type: application/json.',
      'The server receives valid JSON and your client checks response.ok before returning parsed data.',
      'Remember to stringify the request body with JSON.stringify(payload).',
    ],
    practical: {
      title: 'Typed API Client Wrapper',
      brief: 'Implement a clean fetchJson(url) utility with HTTP status checking and error reporting.',
      steps: [
        'Execute await fetch(url).',
        'Validate response.ok and throw status details on failure.',
        'Return parsed response.json().',
      ],
      deliverable: 'A reusable, resilient Fetch API wrapper.',
    },
    quiz: [
      {
        id: 'q-js5-1',
        question: 'Does fetch("https://api.dev/missing") returning HTTP 404 automatically enter the catch block?',
        options: [
          'Yes, every HTTP error status rejects the Promise',
          'No — fetch resolves with response.ok === false; catch only runs on network failures (or if you explicitly throw)',
          'Only in Incognito mode',
          'Only over HTTPS',
        ],
        explanation: 'Always check response.ok after awaiting fetch() so HTTP 4xx/5xx responses are handled properly.',
      },
      {
        id: 'q-js5-2',
        question: 'How should you safely handle HTTP 404 or 500 errors when using fetch()?',
        options: [
          'Check response.ok (or response.status) right after await fetch(...) and throw an Error if false',
          'Rely solely on catch because fetch throws on 404',
          'Call response.json() twice',
          'Add a Retry-On-404: true header',
        ],
        explanation: 'Inspecting response.ok catches server/client HTTP errors cleanly.',
      },
      {
        id: 'q-js5-3',
        question: 'Which HTTP method is used in REST APIs to read data from a server without modifying state?',
        options: ['GET', 'POST', 'DELETE', 'PATCH'],
        explanation: 'GET requests are safe and idempotent read operations.',
      },
    ],
  }),

  'js-10': buildLocalizedLessonDetail({
    topic: 'ES Modules (import / export) & Structured Error Handling (try / catch / finally)',
    focus: 'Split JavaScript cleanly into ES modules using named vs default exports and protect risky operations with try / catch / finally.',
    objectives: [
      'Distinguish named exports (multiple per file) from a single default export',
      'Catch runtime exceptions gracefully with try / catch without crashing the app',
      'Understand that the finally block always runs for cleanup regardless of success or failure',
    ],
    theorySections: [
      {
        heading: 'Modular Code with ES Modules',
        body: 'Splitting code across focused modules improves maintainability and testability. A file can have many named exports (export const formatPrice = ...) imported with curly braces, plus at most one export default.',
      },
      {
        heading: 'Graceful Recovery with try / catch / finally',
        body: 'Wrap fallible operations such as JSON.parse or network requests in try/catch to recover cleanly. Any cleanup inside finally (such as clearing a loading spinner) executes unconditionally whether try succeeded or threw.',
      },
    ],
    codeExampleTitle: 'Safe JSON parser module with try/catch/finally',
    codeExampleExplanation: 'Exports a resilient parser helper and guarantees cleanup via finally.',
    steps: [
      ['Inspect module logic', 'Review the parsing and error handling structure.'],
      ['Add try / catch / finally', 'Catch invalid input cleanly and return a safe fallback.'],
      ['Verify tests', 'Run Check code to validate both valid and malformed inputs.'],
    ],
    hints: [
      'A module can export multiple named symbols and at most one default export.',
      'Wrap JSON.parse inside try/catch so malformed strings never crash the script.',
      'Use finally for cleanup actions that must always execute.',
    ],
    mistake: [
      'Writing an empty catch (err) {} block that swallows errors silently',
      'Silent catches hide bugs and make debugging nearly impossible.',
      'Always log the error or return a clear fallback state in catch.',
    ],
    independent: [
      'Create a custom ValidationError subclass',
      'Extend Error with class ValidationError extends Error and throw it on bad input.',
      'Callers can distinguish validation failures via err instanceof ValidationError.',
      'Call super(message) and set this.name = "ValidationError" inside the constructor.',
    ],
    practical: {
      title: 'Resilient Utility Module',
      brief: 'Build a modular JSON & formatting helper protected by try/catch/finally.',
      steps: [
        'Structure named helper functions cleanly.',
        'Guard JSON parsing with try/catch.',
        'Run cleanup logic in finally.',
      ],
      deliverable: 'A well-structured, crash-resistant JavaScript utility module.',
    },
    quiz: [
      {
        id: 'q-js10-1',
        question: 'When does code inside the "finally" block of try / catch / finally execute?',
        options: [
          'Always — regardless of whether try succeeded or threw an exception',
          'Only when an exception occurred in try',
          'Only when no error occurred',
          'Exclusively inside Node.js',
        ],
        explanation: 'finally guarantees execution for resource cleanup or resetting loading flags.',
      },
      {
        id: 'q-js10-2',
        question: 'What is the key difference between named exports (export const x) and default exports (export default)?',
        options: [
          'A single file can have many named exports (imported in braces { x }) but at most one export default',
          'export default only works in CSS files',
          'Named exports do not work in TypeScript',
          'A file with export default cannot contain other functions',
        ],
        explanation: 'Named exports encourage explicit symbol matching, while a module may expose one optional default export.',
      },
      {
        id: 'q-js10-3',
        question: 'Why wrap risky operations like JSON.parse in try { ... } catch (err) { ... }?',
        options: [
          'To catch runtime exceptions and handle errors gracefully instead of crashing the entire script',
          'To speed up code execution by 50%',
          'To push code to GitHub automatically',
          'To bypass TypeScript type checks',
        ],
        explanation: 'Structured exception handling keeps applications responsive even when external input is malformed.',
      },
    ],
  }),
};
