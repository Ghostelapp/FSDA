import { backup, backupLimit, readBackup, saveDraft, type Snapshot } from '../utils/studioBackup';
import React, { useState, useRef, useEffect } from 'react';
import { basics, basicKeys, basicOptions, milestones } from '../data/courseStudio';
import {
  parseDraft,
  starter,
  preview,
  portfolio,
  projectFiles,
  safeLink,
  type Draft,
} from '../utils/courseStudio';
import { buildZipArchive } from '../utils/zipBuilder';

const field = 'w-full rounded-lg border border-slate-600 bg-slate-950 text-slate-100 p-2';
const btn = 'rounded-lg border border-slate-600 px-3 py-2 hover:bg-slate-700 min-h-11';
const main = 'rounded-lg bg-sky-300 text-slate-950 font-semibold px-4 py-2 min-h-11';
const code = 'whitespace-pre-wrap break-all rounded-lg bg-slate-950 p-3 text-xs leading-5 text-sky-200';
function download(name: string, data: Blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export function CourseStudio({ uid, en, moduleId }: { uid: string; en: boolean; moduleId?: number }) {
  const [open, setOpen] = useState(false);
  const [visited, visit] = useState(false);
  const key = 'fsda.taskboard.v1.' + uid;
  const [initial] = useState(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
      return { raw, draft: parseDraft(raw, en), error: false };
    } catch {
      return { raw, draft: starter(en), error: true };
    }
  });
  const last = useRef(initial.raw);
  const blocked = useRef(initial.error);
  const [conflict, alertConflict] = useState(false);
  const [candidate, confirm] = useState<Snapshot>();
  const [undo, remember] = useState<Snapshot>();
  const [invalid, flag] = useState(false);
  const [reading, loading] = useState(false);
  useEffect(() => {
    function changed(e: StorageEvent) {
      if ((e.key === key || e.key === null) && e.newValue !== last.current) alertConflict(true);
    }
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [key]);
  const [d, set] = useState(initial.draft);
  const [error, warn] = useState(initial.error);
  const [i, select] = useState(() => {
    if (moduleId) return moduleId - 1;
    const first = milestones.findIndex((_, j) => !initial.draft.done.includes(j));
    return first < 0 ? milestones.length - 1 : first;
  });
  const [page, go] = useState((!moduleId || moduleId === 1) && d.basics.length < 4 ? 'intro' : 'work');
  const [n, next] = useState(
    Math.max(
      0,
      basics.findIndex((_, j) => !d.basics.includes(j)),
    ),
  );
  const [choice, choose] = useState<number>();
  const [file, edit] = useState<'html' | 'css' | 'js'>('html');
  const [run, show] = useState({ html: '', version: 0 });
  const l = Number(en);
  const m = milestones[i];
  if (!m) return null;
  function restore(snapshot: Snapshot) {
    remember({ draft: d, stage: i });
    blocked.current = false;
    update(snapshot.draft, true);
    select(snapshot.stage);
    choose(undefined);
    next(
      Math.max(
        0,
        basics.findIndex((_, j) => !snapshot.draft.basics.includes(j)),
      ),
    );
    show({ html: '', version: run.version + 1 });
    edit('html');
    go('work');
    confirm(undefined);
  }
  async function loadFile(file: File) {
    loading(true);
    flag(false);
    confirm(undefined);
    try {
      if (file.size > backupLimit) throw Error('Size');
      confirm(readBackup(await file.text()));
    } catch {
      flag(true);
    } finally {
      loading(false);
    }
  }
  function update(part: Partial<Draft>, restoring = false) {
    if (!restoring) remember(undefined);
    const value = { ...d, ...part };
    set(value);
    if (blocked.current) return;
    try {
      const raw = saveDraft(localStorage, key, last.current, value);
      if (raw === null) {
        alertConflict(true);
        return;
      }
      last.current = raw;
      alertConflict(false);
      warn(false);
    } catch {
      warn(true);
    }
  }
  function downloadBackup() {
    download(
      'Taskboard-' + new Date().toISOString().slice(0, 10) + '.json',
      new Blob([backup(d, i)], { type: 'application/json' }),
    );
  }
  const intro = basics[n];
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl bg-slate-900 text-slate-200 border border-slate-700 text-sm">
      <button
        type="button"
        className="flex items-center justify-between w-full p-4 gap-3 text-left"
        aria-expanded={open}
        onClick={() => {
          visit(true);
          setOpen(!open);
        }}
      >
        <span>
          <strong className="text-white">Taskboard</strong> ·{' '}
          {en ? 'Course project' : 'Projekt przez cały kurs'} {moduleId ? ' · ' + m.title[l] : ''}
        </span>
        <span className="text-sky-200 shrink-0">
          {d.done.length}/15 {open ? '−' : '+'}
        </span>
      </button>
      {visited && (
        <div hidden={!open} className="px-4 pb-4 space-y-4">
          <nav className="flex gap-2 flex-wrap" aria-label="Taskboard">
            {[
              ['intro', en ? 'Basics' : 'Podstawy'],
              ['work', en ? 'Workshop' : 'Warsztat'],
              ['release', en ? 'Deploy' : 'Wdrożenie'],
              ['portfolio', 'Portfolio'],
            ].map(([id, title]) => (
              <button
                type="button"
                key={id}
                aria-pressed={page === id}
                className={page === id ? main : btn}
                onClick={() => go(id)}
              >
                {title}
              </button>
            ))}
          </nav>
          {conflict && (
            <div role="alert" className="space-y-2 text-amber-300">
              <p>
                {en
                  ? 'Another tab changed this project. Saving paused. Download your copy before reloading.'
                  : 'Inna karta zmieniła projekt. Zapis wstrzymany. Pobierz własną kopię przed odświeżeniem strony.'}
              </p>
              <button type="button" className={btn} onClick={() => downloadBackup()}>
                {en ? 'Save my copy' : 'Zapisz moją kopię'}
              </button>
            </div>
          )}
          {!conflict && (
            <p className={error ? 'text-amber-300' : 'text-xs text-slate-400'}>
              {error
                ? en
                  ? 'Local save unavailable. Download your work before leaving.'
                  : 'Zapis lokalny niedostępny. Pobierz pracę przed wyjściem.'
                : en
                  ? 'Optional · Saved in this browser · No XP or hearts'
                  : 'Opcjonalnie · Zapis w tej przeglądarce · Bez zmian XP i serc'}
            </p>
          )}
          {page === 'intro' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                {basics.map((b, j) => (
                  <button
                    type="button"
                    key={j}
                    className={n === j ? main : btn}
                    onClick={() => {
                      next(j);
                      choose(undefined);
                    }}
                  >
                    {j + 1}
                    {d.basics.includes(j) ? ' ✓' : ''}
                  </button>
                ))}
              </div>
              <h3 className="text-lg font-bold">{intro.title[l]}</h3>
              <p>{intro.task[l]}</p>
              <pre className={code}>{intro.sample}</pre>
              <p>{intro.check[l]}</p>
              <div className="flex flex-wrap gap-2">
                {basicOptions[n].map((s, j) => (
                  <button
                    type="button"
                    key={s}
                    className={btn}
                    onClick={() => {
                      choose(j);
                      if (j === basicKeys[n] && !d.basics.includes(n)) update({ basics: [...d.basics, n] });
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div aria-live="polite">
                {choice !== undefined &&
                  (choice === basicKeys[n] ? (
                    <button
                      type="button"
                      className={main}
                      onClick={() => {
                        choose(undefined);
                        if (n === 3) go('work');
                        else next(n + 1);
                      }}
                    >
                      {en ? 'Correct · Continue' : 'Dobrze · Dalej'}
                    </button>
                  ) : en ? (
                    'Read the example again and try another answer.'
                  ) : (
                    'Spójrz jeszcze raz na przykład i spróbuj ponownie.'
                  ))}
              </div>
            </div>
          )}
          {page === 'work' && (
            <div className="space-y-3">
              <select
                aria-label={en ? 'Milestone' : 'Etap projektu'}
                className={field}
                value={i}
                onChange={(e) => select(Number(e.target.value))}
              >
                {milestones.map((x, j) => (
                  <option value={j} key={j}>
                    {d.done.includes(j) ? '✓ ' : ''}
                    {j + 1}. {x.title[l]}
                  </option>
                ))}
              </select>
              <p>{m.task[l]}</p>
              <pre className={code}>{m.sample}</pre>
              {i < 4 ? (
                <>
                  <div className="flex gap-2 flex-wrap">
                    {(['html', 'css', 'js'] as const).map((f) => (
                      <button
                        type="button"
                        key={f}
                        className={file === f ? main : btn}
                        onClick={() => edit(f)}
                      >
                        {f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <textarea
                    spellCheck={false}
                    aria-label={file}
                    className={field + ' font-mono text-sm'}
                    rows={10}
                    value={d[file]}
                    onChange={(e) => update({ [file]: e.target.value })}
                  />
                  <button
                    type="button"
                    className={main}
                    onClick={() => show({ html: preview(d), version: run.version + 1 })}
                  >
                    {en ? 'Run preview' : 'Uruchom podgląd'}
                  </button>
                  {run.html && (
                    <iframe
                      key={run.version}
                      sandbox="allow-scripts"
                      referrerPolicy="no-referrer"
                      title="Taskboard"
                      className="w-full rounded-lg h-64 bg-white"
                      srcDoc={run.html}
                    />
                  )}
                </>
              ) : (
                <p className="text-sky-200">
                  {en
                    ? 'Continue locally after export. Changes on your computer do not sync back.'
                    : 'Po pobraniu pracuj lokalnie. Zmiany z komputera nie wracają do edytora.'}
                </p>
              )}
              <label className="block">
                {en ? 'What did you test?' : 'Co udało Ci się sprawdzić?'}
                <textarea
                  className={field}
                  value={d.notes[i]}
                  onChange={(e) => update({ notes: d.notes.map((v, j) => (i === j ? e.target.value : v)) })}
                />
              </label>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={d.done.includes(i)}
                  onChange={(e) =>
                    update({ done: e.target.checked ? [...d.done, i] : d.done.filter((j) => j !== i) })
                  }
                />
                {m.check[l]}
              </label>
              <button
                type="button"
                className={btn}
                onClick={() => (i === 14 ? go('portfolio') : select(i + 1))}
              >
                {i === 14 ? 'Portfolio' : en ? 'Next milestone' : 'Następny etap'}
              </button>
            </div>
          )}
          {page === 'release' && (
            <div className="space-y-3">
              <p>
                {en
                  ? '1. Extract the ZIP into a new folder. Use Node 22+ in that folder. No dependencies are required for the starter.'
                  : '1. Rozpakuj ZIP do nowego folderu. W nim użyj Node 22 lub nowszego. Starter nie wymaga instalacji zależności.'}
              </p>
              <pre className={code}>{'npm test\nnpm start'}</pre>
              <p>
                {en
                  ? '2. In another terminal check health. Open http://localhost:3000 and add a task. The starter resets on refresh until you implement persistence.'
                  : '2. W drugim terminalu sprawdź stan serwera. Wejdź na http://localhost:3000 i dodaj zadanie. Starter traci wpisy po odświeżeniu do czasu dodania trwałego zapisu.'}
              </p>
              <pre className={code}>curl -i http://localhost:3000/health</pre>
              <p>
                {en
                  ? '3. Push your reviewed code to a private repository without secrets. Connect the repository to a Node web service on a test environment. Set the project root to the folder with package.json.'
                  : '3. Wyślij sprawdzony kod do prywatnego repozytorium bez sekretów. Połącz je z usługą webową Node w środowisku testowym. Wskaż katalog z package.json.'}
              </p>
              <pre className={code}>
                {'Build → npm test\nStart → npm start\nHOST → 0.0.0.0\nPORT → ' +
                  (en ? 'provided by host' : 'przydziela hosting') +
                  '\nHealth → /health'}
              </pre>
              <p>
                {en
                  ? '4. Check HTTPS and /health for HTTP 200 and {"ok":true}. A 502 usually warrants checking the start log and port. If checks fail, restore the previous release and repeat the test.'
                  : '4. Sprawdź HTTPS oraz /health. Oczekuj HTTP 200 i {"ok":true}. Przy 502 sprawdź log uruchomienia i port. Jeśli testy nie przejdą, przywróć poprzednie wydanie i sprawdź ponownie.'}
              </p>
              <p>
                {en
                  ? 'These settings apply to the starter. After adding dependencies, configure installation, build, database and secrets separately.'
                  : 'Te ustawienia dotyczą startera. Po dodaniu zależności skonfiguruj też instalację, kompilację, bazę i sekrety.'}
              </p>
            </div>
          )}
          {page === 'portfolio' && (
            <div className="space-y-3">
              {(['problem', 'decision', 'result', 'repo', 'demo'] as const).map((k, j) => (
                <label key={k} className="block">
                  {
                    (en
                      ? [
                          'Who had what problem?',
                          'Trade-off and alternative',
                          'Test and observed result',
                          'Repository HTTPS',
                          'Demo HTTPS',
                        ]
                      : [
                          'Czyj problem rozwiązujesz?',
                          'Decyzja i alternatywa',
                          'Test i uzyskany wynik',
                          'Repozytorium HTTPS',
                          'Demo HTTPS',
                        ])[j]
                  }
                  <input className={field} value={d[k]} onChange={(e) => update({ [k]: e.target.value })} />
                  {j > 2 && d[k] && !safeLink(d[k]) && (
                    <span className="text-amber-300">
                      {en ? 'Invalid HTTPS link omitted' : 'Niepoprawny link HTTPS zostanie pominięty'}
                    </span>
                  )}
                </label>
              ))}
              <pre className={code}>{portfolio(d, en)}</pre>
              <button
                type="button"
                className={main}
                onClick={() =>
                  download('Taskboard.md', new Blob([portfolio(d, en)], { type: 'text/markdown' }))
                }
              >
                {en ? 'Download write-up' : 'Pobierz opis projektu'}
              </button>
            </div>
          )}
          <details className="border-t border-slate-700 pt-3 space-y-3">
            <summary className="cursor-pointer text-sky-200 py-2">
              {en ? 'Backup and transfer' : 'Kopia i przenoszenie postępów'}
            </summary>
            <p>
              {en
                ? 'Includes browser code, notes, portfolio and progress. Files edited outside the course are excluded. Only open your own backups.'
                : 'Kopia zawiera kod z przeglądarki, notatki, portfolio i postęp. Pliki edytowane poza kursem przechowuj osobno. Wczytuj tylko własne kopie.'}
            </p>
            <button type="button" className={btn} onClick={downloadBackup}>
              {en ? 'Download backup' : 'Pobierz kopię'} · JSON
            </button>
            <label className="block">
              {en ? 'Choose backup (JSON, up to 12 MB)' : 'Wybierz kopię (JSON, do 12 MB)'}
              <input
                type="file"
                disabled={reading}
                accept=".json,application/json"
                className="block max-w-full my-2"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) void loadFile(file);
                }}
              />
            </label>
            {invalid && (
              <p role="alert">
                {en
                  ? 'Invalid or oversized backup. Your work is unchanged.'
                  : 'Nieprawidłowa lub zbyt duża kopia. Twoja praca pozostała bez zmian.'}
              </p>
            )}
            {candidate && (
              <div className="space-y-2 rounded-xl border border-slate-700 p-3">
                <p>
                  {en
                    ? 'Replace your current project with this backup?'
                    : 'Zastąpić bieżący projekt tą kopią?'}
                </p>
                <p>
                  {milestones[candidate.stage].title[l]} · {candidate.draft.done.length}/15 ·{' '}
                  {en ? 'Basics' : 'Podstawy'} {candidate.draft.basics.length}/4
                </p>
                <button type="button" className={main} onClick={() => restore(candidate)}>
                  {en ? 'Restore backup' : 'Przywróć kopię'}
                </button>
                <button type="button" className={btn} onClick={() => confirm(undefined)}>
                  {en ? 'Cancel' : 'Anuluj'}
                </button>
              </div>
            )}
            {undo && !candidate && (
              <button
                type="button"
                className={btn}
                onClick={() => {
                  restore(undo);
                  remember(undefined);
                }}
              >
                {en ? 'Undo restore' : 'Cofnij przywrócenie'}
              </button>
            )}
          </details>
          <div className="border-t border-slate-700 pt-3">
            <button
              type="button"
              className={btn}
              onClick={() =>
                download(
                  'Taskboard.zip',
                  new Blob([new Uint8Array(buildZipArchive(projectFiles(d, en)))], {
                    type: 'application/zip',
                  }),
                )
              }
            >
              {en ? 'Download starter with edits' : 'Pobierz starter ze zmianami'} · ZIP
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
