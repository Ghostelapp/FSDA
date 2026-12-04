import { useState } from 'react';

export function CourseFormDemo({ isEn, onStart }: {isEn: boolean; onStart: () => void}) {
  const [title, setTitle] = useState('');
  const [courses, setCourses] = useState(['React + TypeScript']);
  const [status, setStatus] = useState<400 | 201 | null>(null);
  return <section className="rounded-2xl border border-teal-700/60 bg-slate-950 p-4 sm:p-6">
    <h2 className="text-xl font-bold text-white">{isEn ? 'Build a form that adds a course' : 'Zbuduj formularz dodawania kursu'}</h2>
    <p className="my-3 text-sm text-slate-300">{isEn ? 'Try saving an empty title. Then enter at least three characters and watch the list update.' : 'Spróbuj zapisać pusty tytuł. Potem wpisz co najmniej trzy znaki i sprawdź, jak zmienia się lista.'}</p>
    <form className="rounded-xl bg-slate-900 p-4" onSubmit={event => {
      event.preventDefault();
      const value = title.trim();
      if (value.length < 3) { setStatus(400); return; }
      setCourses(previous => [...previous, value]);
      setTitle('');
      setStatus(201);
    }}>
      <label className="block text-sm font-semibold text-slate-100" htmlFor="demo-course-title">{isEn ? 'Course title' : 'Tytuł kursu'}</label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-950 px-3 text-white" id="demo-course-title" value={title} aria-describedby="demo-course-status" aria-invalid={status === 400} onChange={event => { setTitle(event.target.value); setStatus(null); }} />
        <button className="min-h-11 rounded-lg bg-teal-300 px-4 font-bold text-slate-950">{isEn ? 'Save' : 'Zapisz'}</button>
      </div>
      <p id="demo-course-status" role="status" className="mt-2 text-sm text-slate-200">{status === 400 ? (isEn ? '400 · Enter at least three characters.' : '400 · Wpisz przynajmniej trzy znaki.') : status === 201 ? (isEn ? '201 · Course added.' : '201 · Kurs dodany.') : ''}</p>
      <ul className="mt-2 list-inside list-disc break-words text-sm text-slate-200">{courses.map((course,i) => <li key={i}>{course}</li>)}</ul>
    </form>
    <button className="mt-3 min-h-11 rounded-lg border border-teal-500 px-4 font-semibold text-teal-200" onClick={onStart}>{isEn ? 'Open the code workshop' : 'Otwórz warsztat kodu'} →</button>
  </section>;
}
