import type { LocalizedLessonDetail } from './lessonDetailsEn';
import { buildLocalizedLessonDetail } from './lessonDetailsEnPart1';

export const LESSON_DETAILS_EN_PART2: Record<string, LocalizedLessonDetail> = {
  'git-1': buildLocalizedLessonDetail({
    topic: 'Git Basics: Working Tree, Staging Area & Conventional Commits',
    focus: 'Track file snapshots through Working Directory -> Staging Area (git add) -> Repository (git commit) using Conventional Commits.',
    objectives: [
      'Move modified files into the Staging Area using git add',
      'Record immutable snapshots in history using git commit -m',
      'Write clear Conventional Commit messages with feat: and fix: prefixes',
    ],
    theorySections: [
      {
        heading: 'The Three States of Git',
        body: 'Git separates edits into three zones: the Working Directory (live files on disk), the Staging Area / Index (changes selected with git add), and the Repository (permanent commits recorded with git commit).',
      },
      {
        heading: 'Conventional Commits for Readable History',
        body: 'Prefixing commit messages with feat: (new feature), fix: (bug fix), docs:, or refactor: keeps git log scannable and enables automated release notes.',
      },
    ],
    codeExampleTitle: 'Core Git commit workflow',
    codeExampleExplanation: 'Initializes a repository, stages changes, and records a Conventional Commit.',
    steps: [
      ['Check working tree status', 'Inspect modified and untracked files with git status.'],
      ['Stage changes cleanly', 'Use git add to prepare the commit snapshot.'],
      ['Commit with Conventional syntax', 'Use feat: or fix: and run Check code.'],
    ],
    hints: [
      'git add . stages modified and newly created files for the next commit.',
      'git commit -m "feat: ..." permanently records staged changes.',
      'Use feat: for features and fix: for bug fixes.',
    ],
    mistake: [
      'Writing vague commit messages like "wip" or "changes"',
      'Teammates cannot understand why code changed when investigating regressions later.',
      'Write concise imperative Conventional Commits describing intent (e.g. feat: add email validation).',
    ],
    independent: [
      'Inspect compact commit history',
      'Run git log --oneline -n 5 to inspect recent commits at a glance.',
      'Each commit renders on a single line with its short hash and summary.',
      'Combine --oneline with --graph to visualize branch merges.',
    ],
    practical: {
      title: 'Clean First Commit Workflow',
      brief: 'Stage and commit a feature change using proper Conventional Commit formatting.',
      steps: ['Check status with git status.', 'Stage files with git add.', 'Commit using feat: or fix: prefix.'],
      deliverable: 'A clean, traceable Git commit history entry.',
    },
    quiz: [
      {
        id: 'q-git1-1',
        question: 'What does the command git add . do?',
        options: [
          'Uploads files directly to GitHub',
          'Stages all modified and new files from the working directory into the Staging Area',
          'Deletes all unsaved changes permanently',
          'Creates a new user account',
        ],
        explanation: 'git add moves changes into the Staging Area (Index) ready to be committed.',
      },
      {
        id: 'q-git1-2',
        question: 'Which command records prepared changes from the Staging Area as a permanent snapshot in repository history?',
        options: ['git commit -m "feat: description"', 'git status', 'git init', 'git log --oneline'],
        explanation: 'git commit creates a new commit object from the staged snapshot.',
      },
      {
        id: 'q-git1-3',
        question: 'What do the "feat:" and "fix:" prefixes mean in Conventional Commits?',
        options: [
          '"feat:" indicates a new feature and "fix:" indicates a bug fix',
          'Both mean deleting the entire repository',
          'They are secret Nginx server directives',
          'They merge branches automatically without tests',
        ],
        explanation: 'Conventional Commits standardize commit intent for both teammates and release tools.',
      },
    ],
  }),

  'git-2': buildLocalizedLessonDetail({
    topic: 'Git Branches, Pull Requests & Resolving Merge Conflicts',
    focus: 'Develop features safely on isolated branches, open clean Pull Requests, and resolve Git merge conflict markers accurately.',
    objectives: [
      'Create and switch to a feature branch using git switch -c or git checkout -b',
      'Read <<<<<<< HEAD, =======, and >>>>>>> conflict markers confidently',
      'Mark resolved conflict files with git add and finalize the merge with git commit',
    ],
    theorySections: [
      {
        heading: 'Branch-Based Feature Development',
        body: 'Branches let teammates build independent features without destabilizing main. Run git switch -c feature/login (or git checkout -b feature/login) to create and switch immediately.',
      },
      {
        heading: 'Resolving Merge Conflicts Step by Step',
        body: 'When two branches modify the same lines, Git marks your current branch under <<<<<<< HEAD and incoming changes under ======= ... >>>>>>>. Edit the file, remove all three markers, stage with git add, and finalize with git commit.',
      },
    ],
    codeExampleTitle: 'Branch creation and conflict resolution sequence',
    codeExampleExplanation: 'Shows creating a feature branch, merging cleanly, and finalizing conflict resolution.',
    steps: [
      ['Create a feature branch', 'Use git switch -c or git checkout -b.'],
      ['Resolve conflict markers', 'Keep the intended code and strip <<<<<<<, =======, and >>>>>>> markers.'],
      ['Stage and commit resolution', 'Verify all checks pass in the editor.'],
    ],
    hints: [
      '<<<<<<< HEAD marks the start of changes on your currently active branch.',
      'Always remove all three conflict marker lines before staging.',
      'Run git add <file> followed by git commit to finish the merge.',
    ],
    mistake: [
      'Committing files that still contain <<<<<<< HEAD markers',
      'Leftover conflict markers immediately cause syntax errors and break the build.',
      'Verify every conflict marker is removed and run tests before committing.',
    ],
    independent: [
      'Delete a merged feature branch cleanly',
      'Run git branch -d feature/login after your Pull Request is merged.',
      'Keeps your local branch list tidy without losing merged commits.',
      'Lowercase -d safely refuses to delete unmerged work.',
    ],
    practical: {
      title: 'Feature Branch & Conflict Drill',
      brief: 'Practice branching, conflict marker cleanup, and clean merge commits.',
      steps: [
        'Create a dedicated feature branch.',
        'Resolve conflicting lines and strip all Git markers.',
        'Stage the resolved file and finalize the commit.',
      ],
      deliverable: 'A clean conflict-free merge workflow.',
    },
    quiz: [
      {
        id: 'q-git2-1',
        question: 'What does the <<<<<<< HEAD marker indicate inside a file with a merge conflict?',
        options: [
          'A syntax error inside package.json',
          'The beginning of changes belonging to your currently checked-out branch',
          'The end of the source file',
          'Code downloaded from a remote CDN',
        ],
        explanation: 'HEAD points to your currently active branch; lines between <<<<<<< HEAD and ======= are yours.',
      },
      {
        id: 'q-git2-2',
        question: 'Which command creates a new branch "feature/login" and switches to it immediately?',
        options: [
          'git checkout -b feature/login (or git switch -c feature/login)',
          'git branch -D feature/login',
          'git push --force',
          'git merge feature/login',
        ],
        explanation: 'Both git switch -c and git checkout -b create and activate the branch in one step.',
      },
      {
        id: 'q-git2-3',
        question: 'What must you do after manually resolving conflicts and removing <<<<<<<, =======, and >>>>>>> markers?',
        options: [
          'Mark the file resolved with git add <file> and complete the merge with git commit',
          'Delete the .git directory',
          'Reinstall Node.js',
          'Leave the markers in place for GitHub to remove',
        ],
        explanation: 'Staging the cleaned file marks the conflict resolved so git commit can complete the merge.',
      },
    ],
  }),

  'git-3': buildLocalizedLessonDetail({
    topic: 'Undoing Mistakes Safely: restore, stash, revert & reset',
    focus: 'Rescue unfinished work with git stash, undo public commits safely with git revert, and understand git reset --soft vs --hard.',
    objectives: [
      'Use git revert (not reset --hard) to undo commits already pushed to shared branches',
      'Shelve unfinished changes temporarily with git stash and restore via git stash pop',
      'Distinguish git reset --soft HEAD~1 (keeps changes staged) from --hard (discards files)',
    ],
    theorySections: [
      {
        heading: 'Three Versions of a File in Git: HEAD vs Staging Area (Index) vs Working Tree',
        body: 'At any moment a tracked file can exist in three distinct states: (1) `HEAD` (the last committed snapshot), (2) `Staging Area / Index` (what you staged via `git add`), and (3) `Working Tree` (your latest unsaved/uncommitted edits on disk). Crucially, `git restore <file>` restores the Working Tree from the **Staging Area (Index)** by default (putting it back to `HEAD` only if the file was not staged). To restore a file directly from the last commit regardless of what is staged in the Index, run `git restore --source=HEAD <file>` (or `git restore --source=HEAD --staged --worktree <file>`). Inspect differences anytime with `git diff` (Working Tree vs Index) and `git diff --staged` (Index vs HEAD).',
      },
      {
        heading: 'Safe Public Reverts, Local Resets & git stash',
        body: 'Never rewrite history that teammates already pulled: `git revert <commit>` creates a new inverse commit that cleanly undoes a bug on shared branches (`main`), whereas `git reset --soft HEAD~1` (keeps changes staged) and `git reset --hard HEAD~1` (permanently wipes Working Tree and Index) are strictly for private local history. Use `git stash` and `git stash pop` to shelve and restore unfinished work when switching branches.',
      },
    ],
    codeExampleTitle: 'Safe recovery commands in Git',
    codeExampleExplanation: 'Illustrates git restore --source=HEAD, git stash/pop, and non-destructive git revert.',
    steps: [
      ['Inspect the 3 file states', 'Check Working Tree vs Index (git diff) and Index vs HEAD (git diff --staged).'],
      ['Apply restore, stash, or revert', 'Use git restore --source=HEAD, git stash pop, or git revert safely.'],
      ['Validate checks', 'Run Check code to verify all requirements pass.'],
    ],
    hints: [
      'Use git revert on shared branches like main.',
      'Use git restore <file> to restore from the Staging Area (Index), or git restore --source=HEAD <file> to restore from the last commit.',
      'git reset --soft HEAD~1 undoes the commit while keeping changes staged.',
    ],
    ruleDescriptions: {
      'r-g3-3': 'HTML markup includes the stashed recovery status (`Przywrócono odłożone zmiany`)',
    },
    mistake: [
      'Running git reset --hard and force-pushing to shared main',
      'Rewriting shared history breaks every teammate’s local clone and can erase others’ commits.',
      'Always use git revert <commit-hash> on shared branches.',
    ],
    independent: [
      'Discard uncommitted edits in a single file safely',
      'Run git restore <filename> to revert the working tree from the Staging Area (or git restore --source=HEAD <filename> to restore directly from HEAD).',
      'Only the targeted file resets without touching other modified files.',
      'Use git restore --staged <file> to unstage without losing edits.',
    ],
    practical: {
      title: 'Git Time-Travel Recovery Playbook',
      brief: 'Choose the right non-destructive Git undo tool for three common team emergencies.',
      steps: [
        'Shelve unfinished work with git stash and restore with git stash pop.',
        'Revert a broken shared commit with git revert.',
        'Understand --soft vs --hard local resets.',
      ],
      deliverable: 'A safe Git recovery checklist.',
    },
    quiz: [
      {
        id: 'q-git3-1',
        question: 'Why should you use `git revert` instead of `git reset --hard` to undo a faulty commit already pushed to shared main?',
        options: [
          'git revert creates a new commit reversing the changes without erasing history, keeping teammates’ repositories intact',
          'git reset only works on Sundays',
          'GitHub blocks git restore',
          'There is no difference between them',
        ],
        explanation: 'Reverting preserves shared history and avoids destructive force-pushes.',
      },
      {
        id: 'q-git3-2',
        question: 'What does git stash do when you must switch branches urgently in the middle of unfinished work?',
        options: [
          'Temporarily saves uncommitted edits onto a stack and cleans the working tree for later restoration via git stash pop',
          'Permanently deletes the last 5 commits',
          'Deploys unfinished code directly to production',
          'Renames the GitHub repository',
        ],
        explanation: 'git stash lets you switch branches cleanly without making half-baked commits.',
      },
      {
        id: 'q-git3-3',
        question: 'How does git reset --soft HEAD~1 differ from git reset --hard HEAD~1?',
        options: [
          '--soft undoes the last commit while keeping changes staged in the Staging Area, whereas --hard permanently discards file changes',
          '--hard pushes changes to GitHub while --soft does not',
          'Both delete the entire project folder',
          '--soft only works on main',
        ],
        explanation: '--soft preserves your work in the index; --hard wipes both index and working directory.',
      },
    ],
  }),

  'git-4': buildLocalizedLessonDetail({
    topic: 'Remote GitHub Workflow: SSH Keys, fetch vs pull & Forks',
    focus: 'Authenticate cleanly with Ed25519 SSH keys, distinguish git fetch from git pull, and contribute to Open Source via Forks.',
    objectives: [
      'Explain how git fetch updates remote metadata safely without touching working files, unlike git pull',
      'Contribute to external Open Source projects through Forks and Pull Requests',
      'Use cryptographic SSH key pairs instead of account passwords for GitHub CLI operations',
    ],
    theorySections: [
      {
        heading: 'git fetch vs git pull',
        body: 'git fetch downloads new commits and branch pointers from origin without altering your open files. git pull executes git fetch followed immediately by a merge (or rebase) into your active branch.',
      },
      {
        heading: 'SSH Authentication & Open Source Forks',
        body: 'An Ed25519 SSH key pair secures Git transport without password prompts. When contributing to repositories you do not own, Fork the repo on GitHub, push to your fork, and submit an upstream Pull Request.',
      },
    ],
    codeExampleTitle: 'Configuring SSH remote and syncing safely',
    codeExampleExplanation: 'Demonstrates inspecting remotes, fetching upstream commits, and pulling updates.',
    steps: [
      ['Inspect remote configuration', 'Check origin URL and SSH setup details.'],
      ['Compare fetch and pull', 'Document the safe remote synchronization commands.'],
      ['Validate checks', 'Run Check code to verify all remote workflow requirements.'],
    ],
    hints: [
      'git fetch downloads remote metadata without modifying your working directory.',
      'Forking creates your own copy of an Open Source repo so you can submit Pull Requests.',
      'SSH uses a public/private key pair for secure passwordless GitHub authentication.',
    ],
    mistake: [
      'Sharing or committing your private SSH key (~/.ssh/id_ed25519)',
      'Anyone holding your private key gains full push access to your GitHub repositories.',
      'Upload ONLY the public key (.pub) to GitHub and keep the private key strictly local.',
    ],
    independent: [
      'Add an upstream remote to a forked repository',
      'Run git remote add upstream <original-repo-url> and sync via git fetch upstream.',
      'Your fork stays up to date with the main Open Source project.',
      'Check configured remotes anytime with git remote -v.',
    ],
    practical: {
      title: 'Remote Sync & Open Source Contribution Guide',
      brief: 'Set up SSH remote access, inspect remote updates with fetch, and structure a clean Fork PR.',
      steps: [
        'Verify remote URLs with git remote -v.',
        'Inspect remote commits with git fetch before merging.',
        'Outline the Fork -> Branch -> Pull Request cycle.',
      ],
      deliverable: 'A repeatable remote GitHub collaboration checklist.',
    },
    quiz: [
      {
        id: 'q-git4-1',
        question: 'How does `git fetch` differ from `git pull`?',
        options: [
          'git fetch only downloads remote metadata and commits without modifying your open files, while git pull downloads and immediately merges them into your current branch',
          'git fetch uploads files to the server',
          'git pull deletes the remote repository',
          'There is no difference between them',
        ],
        explanation: 'git fetch is always safe to inspect remote progress; git pull = fetch + merge.',
      },
      {
        id: 'q-git4-2',
        question: 'Why do contributors Fork an Open Source repository on GitHub instead of running git push directly?',
        options: [
          'It creates a personal copy under your own GitHub account where you can push branches and open a Pull Request',
          'It automatically purchases a commercial license',
          'It deletes the original author’s project',
          'It converts JavaScript into Python',
        ],
        explanation: 'Forking allows anyone to propose changes without direct write permissions upstream.',
      },
      {
        id: 'q-git4-3',
        question: 'Why are SSH keys recommended over account passwords for daily GitHub CLI work?',
        options: [
          'SSH key pairs provide strong cryptographic authentication without retyping passwords and are required by GitHub instead of CLI passwords',
          'SSH keys compress project images',
          'SSH works without an internet connection',
          'SSH keys fix JavaScript syntax errors automatically',
        ],
        explanation: 'GitHub mandates SSH keys or scoped tokens rather than account passwords in CLI.',
      },
    ],
  }),

  'git-5': buildLocalizedLessonDetail({
    topic: 'Code Review Culture, git blame & merge vs rebase',
    focus: 'Conduct constructive engineering Code Reviews, trace historical context with git blame, and apply rebase safely on private branches only.',
    objectives: [
      'Use git blame to discover why a line of code exists and which commit introduced it',
      'Never run git rebase on public shared branches like main',
      'Focus Code Reviews on correctness, security, readability, and shared team knowledge',
    ],
    theorySections: [
      {
        heading: 'Constructive Code Reviews & git blame',
        body: 'Code Review catches logic bugs, security flaws, and unclear design while spreading domain knowledge across the team. git blame helps trace the commit and business rationale behind any line of code.',
      },
      {
        heading: 'The Golden Rule of git rebase',
        body: 'git rebase replays local feature commits cleanly onto the latest main for a linear history—but NEVER rebase a public shared branch because rewriting commit hashes breaks teammates’ clones.',
      },
    ],
    codeExampleTitle: 'Safe local rebase before opening a PR',
    codeExampleExplanation: 'Updates a private feature branch onto origin/main while leaving shared history untouched.',
    steps: [
      ['Review team guidelines', 'Inspect the Code Review and Git history rules.'],
      ['Document merge vs rebase rules', 'Specify when to rebase locally vs merge publicly.'],
      ['Verify checks', 'Run Check code to complete the exercise.'],
    ],
    hints: [
      'git blame helps uncover the original commit context behind a line of code.',
      'Never rebase shared public branches like main.',
      'Code Review aims to improve quality, security, and shared understanding.',
    ],
    mistake: [
      'Leaving nitpicky or personal comments in Code Reviews instead of actionable feedback',
      'Creates friction and slows delivery while missing genuine logic or security bugs.',
      'Automate formatting via Prettier/ESLint and focus reviews on architecture, edge cases, and clarity.',
    ],
    independent: [
      'Write a clean PR description template',
      'Include Summary, Testing Steps, and Risk Assessment sections.',
      'Reviewers can verify your Pull Request in half the time.',
      'Link related issue numbers using Closes #123.',
    ],
    practical: {
      title: 'Team Code Review Checklist',
      brief: 'Prepare a practical Pull Request and Code Review rubric for a Full Stack team.',
      steps: [
        'Check correctness, error handling, and security.',
        'Verify clean commit history without rebasing shared branches.',
      ],
      deliverable: 'An actionable Code Review checklist.',
    },
    quiz: [
      {
        id: 'q-git5-1',
        question: 'What is `git blame` (or VS Code GitLens inline blame) used for in daily engineering work?',
        options: [
          'Checking which commit, when, and why a specific line of code was modified to understand its original context',
          'Automatically locking the account of a developer who wrote a bug',
          'Deleting repository history',
          'Compiling CSS files',
        ],
        explanation: 'git blame links every line back to its commit message and PR discussion.',
      },
      {
        id: 'q-git5-2',
        question: 'When must you NEVER run git rebase?',
        options: [
          'On a public, shared branch (such as main) where teammates already work, because rebase rewrites commit history',
          'On your own private local feature branch before opening a Pull Request',
          'When a project has more than 5 files',
          'When using TypeScript',
        ],
        explanation: 'Rebasing shared commits alters SHA hashes and causes painful divergence for teammates.',
      },
      {
        id: 'q-git5-3',
        question: 'What is the primary goal of Code Review before merging a Pull Request?',
        options: [
          'Catching logic bugs and security flaws, maintaining readability, and sharing knowledge across the team',
          'Measuring the author’s typing speed',
          'Forcing authors to avoid all libraries',
          'Renaming all variables to single letters',
        ],
        explanation: 'Code Reviews raise software quality and ensure multiple team members understand every change.',
      },
    ],
  }),

  'git-6': buildLocalizedLessonDetail({
    topic: 'Production Releases: SemVer (v1.0.0), Git Tags & Git Hooks',
    focus: 'Version software cleanly with Semantic Versioning (MAJOR.MINOR.PATCH), create annotated Git tags, and automate pre-commit checks with Husky.',
    objectives: [
      'Increment MAJOR, MINOR, and PATCH numbers accurately according to SemVer',
      'Mark production releases with annotated tags (git tag -a v1.0.0)',
      'Enforce pre-commit linting and tests automatically via Git Hooks (Husky + lint-staged)',
    ],
    theorySections: [
      {
        heading: 'Semantic Versioning (MAJOR.MINOR.PATCH)',
        body: 'SemVer communicates change impact immediately: bump PATCH (1.4.2 -> 1.4.3) for backward-compatible bug or security fixes, MINOR (1.2.0 -> 1.3.0) for backward-compatible features, and MAJOR (1.x -> 2.0.0) for breaking API changes.',
      },
      {
        heading: 'Annotated Tags & Pre-Commit Git Hooks',
        body: 'Use annotated tags (git tag -a v1.0.0 -m "Release 1.0.0") for immutable release points. Pair Husky and lint-staged in pre-commit hooks so broken formatting or failing lint checks never enter Git.',
      },
    ],
    codeExampleTitle: 'Release tagging and Husky pre-commit setup',
    codeExampleExplanation: 'Shows SemVer version metadata and automated lint-staged pre-commit configuration.',
    steps: [
      ['Inspect version configuration', 'Verify MAJOR.MINOR.PATCH formatting.'],
      ['Add release & hook metadata', 'Include SemVer release details and pre-commit check rules.'],
      ['Validate checks', 'Run Check code to confirm all release checks pass.'],
    ],
    hints: [
      'PATCH increments for backward-compatible bug/security fixes.',
      'MINOR increments for backward-compatible new features.',
      'Git Hooks (Husky + lint-staged) catch lint/test failures before commits are created.',
    ],
    mistake: [
      'Releasing breaking API changes in a PATCH bump',
      'Consumers updating patch releases expect safe upgrades and suffer sudden production crashes.',
      'Reserve breaking contract changes strictly for MAJOR version increments.',
    ],
    independent: [
      'Draft a CHANGELOG.md entry for v1.1.0',
      'List Added, Changed, and Fixed sections under version 1.1.0.',
      'Users immediately understand what changed between releases.',
      'Follow Keep a Changelog formatting conventions.',
    ],
    practical: {
      title: 'Production Release Checklist',
      brief: 'Prepare SemVer tagging and pre-commit hook automation for a production repo.',
      steps: [
        'Classify fixes, features, and breaking changes using SemVer.',
        'Create an annotated Git tag.',
        'Configure a pre-commit hook running lint and tests.',
      ],
      deliverable: 'A repeatable production release configuration.',
    },
    quiz: [
      {
        id: 'q-git6-1',
        question: 'Which part of a SemVer version (MAJOR.MINOR.PATCH) should increase when fixing a security bug without changing the API?',
        options: ['PATCH (e.g. 1.4.2 -> 1.4.3)', 'MAJOR (1.4.2 -> 2.0.0)', 'MINOR (1.4.2 -> 1.5.0)', 'None — overwrite the old tag'],
        explanation: 'Backward-compatible bug and security fixes always increment the PATCH digit.',
      },
      {
        id: 'q-git6-2',
        question: 'Which part of SemVer increases when adding a new backward-compatible feature?',
        options: ['MINOR (e.g. 1.2.0 -> 1.3.0)', 'MAJOR (1.2.0 -> 2.0.0)', 'PATCH (1.2.0 -> 1.2.1)', 'None — the version stays unchanged'],
        explanation: 'Backward-compatible feature additions increment MINOR and reset PATCH to 0.',
      },
      {
        id: 'q-git6-3',
        question: 'What are Git Hooks (e.g. Husky + lint-staged) used for?',
        options: [
          'Automatically running linters or fast tests before each commit (pre-commit) to prevent broken code from entering history',
          'Changing the terminal theme to green',
          'Copying the repository to a USB drive',
          'Creating a PostgreSQL database automatically',
        ],
        explanation: 'Pre-commit hooks act as fast local quality gates before commits are recorded.',
      },
    ],
  }),

  'ts-1': buildLocalizedLessonDetail({
    topic: 'TypeScript Primitives, Type Inference & interface vs type',
    focus: 'Write statically typed TypeScript code using inference, interfaces, and union type aliases to eliminate runtime bugs at compile time.',
    objectives: [
      'Explain Type Erasure: TypeScript types are checked at build time and stripped into clean JS',
      'Leverage Type Inference cleanly without redundant noisy annotations',
      'Choose between interface (object contracts) and type (unions, tuples, composed types)',
    ],
    theorySections: [
      {
        heading: 'Type Erasure & Inference',
        body: 'During production builds, TypeScript verifies every type contract and then erases all type annotations, emitting standard fast JavaScript. Let TypeScript infer obvious local variables (const age = 25 -> number) and annotate function boundaries explicitly.',
      },
      {
        heading: 'interface vs type',
        body: 'Both interface and type model object shapes cleanly. Use interface for extendable object contracts and type whenever modeling unions (type Status = "idle" | "loading" | "error"), tuples, or intersections.',
      },
    ],
    codeExampleTitle: 'Typed user interface and status union',
    codeExampleExplanation: 'Models a clean User interface alongside a literal Status union type.',
    steps: [
      ['Define your interface or type', 'Model the required object fields with explicit primitive types.'],
      ['Write a typed variable or function', 'Ensure every value matches its declared TypeScript type.'],
      ['Run TypeScript checks', 'Click Check code to verify zero compiler diagnostics and passing runtime tests.'],
    ],
    hints: [
      'Annotate object contracts with interface Name { field: type; }.',
      'Use type Status = "idle" | "loading" | "error" for literal unions.',
    ],
    mistake: [
      'Falling back to : any whenever a type error appears',
      'any turns off the TypeScript compiler completely and reintroduces runtime crashes.',
      'Define a proper interface, union, or unknown with type narrowing instead.',
    ],
    independent: [
      'Add an optional readonly property to your interface',
      'Add readonly id: number and bio?: string to your user interface.',
      'The compiler blocks mutating id while allowing bio to be omitted.',
      'Suffix optional property names with ?.',
    ],
    practical: {
      title: 'Domain Model Typing',
      brief: 'Model a Product interface and OrderStatus union type in strict TypeScript.',
      steps: [
        'Define interface Product with primitive fields.',
        'Define type OrderStatus as a string literal union.',
        'Create a strictly typed sample object.',
      ],
      deliverable: 'A clean TypeScript domain types module with 0 compiler errors.',
    },
    quiz: [
      {
        id: 'q-ts1-1',
        question: 'What happens to TypeScript type annotations during a production build (npm run build)?',
        options: [
          'Types are erased (Type Erasure) and the code is compiled into clean JavaScript understood by browsers',
          'Browsers execute raw TypeScript interfaces directly in RAM',
          'Types are converted into CSS variables',
          'TypeScript bundles a 50MB virtual machine into every page',
        ],
        explanation: 'TypeScript enforces safety at compile time and strips type syntax completely from runtime JS output.',
      },
      {
        id: 'q-ts1-2',
        question: 'What is Type Inference in TypeScript?',
        options: [
          'The compiler’s ability to deduce a variable’s type automatically (e.g. let age = 25 is inferred as number) without manual annotation',
          'Converting every variable to any automatically',
          'Skipping type checks on function arguments',
          'Renaming variables randomly',
        ],
        explanation: 'Type inference gives you full type safety with minimal boilerplate.',
      },
      {
        id: 'q-ts1-3',
        question: 'When does the type keyword have a clear advantage over interface in TypeScript?',
        options: [
          'When defining union types (e.g. type Status = "idle" | "loading" | "error"), tuples, or mapped/composed types',
          'When declaring CSS classes',
          'Interface cannot hold string properties',
          'type runs faster at runtime than interface',
        ],
        explanation: 'Only type aliases can express unions, primitives, and tuples directly.',
      },
    ],
  }),

  'ts-3': buildLocalizedLessonDetail({
    topic: 'Type Narrowing, Type Guards & Discriminated Unions',
    focus: 'Narrow union types safely with typeof, instanceof, custom type guards, and exhaustive Discriminated Unions.',
    objectives: [
      'Model multi-state payloads cleanly using Discriminated Unions with a shared literal tag',
      'Narrow unions using typeof, in, and instanceof checks',
      'Guarantee all union branches are handled via never exhaustiveness checking',
    ],
    theorySections: [
      {
        heading: 'Discriminated Unions',
        body: 'Attach a common literal tag property—such as status: "loading" | "success" | "error"—to every variant in a union. Switching on state.status lets TypeScript narrow the exact properties available in each branch automatically.',
      },
      {
        heading: 'Exhaustiveness Checking with never',
        body: 'Assigning the unhandled value in a switch default branch to const _exhaustive: never = state triggers an immediate compile-time error if a new status is added later without updating the switch.',
      },
    ],
    codeExampleTitle: 'Exhaustive API response handler',
    codeExampleExplanation: 'Narrows a discriminated union cleanly across loading, success, and error states.',
    steps: [
      ['Define the discriminated union', 'Use a shared literal tag property across variants.'],
      ['Narrow with typeof or switch', 'Access variant-specific properties safely inside each branch.'],
      ['Verify type & runtime tests', 'Run Check code to validate your narrowed logic.'],
    ],
    hints: [
      'Check typeof val === "string" before calling string methods like .toUpperCase().',
      'A discriminator is a shared literal field like status or kind.',
      'Assign default branch values to never to catch missing cases at compile time.',
    ],
    mistake: [
      'Forcing access with unsafe type assertions (val as string) instead of narrowing',
      'Type assertions lie to the compiler and crash at runtime if the value is a number.',
      'Always narrow with typeof, instanceof, in, or discriminated switch checks.',
    ],
    independent: [
      'Write a custom type predicate function',
      'Create function isError(res: ApiResult): res is ErrorResult { return res.status === "error"; }.',
      'TypeScript automatically narrows res inside if (isError(res)) blocks.',
      'Return type predicates use the param is Type syntax.',
    ],
    practical: {
      title: 'Type-Safe Async State Machine',
      brief: 'Model and render a 3-state async request union with exhaustive never checks.',
      steps: [
        'Define loading, success, and error union variants.',
        'Switch on the discriminator field.',
        'Add an exhaustive default never check.',
      ],
      deliverable: 'A compile-time safe TypeScript state handler.',
    },
    quiz: [
      {
        id: 'q-ts3-1',
        question: 'What is a "discriminator" in the Discriminated Union pattern?',
        options: [
          'A shared literal-typed property (e.g. status: "loading" | "success" | "error") allowing TypeScript to identify the exact object variant',
          'A CSS selector targeting odd table rows',
          'A function that deletes object properties',
          'An operator that converts strings to numbers',
        ],
        explanation: 'Shared literal tags allow the compiler to narrow complex object unions reliably.',
      },
      {
        id: 'q-ts3-2',
        question: 'How do you safely narrow `val: string | number` in TypeScript before calling `.toUpperCase()`?',
        options: [
          'Check its runtime type first: if (typeof val === "string") { val.toUpperCase(); }',
          'Call val.toUpperCase() directly without checking',
          'Wrap the line in CSS comments',
          'Cast the number to boolean',
        ],
        explanation: 'typeof narrowing proves to TypeScript that val is definitely a string inside the branch.',
      },
      {
        id: 'q-ts3-3',
        question: 'What is the benefit of assigning the default switch branch to `never` (Exhaustiveness Checking)?',
        options: [
          'It guarantees at compile time that every union variant is handled — adding a new status triggers a compiler error until handled',
          'It prevents the switch statement from ever executing',
          'It disables strict mode in tsconfig.json',
          'It turns runtime exceptions into warnings',
        ],
        explanation: 'Exhaustiveness checking catches unhandled variants immediately whenever domain models evolve.',
      },
    ],
  }),

  'ts-4': buildLocalizedLessonDetail({
    topic: 'Advanced TypeScript Functions: unknown vs any, void, never & Tuples',
    focus: 'Replace unsafe any with unknown, type callback signatures cleanly with void, and model fixed-length Tuples.',
    objectives: [
      'Choose unknown over any for untrusted inputs so narrowing is enforced',
      'Use : void for functions without a meaningful return value',
      'Model fixed-length position-typed arrays using Tuples (e.g. [number, number])',
    ],
    theorySections: [
      {
        heading: 'Why unknown Beats any',
        body: 'Both unknown and any accept any value, but unknown stays type-safe: TypeScript forbids calling methods or reading properties on an unknown value until you prove its type via narrowing.',
      },
      {
        heading: 'void, never & Tuples',
        body: 'Use : void for side-effect functions like loggers, : never for functions that always throw, and Tuples like type Coordinates = [number, number] when array length and element positions carry fixed types.',
      },
    ],
    codeExampleTitle: 'Safe unknown narrowing and Tuple return types',
    codeExampleExplanation: 'Safely parses unknown inputs and returns a fixed-length Tuple.',
    steps: [
      ['Use unknown for untrusted parameters', 'Narrow the value before operating on it.'],
      ['Type return values and Tuples', 'Declare explicit function signatures.'],
      ['Verify tests', 'Run Check code to validate types and runtime behavior.'],
    ],
    hints: [
      'Prefer unknown over any whenever receiving external data.',
      'Tuples specify exact positional types, e.g. [string, number].',
      'Use : void when a function performs an action without returning a value.',
    ],
    mistake: [
      'Typing catch (err: any) or API responses as any',
      'Bypasses compiler checks and hides null/property bugs until production.',
      'Keep catch (err: unknown) and narrow with err instanceof Error.',
    ],
    independent: [
      'Write a safe formatError(err: unknown): string helper',
      'Return err.message when err instanceof Error, otherwise String(err).',
      'Handles thrown Errors, strings, and objects safely without any.',
      'Use instanceof Error to narrow unknown cleanly.',
    ],
    practical: {
      title: 'Type-Safe Error & Tuple Utilities',
      brief: 'Implement unknown-safe parsing helpers and typed Tuple coordinates.',
      steps: [
        'Accept unknown input and narrow with typeof/instanceof.',
        'Declare a fixed-length Tuple type.',
        'Annotate a side-effect logger with : void.',
      ],
      deliverable: 'Strict TypeScript utility functions free of any.',
    },
    quiz: [
      {
        id: 'q-ts4-1',
        question: 'How does `unknown` differ from `any` in TypeScript?',
        options: [
          'Both accept any value, but `unknown` forbids accessing properties or calling methods until you narrow the type first',
          '`unknown` only accepts numbers',
          '`any` is stricter than `unknown`',
          'There is no difference between them',
        ],
        explanation: 'unknown is the type-safe counterpart to any.',
      },
      {
        id: 'q-ts4-2',
        question: 'What does the return type `: void` signify on a TypeScript function?',
        options: [
          'The function does not return a meaningful value (e.g. a logger or state updater)',
          'The function deletes all global variables',
          'The function can never be called',
          'The function always returns 0',
        ],
        explanation: 'void signals to callers that no return value should be expected or relied upon.',
      },
      {
        id: 'q-ts4-3',
        question: 'What is a Tuple in TypeScript, such as `type Point = [number, number]`?',
        options: [
          'An array with a fixed length and specific known types at each index position',
          'An infinite linked list',
          'A database primary key',
          'A string that cannot contain spaces',
        ],
        explanation: 'Tuples enforce exact positional types (just like React’s [state, setState] pair from useState).',
      },
    ],
  }),

  'ts-2': buildLocalizedLessonDetail({
    topic: 'Generics (<T>) & Built-In Utility Types (Partial, Pick, Omit, Record)',
    focus: 'Write reusable, strongly typed generic helpers (<T>) and derive DTO types effortlessly with Partial, Pick, Omit, and Readonly.',
    objectives: [
      'Parameterize reusable functions and interfaces with Generics (<T>)',
      'Make update payloads optional using Partial<T>',
      'Select or exclude object fields cleanly via Pick<T, K> and Omit<T, K>',
    ],
    theorySections: [
      {
        heading: 'Reusable Type Safety with Generics (<T>)',
        body: 'Generics act like variables for types: interface ApiResponse<T> { data: T; ok: boolean } lets one contract serve users, orders, or courses while preserving full autocomplete and compile-time safety.',
      },
      {
        heading: 'Built-In Utility Types',
        body: 'Avoid duplicating interfaces manually: Partial<User> makes every field optional for PATCH updates, Pick<User, "id" | "email"> extracts a safe subset, and Omit<User, "password"> strips sensitive fields cleanly.',
      },
    ],
    codeExampleTitle: 'Generic ApiResponse<T> and Utility DTOs',
    codeExampleExplanation: 'Combines generic interfaces with Partial and Omit for clean API contracts.',
    steps: [
      ['Define a generic wrapper', 'Use <T> to preserve the caller’s exact type.'],
      ['Apply Utility Types', 'Derive a subset or optional update type with Partial, Pick, or Omit.'],
      ['Verify tests', 'Click Check code to confirm all checks pass.'],
    ],
    hints: [
      'Partial<User> turns all properties of User into optional fields.',
      'Omit<User, "password"> creates a public user shape without the password field.',
      'Generics like <T> preserve exact types where any would erase them.',
    ],
    ruleDescriptions: {
      'r-ts2-3': 'HTML markup includes the reusability highlight (`Wielokrotne użycie`)',
    },
    mistake: [
      'Copy-pasting User into UserUpdate and PublicUser interfaces manually',
      'Manual copies drift out of sync whenever a column is added or renamed.',
      'Derive them directly via Partial<User> and Omit<User, "passwordHash">.',
    ],
    independent: [
      'Build a generic wrapInArray<T>(val: T): T[] helper',
      'Preserve the exact element type whether called with strings, numbers, or objects.',
      'wrapInArray(42) infers number[] and wrapInArray("ok") infers string[].',
      'Declare function wrapInArray<T>(val: T): T[] { return [val]; }.',
    ],
    practical: {
      title: 'Generic Repository Contracts',
      brief: 'Model reusable API responses and derived DTOs using Generics and Utility Types.',
      steps: [
        'Create interface ApiResponse<T>.',
        'Derive UpdateDto via Partial<T>.',
        'Derive PublicUser via Omit<User, "password">.',
      ],
      deliverable: 'Zero-duplication TypeScript generic contracts.',
    },
    quiz: [
      {
        id: 'q-ts2-1',
        question: 'What does the utility type Partial<User> do?',
        options: [
          'Deletes half of the properties randomly',
          'Makes every property of User optional (adds ? to each field)',
          'Makes every property read-only',
          'Converts User into a string',
        ],
        explanation: 'Partial<T> is ideal for PATCH update payloads where callers supply only changed fields.',
      },
      {
        id: 'q-ts2-2',
        question: 'What is the purpose of Generics (`<T>`) in TypeScript functions and interfaces?',
        options: [
          'Writing universal, reusable code (like ApiResponse<T>) that preserves the exact passed type T instead of losing safety with any',
          'Forcing every variable to be a string',
          'Skipping compilation during builds',
          'Generating random numbers',
        ],
        explanation: 'Generics preserve full type fidelity across reusable containers and algorithms.',
      },
      {
        id: 'q-ts2-3',
        question: 'What do `Pick<User, "id" | "email">` and `Omit<User, "password">` produce?',
        options: [
          'A new object type containing only the chosen keys (Pick) or all keys except the excluded ones (Omit)',
          'Runtime JavaScript functions that mutate the object',
          'SQL queries for PostgreSQL',
          'Empty arrays',
        ],
        explanation: 'Pick and Omit derive focused object contracts directly from a single source-of-truth type.',
      },
    ],
  }),

  'ts-5': buildLocalizedLessonDetail({
    topic: 'Typing DOM Elements, Events & Async Promise<T> Calls',
    focus: 'Type browser DOM elements (HTMLInputElement), React events (React.ChangeEvent), and async Promise<T> API responses safely.',
    objectives: [
      'Know that every async function returns Promise<T>',
      'Type React input handlers accurately with React.ChangeEvent<HTMLInputElement>',
      'Understand why compile-time assertions (as User) do not validate untrusted runtime API JSON',
    ],
    theorySections: [
      {
        heading: 'DOM & React Event Typing',
        body: 'Narrow DOM lookups with `instanceof HTMLInputElement` so `.value` is type-safe. In React, annotate input handlers with `React.ChangeEvent<HTMLInputElement>` and form submissions with `React.FormEvent<HTMLFormElement>`.',
      },
      {
        heading: 'Promise<T> & Compile-Time Types vs Runtime Validation (unknown + Type Guard / Zod)',
        body: 'Every async function returns `Promise<T>`. Crucially, TypeScript types exist ONLY at compile time (Type Erasure): writing `const data = (await res.json()) as CourseDto` performs ZERO runtime checks — if the backend returns `200 OK` with `{ id: 1, title: "TS" }` missing `lessonsCount`, `data.lessonsCount.toFixed(0)` crashes at runtime with `TypeError`. Always read external JSON as `const raw: unknown = await res.json()` and validate its shape at runtime via a type guard (`isCourseDto(raw)`) or Zod (`CourseSchema.parse(raw)`) before returning `CourseDto`.',
      },
    ],
    codeExampleTitle: 'Typed async fetcher and DOM input handler',
    codeExampleExplanation: 'Annotates Promise<T> return values and safely checks DOM element types.',
    steps: [
      ['Type async functions with Promise<T>', 'Annotate the resolved payload shape clearly.'],
      ['Guard DOM element types', 'Use HTMLInputElement or instanceof checks.'],
      ['Verify tests', 'Run Check code to validate your typed async/DOM logic.'],
    ],
    hints: [
      'Every async function returns Promise<T>.',
      'Use React.ChangeEvent<HTMLInputElement> for typed React input onChange handlers.',
      'Use Zod or runtime checks when validating external API JSON—never trust `as User` blindly.',
    ],
    mistake: [
      'Relying on `await res.json() as User` as if it checked API responses at runtime',
      'Type assertions are erased at compile time; malformed backend data will still crash your UI.',
      'Validate external JSON at the boundary with Zod or explicit runtime type guards.',
    ],
    independent: [
      'Type a form submit handler in React + TypeScript',
      'Annotate handleSubmit(e: React.FormEvent<HTMLFormElement>) and call e.preventDefault().',
      'Full autocomplete and compile-time safety on form submission events.',
      'Use React.FormEvent<HTMLFormElement> for onSubmit callbacks.',
    ],
    practical: {
      title: 'Type-Safe Async API & Form Handler',
      brief: 'Write a Promise<T> API loader paired with typed DOM/React event handlers.',
      steps: [
        'Declare async function returning Promise<T>.',
        'Annotate input/form event types properly.',
        'Add a runtime shape check before consuming API JSON.',
      ],
      deliverable: 'A strictly typed async + DOM integration snippet.',
    },
    quiz: [
      {
        id: 'q-ts5-1',
        question: 'What return type does every `async` function have in TypeScript?',
        options: [
          'Always a generic `Promise<T>`, where `T` is the type of the returned value',
          'Always `void`',
          'Always `string`',
          'Always `any[]`',
        ],
        explanation: 'Async functions wrap their return value in a Promise automatically.',
      },
      {
        id: 'q-ts5-2',
        question: 'Which TypeScript type is best for a React `<input>` onChange event handler?',
        options: ['React.ChangeEvent<HTMLInputElement>', 'MouseEvent', 'KeyboardEvent<HTMLDivElement>', 'any'],
        explanation: 'React.ChangeEvent<HTMLInputElement> gives exact typing for e.target.value.',
      },
      {
        id: 'q-ts5-3',
        question: 'Why does `await res.json() as User` NOT protect your app from malformed API data at runtime?',
        options: [
          'Because `as User` is a compile-time assertion erased in JS — verifying runtime payloads requires a runtime check like Zod',
          'Because JSON cannot contain objects',
          'Because `as` only works on numbers',
          'Because fetch strips all properties from User',
        ],
        explanation: 'Compile-time assertions perform zero runtime validation.',
      },
    ],
  }),

  'ts-6': buildLocalizedLessonDetail({
    topic: 'tsconfig.json Strict Mode, as const & keyof typeof',
    focus: 'Harden TypeScript projects with "strict": true, freeze literal objects with as const, and derive union keys with keyof typeof.',
    objectives: [
      'Enable full compiler safety via "strict": true in tsconfig.json',
      'Preserve exact literal types and deep immutability using as const',
      'Derive union types dynamically from runtime objects via keyof typeof',
    ],
    theorySections: [
      {
        heading: 'Strict Compiler Hygiene ("strict": true)',
        body: 'Enabling "strict": true in tsconfig.json activates essential protections including strictNullChecks and noImplicitAny, catching the vast majority of null-reference bugs before code runs.',
      },
      {
        heading: 'as const & keyof typeof',
        body: 'Appending `as const` marks every property deeply readonly and narrows values to exact literals. Pairing it with `type Key = keyof typeof CONFIG` keeps TypeScript unions automatically synced with runtime config objects.',
      },
    ],
    codeExampleTitle: 'Strict config object with as const and keyof typeof',
    codeExampleExplanation: 'Derives compile-time route keys directly from a frozen runtime configuration.',
    steps: [
      ['Inspect config object', 'Apply `as const` to freeze literal types.'],
      ['Derive keys with keyof typeof', 'Extract the exact union of keys without duplicating strings.'],
      ['Verify tests', 'Run Check code to validate your configuration.'],
    ],
    hints: [
      'as const narrows string/number properties into exact readonly literals.',
      '"strict": true enables strictNullChecks and noImplicitAny.',
      'keyof typeof obj creates a union of all keys on obj.',
    ],
    mistake: [
      'Leaving "strict": false in tsconfig.json',
      'Allows implicit any and unchecked null/undefined access, defeating TypeScript’s primary value.',
      'Always turn on "strict": true from the start of every project.',
    ],
    independent: [
      'Use the satisfies operator to validate a config shape while keeping literals',
      'Write `const palette = { primary: "#4f46e5" } satisfies Record<string, string>`.',
      'Validates structure without widening literal property types.',
      'satisfies checks conformance without erasing specificity.',
    ],
    practical: {
      title: 'Strict TypeScript Configuration Blueprint',
      brief: 'Combine strict tsconfig settings with as const and keyof typeof derived unions.',
      steps: [
        'Configure "strict": true.',
        'Freeze a runtime lookup object with as const.',
        'Derive its key union using keyof typeof.',
      ],
      deliverable: 'A production-grade strict TypeScript pattern.',
    },
    quiz: [
      {
        id: 'q-ts6-1',
        question: 'What does adding `as const` to an object or array literal do in TypeScript?',
        options: [
          'Makes all properties deeply readonly and narrows their types to exact literal values',
          'Converts the object into a mutable class',
          'Deletes all optional properties',
          'Disables type checking on the object',
        ],
        explanation: 'const assertions freeze types deeply and preserve literal specificity.',
      },
      {
        id: 'q-ts6-2',
        question: 'What does `"strict": true` in `tsconfig.json` enable?',
        options: [
          'The full suite of strict type-safety checks (including strictNullChecks and noImplicitAny) that eliminate common JS bugs',
          'Strict alphabetical sorting of imports',
          'Automatic minification of CSS',
          'Blocking all third-party npm packages',
        ],
        explanation: 'strict mode is the cornerstone of reliable TypeScript engineering.',
      },
      {
        id: 'q-ts6-3',
        question: 'What does `keyof typeof config` produce in TypeScript?',
        options: [
          'A union type of all exact property keys of the JavaScript object `config`',
          'An array of runtime values',
          'The byte size of the object in RAM',
          'A JSON string',
        ],
        explanation: 'typeof extracts the object’s type and keyof extracts the union of its keys.',
      },
    ],
  }),

  'react-4': buildLocalizedLessonDetail({
    topic: 'Conditional Rendering, Lists with key & Composition (children)',
    focus: 'Render dynamic lists with stable ID keys, avoid conditional rendering pitfalls, and build reusable wrapper components with children.',
    objectives: [
      'Assign stable unique IDs (never Math.random()) to React list keys',
      'Know when array index keys break state during filtering or reordering',
      'Compose reusable layout wrappers cleanly via the children prop',
    ],
    theorySections: [
      {
        heading: 'Stable Keys & Reconciliation',
        body: 'React uses the key prop to match list items across renders. Using key={Math.random()} forces React to destroy and recreate every DOM node on each render, wrecking performance and losing input focus. Always use a stable unique ID.',
      },
      {
        heading: 'Composition with children',
        body: 'Accepting { children } lets wrapper components like <Card> or <Modal> render any nested JSX flexibly without rigid prop explosions.',
      },
    ],
    codeExampleTitle: 'Reusable Card wrapper and keyed list rendering',
    codeExampleExplanation: 'Renders items with stable ID keys and wraps content using children composition.',
    steps: [
      ['Render list items with stable key', 'Map over data using item.id as the key prop.'],
      ['Use children composition', 'Wrap nested JSX inside a reusable container component.'],
      ['Verify tests', 'Click Check code to verify rendering and rules.'],
    ],
    hints: [
      'Never use Math.random() as a React list key.',
      'Prefer unique item IDs over array indices whenever lists can change order.',
      'Accept the children prop to build flexible wrapper components.',
    ],
    ruleDescriptions: {
      'r-r4-3': 'HTML markup includes the children composition label (`Dodać prop children`)',
    },
    mistake: [
      'Writing {items.length && <List />} when items is empty',
      'In React JSX, the number 0 renders visibly as "0" on screen.',
      'Use an explicit boolean: {items.length > 0 && <List />}.',
    ],
    independent: [
      'Add an empty-state fallback branch',
      'Render a friendly message when items.length === 0 using a ternary operator.',
      'Users see a helpful empty state instead of a blank screen.',
      'Write items.length === 0 ? <p>No items yet</p> : <ul>...</ul>.',
    ],
    practical: {
      title: 'Composable Card & Task List',
      brief: 'Build a keyed list inside a reusable children wrapper with conditional empty state.',
      steps: [
        'Create a Card component rendering props.children.',
        'Map items with stable item.id keys.',
        'Handle empty arrays with conditional rendering.',
      ],
      deliverable: 'A clean composable React component structure.',
    },
    quiz: [
      {
        id: 'q-react4-1',
        question: 'Why must you NEVER use `key={Math.random()}` when rendering a list in React?',
        options: [
          'Every render generates brand-new keys, forcing React to unmount and remount every DOM node, destroying performance and input focus',
          'Math.random() is not supported inside JSX',
          'React only accepts string keys longer than 20 characters',
          'It reverses the list order automatically',
        ],
        explanation: 'Unstable keys break React’s reconciliation algorithm on every single re-render.',
      },
      {
        id: 'q-react4-2',
        question: 'When is `key={index}` acceptable in React lists, and when does it cause bugs?',
        options: [
          'Only for static lists whose order never changes; when filtering, sorting, or deleting items, always use a unique ID',
          'Index keys are always recommended for editable forms',
          'Index keys throw a fatal TypeScript error',
          'Index keys only work in Next.js',
        ],
        explanation: 'Reordering or removing items shifts indices and mismatches component state.',
      },
      {
        id: 'q-react4-3',
        question: 'What is React’s special `children` prop used for?',
        options: [
          'Passing arbitrary nested JSX between a component’s opening and closing tags (composition pattern, e.g. <Modal>...</Modal>)',
          'Counting how many DOM elements exist on the page',
          'Fetching child records from SQL automatically',
          'Styling font sizes recursively',
        ],
        explanation: 'children powers clean component composition across React layouts and dialogs.',
      },
    ],
  }),

  'react-5': buildLocalizedLessonDetail({
    topic: 'Controlled Forms, Live Validation & useRef',
    focus: 'Manage React forms with Controlled Components (value + onChange), validate inputs cleanly, and access DOM nodes with useRef.',
    objectives: [
      'Build Controlled Inputs where React state is the single source of truth',
      'Understand that mutating myRef.current persists across renders without triggering a re-render',
      'Use useRef with the ref attribute to focus inputs or measure DOM elements imperatively',
    ],
    theorySections: [
      {
        heading: 'Controlled Form Components',
        body: 'In a Controlled Component, every input binds value={formState} and updates state inside onChange. This unlocks instant live validation, formatting, and conditional submit enabling.',
      },
      {
        heading: 'Imperative Escape Hatch: useRef',
        body: 'useRef returns a mutable { current } container that survives re-renders without triggering a UI repaint when updated. Attach it via ref={inputRef} to call DOM methods like inputRef.current?.focus().',
      },
    ],
    codeExampleTitle: 'Controlled email form with focus ref',
    codeExampleExplanation: 'Binds controlled state with live validation and focuses the input via useRef.',
    steps: [
      ['Create controlled state', 'Bind input value and onChange to useState.'],
      ['Add validation & ref', 'Display validation feedback and wire useRef for DOM focus.'],
      ['Verify tests', 'Run Check code to validate form behavior.'],
    ],
    hints: [
      'Controlled inputs always pair value={state} with onChange={(e) => setState(e.target.value)}.',
      'Updating ref.current does NOT trigger a React re-render.',
      'Call inputRef.current?.focus() to focus a DOM input imperatively.',
    ],
    mistake: [
      'Passing value={text} without an onChange handler',
      'React renders a read-only frozen input and warns in the console.',
      'Always pair value with onChange (or use defaultValue for uncontrolled inputs).',
    ],
    independent: [
      'Reset the form and refocus the first input after submit',
      'Clear state to "" and call inputRef.current?.focus() inside handleSubmit.',
      'Users can immediately type the next entry without clicking.',
      'Call e.preventDefault() at the top of handleSubmit.',
    ],
    practical: {
      title: 'Validated Controlled Contact Form',
      brief: 'Build a controlled React form with live validation errors and imperative focus management.',
      steps: [
        'Manage field values via useState.',
        'Display live validation errors cleanly.',
        'Focus the invalid field via useRef on submit.',
      ],
      deliverable: 'A responsive, accessible controlled React form.',
    },
    quiz: [
      {
        id: 'q-react5-1',
        question: 'What happens in a React component when you mutate `myRef.current = 123` created by `useRef`?',
        options: [
          'The value updates immediately in memory and persists across renders, WITHOUT triggering a component re-render',
          'React immediately re-renders the entire application tree',
          'React throws an immutability error',
          'The value resets to null after 1 second',
        ],
        explanation: 'useRef stores mutable data across renders silently without scheduling re-renders.',
      },
      {
        id: 'q-react5-2',
        question: 'What is a Controlled Component in React forms?',
        options: [
          'A form field whose value is driven by React state (value={text}) and updated on every edit via onChange',
          'A form locked by an administrator password',
          'An input styled exclusively with inline styles',
          'A form that skips validation',
        ],
        explanation: 'React state acts as the single source of truth for controlled form inputs.',
      },
      {
        id: 'q-react5-3',
        question: 'What is the most common reason to pass a useRef object to an element’s `ref` attribute?',
        options: [
          'Calling imperative DOM APIs such as focusing an input (.focus()) or scrolling an element into view',
          'Replacing useState for all visible text',
          'Fetching JSON from a database',
          'Compiling JSX faster',
        ],
        explanation: 'DOM refs provide clean access to imperative browser element methods.',
      },
    ],
  }),

  'react-2': buildLocalizedLessonDetail({
    topic: 'Side Effects with useEffect, Dependency Arrays & Cleanup',
    focus: 'Synchronize React components safely with timers, subscriptions, and network calls using useEffect, accurate dependency arrays, and cleanup functions.',
    objectives: [
      'Avoid infinite render loops by always specifying an accurate dependency array',
      'Return cleanup functions from useEffect to clear timers, listeners, and AbortControllers',
      'Know when useEffect(..., []) runs once on mount vs on dependency updates',
    ],
    theorySections: [
      {
        heading: 'How the Dependency Array Controls Effects',
        body: 'An empty array [] runs the effect once after initial mount. Listing [query] re-runs the effect whenever query changes. Omitting the array runs after EVERY render—calling setState inside an effect with no array triggers an immediate Infinite Render Loop.',
      },
      {
        heading: 'Preventing Memory Leaks with Cleanup Functions',
        body: 'Return a cleanup function () => { clearInterval(id); } from useEffect so React tears down timers, event listeners, or in-flight fetches before re-running the effect or unmounting the component.',
      },
    ],
    codeExampleTitle: 'Safe timer and data fetch with useEffect cleanup',
    codeExampleExplanation: 'Starts a subscription on mount and cleans it up cleanly on unmount.',
    steps: [
      ['Write the useEffect hook', 'Provide the correct dependency array.'],
      ['Return a cleanup function', 'Clear timers or cancel in-flight work cleanly.'],
      ['Verify tests', 'Click Check code to confirm effect lifecycle rules pass.'],
    ],
    hints: [
      'Always include a dependency array when calling setState inside useEffect.',
      'Return a cleanup function () => ... to prevent memory leaks on unmount.',
    ],
    mistake: [
      'Forgetting to clear setInterval or window.addEventListener inside useEffect',
      'Every remount leaks another live timer or listener, slowing the app and firing duplicate updates.',
      'Always return a cleanup callback that removes listeners or clears intervals.',
    ],
    independent: [
      'Cancel stale fetch calls with AbortController',
      'Pass controller.signal to fetch and call controller.abort() inside the useEffect cleanup.',
      'Rapid search changes never suffer race-condition overwrites.',
      'Create const controller = new AbortController() inside the effect body.',
    ],
    practical: {
      title: 'Leak-Free Live Clock & Fetch Effect',
      brief: 'Implement a React component using useEffect with proper dependencies and cleanup teardown.',
      steps: [
        'Initialize a timer or fetch inside useEffect.',
        'Pass the exact dependency array.',
        'Return a cleanup function clearing resources.',
      ],
      deliverable: 'A leak-free React side-effect implementation.',
    },
    quiz: [
      {
        id: 'q-react2-1',
        question: 'What happens if you call setState inside useEffect without providing a dependency array?',
        options: [
          'The component enters an Infinite Render Loop and freezes the browser',
          'The effect runs only once and stops',
          'React skips the state update silently',
          'The component unmounts itself',
        ],
        explanation: 'Render -> effect runs -> setState triggers render -> effect runs again indefinitely.',
      },
      {
        id: 'q-react2-2',
        question: 'Why do we return a cleanup function from inside useEffect?',
        options: [
          'To clean up resources before the next effect run or on unmount (e.g. clearInterval, removeEventListener, AbortController)',
          'To delete component CSS files',
          'To return JSX markup to the DOM',
          'To clear browser cookies',
        ],
        explanation: 'Cleanup functions prevent memory leaks and stale async race conditions.',
      },
      {
        id: 'q-react2-3',
        question: 'When does `useEffect(() => { ... }, [])` with an empty dependency array run?',
        options: [
          'Once after the component mounts on screen for the first time',
          'On every mouse movement',
          'Never',
          'Only right before the browser closes',
        ],
        explanation: 'An empty dependency array binds the effect to initial mount (and its cleanup to unmount).',
      },
    ],
  }),

  'react-6': buildLocalizedLessonDetail({
    topic: 'Custom Hooks: useLocalStorage, useDebounce & useFetch',
    focus: 'Extract reusable stateful logic into clean Custom Hooks following React’s Rules of Hooks.',
    objectives: [
      'Name every Custom Hook starting with the mandatory `use` prefix',
      'Understand that each component calling a Custom Hook gets its own isolated state instance',
      'Reduce redundant API traffic in live search inputs with useDebounce',
    ],
    theorySections: [
      {
        heading: 'Extracting Reusable Stateful Logic',
        body: 'Whenever two components duplicate stateful logic (such as debouncing search input or syncing localStorage), extract it into a function starting with `use`. Each caller receives completely independent state—Custom Hooks share logic, not state.',
      },
      {
        heading: 'Why useDebounce Protects Your Backend',
        body: 'Typing a 10-letter query without debouncing fires 10 API calls. useDebounce waits ~300ms after the user stops typing before emitting the settled value, slashing network traffic dramatically.',
      },
    ],
    codeExampleTitle: 'Reusable useDebounce Custom Hook',
    codeExampleExplanation: 'Delays rapidly changing values using useState and useEffect with clearTimeout cleanup.',
    steps: [
      ['Name the hook with `use`', 'Define a clean Custom Hook function starting with use.'],
      ['Manage state and cleanup', 'Clear pending timers inside useEffect cleanup.'],
      ['Verify checks', 'Run Check code to validate your Custom Hook implementation.'],
    ],
    hints: [
      'Every Custom Hook name must start with `use` (e.g. useDebounce).',
      'Each component invoking the hook gets its own isolated state.',
      'Return clearTimeout(timer) in useEffect cleanup so stale timers are canceled.',
    ],
    ruleDescriptions: {
      'r-r6-3': 'HTML markup includes the debounce impact metric (`Zredukowano zapytania API o 85%`)',
    },
    mistake: [
      'Calling a Custom Hook inside an if condition or loop',
      'Violates React’s Rules of Hooks and corrupts internal hook ordering across renders.',
      'Always call hooks unconditionally at the top level of your React function.',
    ],
    independent: [
      'Create a useToggle(initial = false) hook',
      'Return [value, toggle] using useState and useCallback.',
      'Simplifies modals, drawers, and accordions across your app.',
      'Return a typed tuple [boolean, () => void] as const.',
    ],
    practical: {
      title: 'Live Search with useDebounce',
      brief: 'Extract debouncing logic into a reusable Custom Hook for instant search inputs.',
      steps: [
        'Write useDebounce(value, delay).',
        'Cancel previous timeouts in useEffect cleanup.',
        'Connect the debounced value to a search component.',
      ],
      deliverable: 'A clean, reusable React Custom Hook.',
    },
    quiz: [
      {
        id: 'q-react6-1',
        question: 'Do two different components calling the same Custom Hook (e.g. `useCounter()`) share the same state?',
        options: [
          'No — Custom Hooks share stateful logic, and every call creates its own independent, isolated state instance',
          'Yes — updating one automatically mutates every other component',
          'Only if both components are in the same file',
          'Custom Hooks cannot use useState',
        ],
        explanation: 'To share state globally across components, pair hooks with Context API or a store.',
      },
      {
        id: 'q-react6-2',
        question: 'What naming convention is mandatory for every Custom Hook in React?',
        options: [
          'The function name must start with the prefix `use` (e.g. useDebounce, useFetch)',
          'The name must end with `Hook` in uppercase',
          'The name must begin with an underscore `_`',
          'There is no naming convention',
        ],
        explanation: 'React’s linter relies on the `use` prefix to enforce the Rules of Hooks.',
      },
      {
        id: 'q-react6-3',
        question: 'Why use `useDebounce` on a live search input instead of calling the API on every single keystroke?',
        options: [
          'It delays the request (e.g. 300ms) until typing pauses, drastically cutting unnecessary network requests and server load',
          'It encrypts the search query with SHA-256',
          'It disables the Backspace key',
          'It caches results in CSS variables',
        ],
        explanation: 'Debouncing prevents API floods and eliminates out-of-order search responses.',
      },
    ],
  }),

  'react-3': buildLocalizedLessonDetail({
    topic: 'Global State: Context API, useReducer & Memoization (useMemo/useCallback)',
    focus: 'Share state cleanly without prop drilling using Context API, model complex transitions with useReducer, and memoize expensive work with useMemo.',
    objectives: [
      'Cache expensive derived computations with useMemo',
      'Distinguish useMemo (memoizes a computed value) from useCallback (memoizes a function reference)',
      'Adopt useReducer when multiple related state fields change through explicit actions',
    ],
    theorySections: [
      {
        heading: 'Context API & useReducer',
        body: 'Context eliminates prop drilling for global concerns like auth, theme, or language. Pairing Context with useReducer models complex multi-step transitions (such as shopping carts or filter tables) as pure, testable reducers.',
      },
      {
        heading: 'useMemo vs useCallback',
        body: 'useMemo caches the return value of an expensive calculation between renders until its dependencies change. useCallback memoizes the function reference itself so memoized child components avoid unnecessary re-renders.',
      },
    ],
    codeExampleTitle: 'Pure reducer and memoized selector',
    codeExampleExplanation: 'Models state transitions via useReducer and caches derived totals using useMemo.',
    steps: [
      ['Implement reducer or context state', 'Handle actions immutably without mutating previous state.'],
      ['Memoize derived calculations', 'Wrap expensive filtering/sorting with useMemo.'],
      ['Verify tests', 'Click Check code to test your state transitions.'],
    ],
    hints: [
      'useMemo memoizes a computed value; useCallback memoizes a function reference.',
      'Reducers must always return a new state object instead of mutating state directly.',
      'Use useReducer when state has several interdependent fields and actions.',
    ],
    mistake: [
      'Mutating state directly inside a reducer (e.g. state.count++ then return state)',
      'React compares state by reference and skips re-rendering when the same object reference is returned.',
      'Always return a fresh copy: return { ...state, count: state.count + 1 }.',
    ],
    independent: [
      'Add a RESET action to your reducer',
      'Handle case "RESET" by returning the initialState object cleanly.',
      'Dispatching { type: "RESET" } restores default state in one step.',
      'Always include a default: return state; fallback.',
    ],
    practical: {
      title: 'Cart Reducer & Memoized Total',
      brief: 'Build an immutable cart reducer paired with a memoized subtotal calculation.',
      steps: [
        'Write a pure reducer handling ADD, REMOVE, and CLEAR actions.',
        'Compute derived totals with useMemo.',
        'Expose dispatch cleanly via Context.',
      ],
      deliverable: 'A clean, scalable React state management pattern.',
    },
    quiz: [
      {
        id: 'q-react3-1',
        question: 'What is the primary benefit of using `useMemo` in a React component?',
        options: [
          'It caches the result of an expensive computation and recomputes it only when one of its dependencies changes',
          'It permanently saves data to PostgreSQL',
          'It skips rendering the component completely',
          'It converts class components into hooks',
        ],
        explanation: 'useMemo avoids repeating heavy calculations across unrelated re-renders.',
      },
      {
        id: 'q-react3-2',
        question: 'How does `useCallback` differ from `useMemo` in React?',
        options: [
          'useMemo caches the computed return VALUE of a function, while useCallback caches the FUNCTION REFERENCE itself across renders',
          'useCallback only works for async functions',
          'useMemo cannot take a dependency array',
          'They are deprecated in React 19',
        ],
        explanation: 'useCallback(fn, deps) is equivalent to useMemo(() => fn, deps).',
      },
      {
        id: 'q-react3-3',
        question: 'When should you prefer `useReducer` over several separate `useState` calls?',
        options: [
          'When state contains multiple interdependent fields and complex action-driven transitions (e.g. shopping cart, multi-step form)',
          'For every single boolean toggle in the app',
          'Only when you do not want to use TypeScript',
          'When building static HTML without state',
        ],
        explanation: 'useReducer centralizes complex transitions into one predictable, unit-testable pure function.',
      },
    ],
  }),

  'react-7': buildLocalizedLessonDetail({
    topic: 'SPA Routing: React Router, Dynamic Params & Protected Routes',
    focus: 'Navigate multi-view React SPAs seamlessly without page reloads using <Link>, useParams, and ProtectedRoute auth guards.',
    objectives: [
      'Use <Link> instead of <a> for client-side navigation without resetting app memory',
      'Read dynamic URL segments such as /lessons/:lessonId via useParams()',
      'Protect private dashboards using a <ProtectedRoute> guard component',
    ],
    theorySections: [
      {
        heading: 'Client-Side Navigation Without Reloads',
        body: 'Classic <a href="/courses"> links trigger a full browser reload, wiping React state in RAM. React Router’s <Link to="/courses"> intercepts clicks via the History API to swap views instantaneously.',
      },
      {
        heading: 'Dynamic Routes & Protected Guards',
        body: 'Define dynamic segments like /lessons/:lessonId and extract them with const { lessonId } = useParams(). Wrap authenticated views in <ProtectedRoute> to redirect unauthenticated guests cleanly to /login.',
      },
    ],
    codeExampleTitle: 'Dynamic lesson route and ProtectedRoute guard',
    codeExampleExplanation: 'Demonstrates client-side Link navigation, useParams, and auth route protection.',
    steps: [
      ['Configure SPA links', 'Use <Link> for internal routes.'],
      ['Read dynamic URL params', 'Extract route IDs via useParams().'],
      ['Guard private routes', 'Redirect unauthenticated visitors cleanly and run Check code.'],
    ],
    hints: [
      'Use <Link to="..."> for internal SPA transitions to keep React state intact.',
      'const { lessonId } = useParams() reads dynamic segments from /lessons/:lessonId.',
      '<ProtectedRoute> verifies auth state before rendering private views.',
    ],
    mistake: [
      'Assuming a frontend <ProtectedRoute> alone secures backend data',
      'Client-side routing guards improve UX, but attackers can still call API endpoints directly.',
      'Always enforce authentication and authorization on the backend API too.',
    ],
    independent: [
      'Add a 404 NotFound fallback route',
      'Add <Route path="*" element={<NotFoundPage />} /> at the end of your Routes.',
      'Unknown URLs display a helpful 404 screen with a link home.',
      'The wildcard * matches any unmatched path.',
    ],
    practical: {
      title: 'Multi-View SPA Router Blueprint',
      brief: 'Wire up public, dynamic, and auth-protected routes in a React SPA.',
      steps: [
        'Use <Link> for internal navigation.',
        'Read dynamic params via useParams.',
        'Wrap private routes in <ProtectedRoute>.',
      ],
      deliverable: 'A clean client-side routing structure.',
    },
    quiz: [
      {
        id: 'q-react7-1',
        question: 'Why do React SPA apps use `<Link to="/courses">` instead of `<a href="/courses">` for internal navigation?',
        options: [
          '<Link> intercepts clicks using the History API and switches views without a full page reload or losing React state in RAM',
          '<a> tags are forbidden inside JSX',
          '<Link> automatically translates the URL',
          '<a> cannot navigate to relative paths',
        ],
        explanation: 'Client-side routing keeps SPA transitions instant and preserves in-memory state.',
      },
      {
        id: 'q-react7-2',
        question: 'How do you read the dynamic segment from route `/lessons/:lessonId` inside a React Router page?',
        options: [
          'Using the hook `const { lessonId } = useParams()`',
          'Reading `document.title`',
          'Calling `useState("lessonId")`',
          'Inspecting `localStorage.lessonId`',
        ],
        explanation: 'useParams returns an object of key-value pairs matching dynamic route parameters.',
      },
      {
        id: 'q-react7-3',
        question: 'What is the role of a `<ProtectedRoute>` wrapper in a React SPA?',
        options: [
          'It checks authentication/role state and redirects unauthenticated guests to the login screen before rendering private views',
          'It encrypts HTML files on the user’s disk',
          'It disables browser back buttons permanently',
          'It replaces HTTPS certificates',
        ],
        explanation: 'ProtectedRoute enforces clean navigation UX while working alongside backend auth checks.',
      },
    ],
  }),
};
