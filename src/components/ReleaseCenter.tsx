import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Check, Gamepad2, Terminal, X } from 'lucide-react';
import { collection, doc, getCountFromServer, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import { activeNews, badgeFor, debugUpdate, terminalUpdate, type News } from '../utils/releases';

const Context = createContext<{ items: News[]; unread: News[]; mark: (ids: string[]) => void; now: number }>({
  items: [],
  unread: [],
  mark: () => {},
  now: 0,
});
const receipts = (id: string) => collection(db, 'announcements', id, 'reads');
function loadRead(key: string): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
function Receipt({
  id,
  uid,
  seen,
  mark,
}: {
  id: string;
  uid: string;
  seen: boolean;
  mark: (ids: string[]) => void;
}) {
  const synced = useRef(false);
  useEffect(() => {
    if (synced.current) return;
    let cancelled = false;
    const ref = doc(receipts(id), uid);
    // Local state still works when Firestore is offline or the new rules are pending.
    if (seen) {
      setDoc(ref, { seen: true })
        .then(() => {
          synced.current = true;
        })
        .catch(() => {});
    } else {
      getDoc(ref)
        .then((snap) => {
          if (!cancelled && snap.exists()) {
            synced.current = true;
            mark([id]);
          }
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [id, uid, seen, mark]);
  return null;
}
export function ReleaseProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, isAuthenticated, isCloudConnected, firebaseUid, announcements, language, activeTab } =
    useApp();
  const uid = isAuthenticated ? currentUser.id : 'guest';
  const cloud = isAuthenticated && isCloudConnected && uid === firebaseUid;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const items = useMemo(
    () => activeNews([debugUpdate(language === 'en'), terminalUpdate(language === 'en'), ...announcements], Math.max(Date.now(), now)),
    [announcements, language, now],
  );
  const key = 'fsda:news:' + uid;
  const [state, setState] = useState(() => ({ key, read: loadRead(key) }));
  if (state.key !== key) setState({ key, read: loadRead(key) });
  const { read } = state;
  const unread = useMemo(() => items.filter((a) => !read.includes(a.id)), [items, read]);
  const mark = React.useCallback(
    (ids: string[]) => {
      if (ids.length)
        setState((prev) => (prev.key === key ? { key, read: [...new Set([...prev.read, ...ids])] } : prev));
    },
    [key],
  );
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(read));
    } catch {}
  }, [read, key]);
  useEffect(() => {
    mark(unread.filter((a) => a.release.target === activeTab).map((a) => a.id));
  }, [activeTab, unread, mark]);
  return (
    <Context.Provider value={{ items, unread, mark, now }}>
      {cloud &&
        items.map((a) => (
          <Receipt key={uid + ':' + a.id} uid={uid} id={a.id} seen={read.includes(a.id)} mark={mark} />
        ))}
      {children}
    </Context.Provider>
  );
}
export function NewsBadge({ targets }: { targets: string[] }) {
  const { unread, now } = useContext(Context);
  const { language } = useApp();
  const kind = badgeFor(unread, targets, now);
  if (!kind) return null;
  const en = language === 'en';
  return (
    <span
      className={
        'ml-auto shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ' +
        (kind === 'new' ? 'news-new' : 'news-improved')
      }
    >
      {kind === 'new' ? (en ? 'New' : 'Nowe') : en ? 'Updated' : 'Ulepszono'}
    </span>
  );
}
export function JuniorLink({ close }: { close?: () => void }) {
  const { setActiveTab, language } = useApp();
  return (
    <div className="pt-2 border-t border-slate-800">
      <button
        type="button"
        className="junior-link flex items-center gap-2 rounded-xl border p-2.5 text-left w-full"
        onClick={() => {
          close?.();
          setActiveTab('roblox_junior');
        }}
      >
        <Gamepad2 className="size-5 shrink-0" />
        <span className="flex flex-col">
          <strong className="text-xs">FSDA Junior</strong>
          <span className="text-[10px] flex items-center gap-1">
            <span aria-hidden className="inline-block size-2 rotate-[14deg] border-[3px]" />
            Roblox · {language === 'en' ? 'Kids' : 'Dla dzieci'}
          </span>
        </span>
        <NewsBadge targets={['roblox_junior']} />
      </button>
    </div>
  );
}
export function PythonCourseLink({ close }: { close?: () => void }) {
  const { activeTab, setActiveTab, language } = useApp();
  const isEn = language === 'en';
  const isActive = activeTab === 'python_course';
  return (
    <div className="pt-2">
      <button
        type="button"
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left w-full transition-colors ${
          isActive
            ? 'border-sky-400/60 bg-sky-500/20 text-white'
            : 'border-sky-500/30 bg-sky-950/30 text-sky-100 hover:border-sky-400/60 hover:bg-sky-950/50'
        }`}
        onClick={() => {
          close?.();
          setActiveTab('python_course');
        }}
      >
        <Terminal className="size-5 shrink-0 text-sky-400" aria-hidden="true" />
        <span className="flex flex-col min-w-0">
          <strong className="text-xs leading-tight">
            {isEn ? 'Python Course' : 'Kurs Python'}
          </strong>
          <span className="text-[10px] text-sky-300/90">
            {isEn ? 'Standalone · 18 lessons' : 'Osobny kurs · 18 lekcji'}
          </span>
        </span>
      </button>
    </div>
  );
}
export function ReleaseBell({ onOpen }: { onOpen: () => void }) {
  const { language, setActiveTab } = useApp();
  const en = language === 'en';
  const { items, unread, mark } = useContext(Context);
  const [open, toggle] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    toggle(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!box.current?.contains(e.target as Node)) toggle(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  const title = en ? 'What’s new' : 'Co nowego w FSDA?';
  return (
    <div ref={box}>
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-label={title + ' · ' + unread.length + (en ? ' unread' : ' nieprzeczytanych')}
        className="relative grid size-9 place-items-center text-slate-300 rounded-lg hover:bg-slate-800"
        onClick={() => {
          if (!open) onOpen();
          toggle(!open);
        }}
      >
        <Bell className="size-5" />
        {unread.length > 0 && (
          <span className="absolute right-0 top-0 min-w-4 bg-indigo-600 rounded-full text-white font-bold text-[10px]">
            {unread.length}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label={title}
          className="absolute right-2 sm:right-6 top-full z-50 w-[min(23rem,calc(100vw-1rem))] max-h-[70dvh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-xl text-slate-100 p-4"
        >
          <div className="flex items-center justify-between">
            <strong>{title}</strong>
            <button type="button" className="p-2" onClick={close} aria-label={en ? 'Close' : 'Zamknij'}>
              <X size={16} />
            </button>
          </div>
          {!items.length && (
            <p className="text-sm">{en ? 'No recent updates' : 'Brak nowych aktualizacji'}</p>
          )}
          {items.map((a) => (
            <article key={a.id} className="py-3 border-t border-slate-700 break-words">
              <h3 className="text-sm font-bold">{a.title}</h3>
              <p className="text-xs text-slate-300 my-2 whitespace-pre-wrap">{a.content}</p>
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  className="font-bold text-indigo-300 py-2"
                  onClick={() => {
                    close();
                    setActiveTab(a.release.target);
                  }}
                >
                  {en ? 'Explore' : 'Zobacz'} →
                </button>
                {unread.includes(a) ? (
                  <button type="button" className="py-2 text-slate-300" onClick={() => mark([a.id])}>
                    {en ? 'Mark as read' : 'Oznacz jako przeczytane'}
                  </button>
                ) : (
                  <Check size={15} />
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
export function Readers({ id }: { id: string }) {
  const { language } = useApp();
  const [value, setValue] = useState('');
  return (
    <button
      type="button"
      className="text-xs text-indigo-300 py-2"
      onClick={async () => {
        setValue('…');
        try {
          setValue(String((await getCountFromServer(receipts(id))).data().count));
        } catch {
          setValue(language === 'en' ? 'Unavailable' : 'Brak danych');
        }
      }}
    >
      {language === 'en' ? 'Check unique readers' : 'Sprawdź liczbę czytelników'} {value}
    </button>
  );
}
