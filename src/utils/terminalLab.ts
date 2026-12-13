const home = '/home/student';
export const root = home + '/app';
type Tree = Map<string, string>;
type Commit = { id: string; parents: string[]; msg: string; files: Tree };
export type Lab = {
  cwd: string;
  dirs: Set<string>;
  files: Tree;
  repo: boolean;
  branch: string;
  heads: Map<string, string>;
  commits: Commit[];
  index: Tree;
  merge?: { other: string; conflicts: Set<string>; resolved: boolean };
  badges: Set<string>;
};
export function createLab(en = false): Lab {
  const seed: Record<string, string> = {
    'package.json': JSON.stringify(
      {
        name: 'fullstack-academy-app',
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: 'vite',
          build: 'tsc && vite build',
          test: 'node --test --import tsx src/utils/*.test.ts',
        },
        dependencies: { react: '^18.3.1', express: '^4.19.2', '@prisma/client': '^5.18.0' },
      },
      null,
      2,
    ),
    'README.md':
      '# Full Stack Academy Project\n' +
      (en ? 'Educational project' : 'Projekt edukacyjny') +
      ' · React, Node.js, PostgreSQL\nnpm test\nnpm run dev',
    '.gitignore': 'node_modules/\ndist/\n.env\n.DS_Store',
    'src/App.tsx': 'export default function App() { return <h1>FSDA</h1> }',
    'public/index.html': '<main>FSDA</main>',
    'tsconfig.json': '{}',
    'vite.config.ts': 'export default {}',
  };
  return {
    cwd: root,
    dirs: new Set([home, root, root + '/src', root + '/public']),
    files: new Map(Object.entries(seed).map(([k, v]) => [root + '/' + k, v])),
    repo: false,
    branch: 'main',
    heads: new Map([['main', '']]),
    commits: [],
    index: new Map(),
    badges: new Set(),
  };
}
export const shortPath = (s: string) => '~' + s.slice(home.length);
const parent = (s: string) => s.slice(0, s.lastIndexOf('/'));
const base = (s: string) => s.slice(s.lastIndexOf('/') + 1);
const under = (path: string, dir: string) => path === dir || path.startsWith(dir + '/');
const changed = (a: Tree, b: Tree) =>
  [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k));
const copy = (to: Tree, from: Tree, k: string) => (from.has(k) ? to.set(k, from.get(k)!) : to.delete(k));
function tokens(raw: string) {
  const args: string[] = [];
  let word = '',
    quote = '',
    started = false;
  function flush() {
    if (started) args.push(word);
    word = '';
    started = false;
  }
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (quote) {
      if (c === quote) quote = '';
      else word += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      started = true;
    } else if (/\s/.test(c)) flush();
    else if (c === '>') {
      flush();
      args.push(raw[i + 1] === '>' ? (i++, '>>') : '>');
    } else {
      started = true;
      word += c;
    }
  }
  flush();
  return quote ? [] : args;
}
export function runLab(old: Lab, raw: string, en = false) {
  const s: Lab = {
    ...old,
    files: new Map(old.files),
    dirs: new Set(old.dirs),
    index: new Map(old.index),
    heads: new Map(old.heads),
    commits: old.commits.slice(),
    badges: new Set(old.badges),
    merge: old.merge && { ...old.merge, conflicts: new Set(old.merge.conflicts) },
  };
  const tr = (pl: string, eng: string) => (en ? eng : pl);
  function fail(msg: string): never {
    throw Error(msg);
  }
  const usage = () => fail(tr('Sprawdź składnię. Wpisz help.', 'Check syntax. Type help.'));
  function path(input: string) {
    if (!input) return usage();
    const abs =
      input === '~' || input.startsWith('~/')
        ? home + input.slice(1)
        : input.startsWith('/')
          ? input
          : s.cwd + '/' + input;
    const parts: string[] = [];
    for (const p of abs.split('/')) {
      if (p === '..') parts.pop();
      else if (p && p !== '.') parts.push(p);
    }
    const result = '/' + parts.join('/');
    if (!under(result, home) || parts.includes('.git') || parts.length > 32)
      fail(tr('Poza obszarem ćwiczeń', 'Outside practice area'));
    return result;
  }
  const missing = (p: string) => fail(tr('Nie znaleziono ', 'Not found ') + p);
  function directory(p: string) {
    if (!s.dirs.has(p)) missing(p);
  }
  function mkdir(p: string, recursive: boolean) {
    if (s.files.has(p) || (!recursive && s.dirs.has(p))) fail(tr('Już istnieje ', 'Already exists ') + p);
    if (s.dirs.has(p)) return;
    if (recursive) mkdir(parent(p), true);
    else directory(parent(p));
    s.dirs.add(p);
  }
  function write(p: string, text: string) {
    directory(parent(p));
    if (s.dirs.has(p)) fail(tr('To jest katalog', 'Is a directory'));
    if (text.length > 16384) fail(tr('Limit pliku 16 KB', 'File limit 16 KB'));
    s.files.set(p, text);
  }
  const [cmd, ...args] = tokens(raw);
  const [a, b, c] = args;
  const head = () => s.heads.get(s.branch)!;
  const commit = (id: string) => s.commits.find((k) => k.id === id);
  const tree = (id: string): Tree => commit(id)?.files ?? new Map();
  const working = () =>
    new Map(
      [...s.files].filter(
        ([p]) =>
          under(p, root) &&
          !p.split('/').some((k) => ['node_modules', 'dist', '.env', '.DS_Store'].includes(k)),
      ),
    );
  function ancestors(id: string) {
    const seen = new Set<string>(),
      todo = [id];
    while (todo.length) {
      const next = todo.shift()!;
      if (next && !seen.has(next)) {
        seen.add(next);
        todo.push(...commit(next)!.parents);
      }
    }
    return seen;
  }
  function checkout(files: Tree, abort = false) {
    for (const k of working().keys())
      if (!files.has(k) && (!abort || s.index.has(k) || s.merge?.conflicts.has(k))) s.files.delete(k);
    for (const [k, v] of files) {
      mkdir(parent(k), true);
      write(k, v);
    }
    s.index = new Map(files);
  }
  function record(msg: string, extra?: string) {
    if (s.commits.length >= 100) fail(tr('Limit 100 commitów', '100 commit limit'));
    const id = (s.commits.length + 1).toString(16).padStart(7, '0');
    const parents = [head(), extra].filter(Boolean) as string[];
    s.commits.push({ id, msg, parents, files: new Map(s.index) });
    s.heads.set(s.branch, id);
    if (s.merge?.resolved) s.badges.add('resolve');
    s.merge = undefined;
    return '[' + s.branch + ' ' + id + '] ' + msg;
  }
  function git(): string {
    if (!under(s.cwd, root)) fail('cd ~/app');
    if (a === 'init' && args.length === 1) {
      s.repo = true;
      return 'Git · ' + root + '/.git';
    }
    if (!s.repo) fail('git init');
    const start = tree(head()),
      work = working(),
      pending = changed(start, s.index),
      dirty = changed(s.index, work);
    const names = (list: string[]) => list.map((x) => x.slice(root.length + 1)).join(', ');
    const clean = () => {
      if (s.merge || dirty.length || pending.length)
        fail(tr('Najpierw zapisz zmiany lub zakończ scalanie.', 'Commit changes or finish the merge first.'));
    };
    switch (a) {
      case 'status':
        return [
          s.branch,
          s.merge && 'MERGING',
          s.merge?.conflicts.size ? '! ' + names([...s.merge.conflicts]) : '',
          pending.length ? 'Staged · ' + names(pending) : '',
          dirty.length ? tr('Robocze · ', 'Working · ') + names(dirty) : '',
          !pending.length && !dirty.length && !s.merge ? tr('Brak zmian', 'Clean') : '',
        ]
          .filter(Boolean)
          .join('\n');
      case 'diff': {
        const [from, to] = b === '--staged' || b === '--cached' ? [start, s.index] : [s.index, work];
        return changed(from, to)
          .map((k) => [base(k), '- ' + (from.get(k) ?? '∅'), '+ ' + (to.get(k) ?? '∅')].join('\n'))
          .join('\n');
      }
      case 'add': {
        if (!b) return usage();
        for (const arg of args.slice(1)) {
          const prefix = arg === '-A' ? root : arg === '*' ? s.cwd : path(arg);
          if (!under(prefix, root)) return usage();
          const keys = [
            ...new Set([...work.keys(), ...s.index.keys(), ...(s.merge?.conflicts ?? [])]),
          ].filter((k) => under(k, prefix));
          if (!keys.length) missing(arg);
          for (const k of keys) {
            if (s.merge?.conflicts.has(k)) {
              if (/^(<<<<<<<|=======|>>>>>>>)/m.test(work.get(k) ?? ''))
                fail(tr('Usuń znaczniki konfliktu w ', 'Remove conflict markers in ') + k);
              s.merge.conflicts.delete(k);
            }
            copy(s.index, work, k);
          }
        }
        return 'Staged · ' + names(changed(start, s.index));
      }
      case 'commit':
        if (b !== '-m' || !c?.trim() || args.length !== 3) return usage();
        if (s.merge?.conflicts.size) fail(tr('Pozostały konflikty', 'Unresolved conflicts'));
        if (!pending.length && !s.merge) fail('git add .');
        return record(c, s.merge?.other);
      case 'log': {
        const reachable = ancestors(head());
        return (
          s.commits
            .slice()
            .reverse()
            .filter((k) => reachable.has(k.id))
            .map((k) => k.id + ' ' + k.msg)
            .join('\n') || tr('Brak commitów', 'No commits')
        );
      }
      case 'branch':
      case 'checkout':
      case 'switch': {
        if (a === 'branch' && !b)
          return [...s.heads.keys()].map((n) => (n === s.branch ? '* ' : '  ') + n).join('\n');
        const make = a === 'branch' || (a === 'switch' && b === '-c') || (a === 'checkout' && b === '-b');
        const name = a !== 'branch' && make ? c : b;
        if (
          !name ||
          !/^[a-zA-Z0-9_][a-zA-Z0-9._/-]*$/.test(name) ||
          name.includes('..') ||
          args.length !== (a !== 'branch' && make ? 3 : 2)
        )
          return usage();
        if (make) {
          if (s.heads.has(name)) fail(tr('Gałąź już istnieje', 'Branch exists'));
          s.heads.set(name, head());
        } else if (!s.heads.has(name)) missing(name);
        if (a !== 'branch') {
          if (head() !== s.heads.get(name)) {
            clean();
            checkout(tree(s.heads.get(name)!));
          } else if (s.merge) fail('MERGING');
          s.branch = name;
        }
        return 'Git · ' + name;
      }
      case 'merge': {
        if (!b || args.length !== 2) return usage();
        if (b === '--abort') {
          if (!s.merge) fail(tr('Brak scalania', 'No merge'));
          checkout(start, true);
          s.merge = undefined;
          return 'OK';
        }
        clean();
        const other = s.heads.get(b);
        if (!other) return missing(b);
        const ours = ancestors(head()),
          theirs = ancestors(other);
        if (ours.has(other)) return tr('Aktualne', 'Already up to date');
        if (!head() || theirs.has(head())) {
          checkout(tree(other));
          s.heads.set(s.branch, other);
          return 'Fast-forward · ' + other;
        }
        const common = tree([...ours].find((x) => theirs.has(x)) ?? '');
        const incoming = tree(other),
          merged = new Map(start),
          conflicts = new Set<string>();
        for (const k of changed(common, incoming)) {
          if (start.get(k) === incoming.get(k)) continue;
          if (start.get(k) === common.get(k)) copy(merged, incoming, k);
          else conflicts.add(k);
        }
        checkout(merged);
        if (!conflicts.size) return record('Merge ' + b, other);
        s.merge = { other, conflicts, resolved: true };
        for (const k of conflicts) {
          mkdir(parent(k), true);
          write(
            k,
            ['<<<<<<< HEAD', start.get(k) ?? '', '=======', incoming.get(k) ?? '', '>>>>>>> ' + b].join('\n'),
          );
        }
        s.badges.add('conflict');
        return (
          'CONFLICT · ' +
          names([...conflicts]) +
          '\n' +
          tr(
            'Popraw plik, użyj git add i git commit lub git merge --abort.',
            'Edit, git add and git commit or git merge --abort.',
          )
        );
      }
      case 'push':
        return tr('Symulacja push · ', 'Simulated push · ') + s.branch;
      default:
        return usage();
    }
  }
  function execute(): string {
    if (raw.length > 2048) return usage();
    switch (cmd) {
      case 'git':
        return git();
      case 'pwd':
        return s.cwd;
      case 'cd':
        if (args.length > 1) return usage();
        directory(path(a ?? '~'));
        s.cwd = path(a ?? '~');
        if (s.cwd === root + '/src') s.badges.add('navigate');
        break;
      case 'ls':
      case 'tree': {
        if (args.some((k) => k.startsWith('-') && !/^-[al]+$/.test(k))) return usage();
        const target = path(args.find((x) => !x.startsWith('-')) ?? '.');
        if (s.files.has(target)) return base(target);
        directory(target);
        const hidden = args.some((x) => x.startsWith('-') && x.includes('a'));
        const long = args.some((x) => x.startsWith('-') && x.includes('l'));
        const list = [...s.dirs, ...s.files.keys()];
        if (s.repo && hidden) list.push(root + '/.git');
        return list
          .filter(
            (p) =>
              p !== target &&
              under(p, target) &&
              (cmd === 'tree' || parent(p) === target) &&
              (hidden || !base(p).startsWith('.')),
          )
          .sort()
          .map((p) => {
            const dir = s.dirs.has(p) || p === root + '/.git';
            return (
              (long ? (dir ? 'drwxr-xr-x ' : '-rw-r--r-- ') : '') +
              p.slice(target.length + 1) +
              (dir ? '/' : '')
            );
          })
          .join(cmd === 'tree' || long ? '\n' : '  ');
      }
      case 'mkdir':
      case 'touch':
      case 'rm':
      case 'rmdir': {
        const recursive = (cmd === 'mkdir' && a === '-p') || (cmd === 'rm' && ['-r', '-rf'].includes(a));
        const targets = args.slice(recursive ? 1 : 0);
        if (!targets.length) return usage();
        for (const target of targets) {
          if (target.startsWith('-')) return usage();
          const p = path(target);
          if (cmd === 'mkdir') {
            mkdir(p, recursive);
            if (p === root + '/notes') s.badges.add('mkdir');
          } else if (cmd === 'touch') {
            write(p, s.files.get(p) ?? '');
            if (p === root + '/notes/todo.txt') s.badges.add('touch');
          } else {
            if (under(root, p) || under(s.cwd, p)) fail(tr('Katalog chroniony', 'Protected directory'));
            if (s.files.has(p) && cmd === 'rm') {
              s.files.delete(p);
              if (p === root + '/notes/copy.txt') s.badges.add('remove');
            } else {
              directory(p);
              const items = [...s.files.keys(), ...s.dirs].filter((k) => under(k, p));
              if (!recursive && (cmd === 'rm' || items.length > 1))
                fail(tr('Niepusty katalog lub brak -r', 'Non-empty directory or missing -r'));
              for (const k of items) {
                s.files.delete(k);
                s.dirs.delete(k);
              }
            }
          }
        }
        break;
      }
      case 'cp':
      case 'mv': {
        if (args.length !== 2) return usage();
        const src = path(a),
          dest = path(b),
          out = s.dirs.has(dest) ? dest + '/' + base(src) : dest;
        if (src === out) return usage();
        write(out, s.files.get(src) ?? missing(a));
        if (cmd === 'mv') s.files.delete(src);
        if (
          cmd === 'cp' &&
          src === root + '/notes/todo.txt' &&
          out === root + '/notes/copy.txt' &&
          s.files.get(src)
        )
          s.badges.add('copy');
        break;
      }
      case 'cat': {
        if (!a) return usage();
        return args.map((k) => s.files.get(path(k)) ?? missing(k)).join('\n');
      }
      case 'echo': {
        const pos = args.findIndex((k) => k === '>' || k === '>>');
        if (pos < 0) return args.join(' ');
        if (pos !== args.length - 2) return usage();
        const p = path(args[pos + 1]);
        const oldText = args[pos] === '>>' ? s.files.get(p) : '';
        const text = (oldText ? oldText + '\n' : '') + args.slice(0, pos).join(' ');
        write(p, text);
        if (p === root + '/notes/todo.txt' && text.trim()) s.badges.add('write');
        break;
      }
      default:
        return usage();
    }
    return '';
  }
  try {
    const text = execute();
    if (!s.dirs.has(s.cwd)) s.cwd = root;
    if (s.files.size + s.dirs.size > 256 || [...s.files.values()].reduce((n, x) => n + x.length, 0) > 131072)
      fail(tr('Limit wirtualnej przestrzeni', 'Virtual storage limit'));
    return { state: s, text, ok: true };
  } catch (e) {
    return { state: old, text: e instanceof Error ? e.message : String(e), ok: false };
  }
}
