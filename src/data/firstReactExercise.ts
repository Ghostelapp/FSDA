import type { InteractiveExercise } from '../types';

export const FIRST_REACT_EXERCISE_VERSION = 1;

const exerciseId = 'ex-react-1';
const mount = '<div id="root"></div>';

// Keep the exercise ID so existing completions and rewards still identify the same lesson.
// A saved JavaScript draft continues to use the original exercise.
export function firstReactExercise(
  original: InteractiveExercise,
  en: boolean,
  draft?: InteractiveExercise['starterCode'],
): InteractiveExercise {
  if (original.id !== exerciseId || (draft && draft.html.trim() !== mount)) return original;

  const title = en ? 'Render a task and update its counter' : 'Wyświetl zadanie i zmień licznik';
  const task = en ? 'In TaskCard, replace the fixed heading with {title}. Then use setCount in the click handler to increase the counter by one.'
    : 'W TaskCard zastąp stały tekst nagłówka przez {title}. Potem w obsłudze kliknięcia użyj setCount, żeby zwiększyć licznik o jeden.';
  const starterCode = {
    html: mount,
    css: '',
    js: `function TaskCard({ title }) {
  const [count, setCount] = React.useState(0);
  return (
    <article>
      <h2>Task</h2>
      <output id="count">{count}</output>
      <button id="add" onClick={() => {
        // TODO
      }}>+1</button>
    </article>
  );
}

function App() {
  return <TaskCard title="TaskFlow" />;
}`,
  };
  return {
    ...original,
    title,
    instructions: task,
    task,
    runtimeMode: 'react-tsx',
    difficulty: 'beginner',
    starterCode,
    solutionCode: { ...starterCode, js: starterCode.js.replace('>Task</h2>', '>{title}</h2>')
      .replace('// TODO', 'setCount(previous => previous + 1);') },
    hints: [en ? 'Put {title} between the opening and closing h2 tags.'
      : 'Wstaw {title} między otwarciem i zamknięciem h2.',
    en ? 'In the handler, call setCount(previous => previous + 1).' : 'W obsłudze przycisku wywołaj setCount(previous => previous + 1).'],
    rules: [
      { id: 'heading', description: en ? 'The component renders the title passed in props' : 'Komponent wyświetla tytuł przekazany w propsach',
        ruleType: 'react_render_assert',
        target: '(() => { const root = __document.getElementById("root"); const render = ReactDOM.createRoot(root); const initial = root.querySelector("h2")?.textContent; render.render(React.createElement(TaskCard, { title: "Practice" })); const updated = root.querySelector("h2")?.textContent; render.render(React.createElement(App)); return initial === "TaskFlow" && updated === "Practice"; })()',
      },
      { id: 'counter', description: en ? 'Two clicks increase the counter from 0 to 2' : 'Dwa kliknięcia zwiększają licznik od 0 do 2',
        ruleType: 'react_render_assert',
        target: '(() => { const read = () => __document.getElementById("count")?.textContent; const b = __document.getElementById("add"); if (!b || read() !== "0") return false; b.click(); if (read() !== "1") return false; b.click(); return read() === "2"; })()',
      },
    ],
  };
}
