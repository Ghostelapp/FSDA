import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { auth, db } from '../firebase';

const categories = { account: ['Konto', 'Account'], lesson: ['Treść lekcji', 'Lesson content'], technical: ['Problem techniczny', 'Technical issue'], other: ['Inna sprawa', 'Other'] };
const statuses = { open: ['Otwarte', 'Open'], answered: ['Odpowiedź supportu', 'Support replied'], closed: ['Zamknięte', 'Closed'] };
type Status = keyof typeof statuses;
type Ticket = { id: string; subject: string; body: string; category: keyof typeof categories; status: Status; updatedAt: Timestamp | null; createdAt: Timestamp | null };
type Reply = { id: string; body: string; staff: boolean; createdAt: Timestamp | null };
const input = 'mt-1 block w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100';
const button = 'rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50';
const tickets = collection(db, 'supportTickets');

export function SupportDesk({ en, staff = false, onLogin }: { en: boolean; staff?: boolean; onLogin?: () => void }) {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  useEffect(() => onAuthStateChanged(auth, user => setUid(user?.uid ?? null)), []);
  if (uid === undefined) return <p role="status">{en ? 'Loading account…' : 'Wczytywanie konta…'}</p>;
  if (!uid) return <div className="space-y-3">
    <p>{en ? 'Sign in to send a ticket and follow the conversation here.' : 'Zaloguj się, żeby wysłać zgłoszenie i śledzić odpowiedzi w tym miejscu.'}</p>
    {onLogin && <button className={button} onClick={onLogin}>{en ? 'Sign in' : 'Zaloguj się'}</button>}
  </div>;
  return <Inbox key={uid + String(staff)} uid={uid} en={en} staff={staff} />;
}

function Inbox({ uid, en, staff }: { uid: string; en: boolean; staff: boolean }) {
  const l = en ? 1 : 0;
  const [rows, setRows] = useState<Ticket[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [readError, setReadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selected, select] = useState('');
  const [filter, setFilter] = useState('all');
  const [compose, setCompose] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<keyof typeof categories>('technical');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    setReadError(false); setLoaded(false);
    const q = staff ? tickets : query(tickets, where('owner', '==', uid));
    return onSnapshot(q, {includeMetadataChanges:true}, snapshot => {
      const records = snapshot.docs.map(d => ({...d.data(), id:d.id} as Ticket));
      setRows(records.sort((a,b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0)));
      setLoaded(true);
    }, () => { setRows([]); setReadError(true); });
  }, [staff, uid, retry]);
  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current || !subject.trim() || !body.trim()) return;
    lock.current = true; setBusy(true); setError(false);
    try {
      const ref = doc(tickets);
      await setDoc(ref, {owner:uid,subject:subject.trim(),body:body.trim(),category,status:'open',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      select(ref.id); setFilter('all'); setCompose(false); setSubject(''); setBody('');
    } catch { setError(true); }
    finally { lock.current = false; setBusy(false); }
  }
  const active = rows.find(row => row.id === selected);
  const visible = rows.filter(row => filter === 'all' || row.status === filter);
  return <section className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">{staff ? (en ? 'Support inbox' : 'Skrzynka supportu') : (en ? 'My tickets' : 'Moje zgłoszenia')}</h2>
      {!staff && !compose && <button className={button} onClick={() => {setCompose(true); setError(false);}}>{en ? 'New ticket' : 'Nowe zgłoszenie'}</button>}
    </div>
    {compose && <form className="space-y-3" onSubmit={create}>
      <label className="block">{en ? 'Category' : 'Kategoria'}<select disabled={busy} className={input} value={category} onChange={e => setCategory(e.target.value as keyof typeof categories)}>{Object.entries(categories).map(([id,title]) => <option key={id} value={id}>{title[l]}</option>)}</select></label>
      <label className="block">{en ? 'Subject' : 'Temat'}<input disabled={busy} required maxLength={120} className={input} value={subject} onChange={e => setSubject(e.target.value)} /></label>
      <label className="block">{en ? 'Describe what happened' : 'Opisz, co się stało'}<textarea disabled={busy} required maxLength={4000} rows={4} className={input} value={body} onChange={e => setBody(e.target.value)} /></label>
      <div className="flex gap-4"><button className={button} disabled={busy || !subject.trim() || !body.trim()}>{busy ? (en ? 'Sending…' : 'Wysyłanie…') : (en ? 'Send ticket' : 'Wyślij zgłoszenie')}</button><button type="button" disabled={busy} onClick={() => setCompose(false)}>{en ? 'Cancel' : 'Anuluj'}</button></div>
      {error && <p role="alert">{en ? 'Sending failed. Your draft is still here.' : 'Wysyłka nie powiodła się. Treść zgłoszenia została w formularzu.'}</p>}
    </form>}
    <label className="block max-w-xs">Status<select value={filter} className={input} onChange={e => {setFilter(e.target.value);select('');}}><option value="all">{en ? 'All' : 'Wszystkie'}</option>{Object.entries(statuses).map(([id,title]) => <option value={id} key={id}>{title[l]}</option>)}</select></label>
    {readError ? <p role="alert">{en ? 'Unable to load tickets.' : 'Nie udało się wczytać zgłoszeń.'} <button className="underline" onClick={() => setRetry(n => n+1)}>{en ? 'Retry' : 'Ponów'}</button></p> : !loaded ? <p role="status">{en ? 'Loading…' : 'Wczytywanie…'}</p> : !visible.length ? <p>{en ? 'No tickets with this status.' : 'Brak zgłoszeń z tym statusem.'}</p> :
    <ul className="max-h-80 overflow-y-auto divide-y divide-slate-700">{visible.map(row => <li key={row.id}><button className="flex w-full flex-wrap justify-between gap-2 py-3 text-left" aria-pressed={selected === row.id} onClick={() => {select(row.id);setCompose(false);}}>
      <span className="break-all font-semibold">{row.subject}</span><span className="text-sm text-indigo-300">{statuses[row.status][l]}</span>
    </button></li>)}</ul>}
    {active && !compose && <Conversation key={active.id} ticket={active} en={en} staff={staff} uid={uid} />}
  </section>;
}

function Conversation({ ticket, en, staff, uid }: { ticket:Ticket; en:boolean; staff:boolean; uid:string }) {
  const l = en ? 1 : 0;
  const [messages, setMessages] = useState<Reply[]>([]);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);
  const [readError, setReadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    setReadError(false);
    return onSnapshot(query(collection(tickets,ticket.id,'messages'),orderBy('createdAt')), {includeMetadataChanges:true}, snap => {
      setMessages(snap.docs.filter(d => !d.metadata.hasPendingWrites).map(d => ({ ...d.data(), id:d.id } as Reply)));
    }, () => setReadError(true));
  }, [ticket.id,retry]);
  async function save(changeStatus: boolean) {
    if (lock.current || (!changeStatus && !reply.trim())) return;
    lock.current = true; setBusy(true); setFailure(false);
    const ref = doc(tickets,ticket.id);
    try {
      if (changeStatus) {
        await updateDoc(ref,{status:ticket.status === 'closed' ? 'open' : 'closed',updatedAt:serverTimestamp()});
      } else {
        const batch = writeBatch(db);
        const message = doc(collection(ref,'messages'));
        batch.set(message,{author:uid,staff,body:reply.trim(),createdAt:serverTimestamp()});
        batch.update(ref,{lastReply:message.id,status:staff ? 'answered' : 'open',updatedAt:serverTimestamp()});
        await batch.commit(); setReply('');
      }
    } catch { setFailure(true); }
    finally { lock.current = false; setBusy(false); }
  }
  const format = (time:Timestamp | null) => time?.toDate().toLocaleString(en ? 'en-GB' : 'pl-PL');
  return <article className="space-y-4 border-t border-slate-700 pt-4">
    <header><p className="text-sm text-slate-400">{categories[ticket.category][l]} · #{ticket.id.slice(-8)} · {format(ticket.createdAt)}</p><h3 className="break-words text-lg font-semibold">{ticket.subject}</h3></header>
    <p className="whitespace-pre-wrap break-words">{ticket.body}</p>
    {messages.map(m => <div key={m.id} className="rounded-lg bg-slate-950 p-3"><p className="text-sm text-indigo-300">{m.staff ? 'Support FSDA' : (en ? 'Student' : 'Kursant')} · {format(m.createdAt)}</p><p className="whitespace-pre-wrap break-words">{m.body}</p></div>)}
    {readError && <p role="alert">{en ? 'Unable to load replies.' : 'Nie udało się wczytać odpowiedzi.'} <button className="underline" onClick={() => setRetry(n => n+1)}>{en ? 'Retry' : 'Ponów'}</button></p>}
    {ticket.status !== 'closed' && <form className="space-y-2" onSubmit={e => {e.preventDefault();void save(false);}}>
      <label className="block">{en ? 'Reply' : 'Odpowiedź'}<textarea disabled={busy} required maxLength={4000} className={input} rows={3} value={reply} onChange={e => setReply(e.target.value)}/></label>
      <button disabled={busy || !reply.trim()} className={button}>{en ? 'Send reply' : 'Wyślij odpowiedź'}</button>
    </form>}
    {staff && <button className="underline" disabled={busy} onClick={() => void save(true)}>{ticket.status === 'closed' ? (en ? 'Reopen ticket' : 'Otwórz ponownie') : (en ? 'Close ticket' : 'Zamknij zgłoszenie')}</button>}
    {failure && <p role="alert">{en ? 'Save failed. Check the ticket status and retry.' : 'Zapis nie powiódł się. Sprawdź status zgłoszenia i ponów próbę.'}</p>}
  </article>;
}
