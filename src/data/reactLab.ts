import type { InteractiveExercise } from '../types';

// The starter and reference differ only at the editable expression.
const drills: Record<string, [string, string, string, string, string, string[]]> = {
  'react-1': [
    'Zwiększaj licznik o 1 po każdym kliknięciu.',
    'Increment by one on each click.',
    'const [n,setN] = React.useState(0);',
    'setN(n + 1)',
    'n',
    ['0', '1', '2'],
  ],
  'react-2': [
    'Synchronizuj podwojony wynik w efekcie po każdej zmianie n. Popraw zależności.',
    'Sync the doubled result after each change of n. Fix the effect dependencies.',
    'const [n,setN] = React.useState(1);\n  const [total,setTotal] = React.useState(0);\n  React.useEffect(() => { setTotal(n * 2); }, §);',
    'setN(n + 1)',
    'total',
    ['2', '4', '6'],
  ],
  'react-3': [
    'Wyślij akcję add do reduktora koszyka.',
    'Dispatch the add action to the cart reducer.',
    'const [n,dispatch] = React.useReducer((s,a) => a === "add" ? s+1 : s, 0);',
    'dispatch("add")',
    'n',
    ['0', '1', '2'],
  ],
  'react-4': [
    'Ukryj ukończone zadania. Kolejne kliknięcie przywraca listę.',
    'Hide completed tasks. Click again to restore the list.',
    'const [hide,setHide] = React.useState(false);\n  const rows = [{id:"A",done:true},{id:"B",done:false}];',
    'setHide(!hide)',
    'rows.filter(r => !hide || !r.done).map(r => <span key={r.id}>{r.id}</span>)',
    ['AB', 'B', 'AB'],
  ],
  'react-5': [
    'Wyczyść kontrolowane pole #name po kliknięciu.',
    'Clear the controlled #name input on click.',
    'const [name,setName] = React.useState("Ada");',
    'setName("")',
    'name',
    ['Ada', '', ''],
  ],
  'react-6': [
    'Użyj funkcji toggle zwróconej przez własny hook.',
    'Use toggle returned by the custom hook.',
    'const [on,toggle] = useToggle();',
    'toggle()',
    'on ? "ON" : "OFF"',
    ['OFF', 'ON', 'OFF'],
  ],
  'react-7': [
    'Zmień lokalną trasę z / na /docs i z powrotem bez przeładowania.',
    'Toggle the local route between / and /docs without reloading.',
    'const [path,go] = React.useState("/");',
    'go(path === "/" ? "/docs" : "/")',
    'path === "/" ? "Home" : "Docs"',
    ['Home', 'Docs', 'Home'],
  ],
};

export function reactLab(id: string, en: boolean): InteractiveExercise | undefined {
  if (!Object.hasOwn(drills, id)) return;
  const [pl, english, state, action, view, expected] = drills[id];
  const hook =
    id === 'react-6'
      ? 'function useToggle() {\n  const [on,set] = React.useState(false);\n  return [on, () => set(!on)] as const;\n}\n'
      : '';
  const input =
    id === 'react-5' ? '<input id="name" value={name} onInput={e=>setName(e.currentTarget.value)} />' : '';
  const code = (fixed: boolean) => ({
    html: '<div id="root"></div>',
    css: '',
    js:
      hook +
      'function App() {\n  ' +
      state.replace('§', fixed ? '[n]' : '[]') +
      '\n  return <section>\n    ' +
      input +
      '\n    <output id="out">{' +
      view +
      '}</output>\n    <button id="go" onClick={()=>{' +
      (fixed || id === 'react-2' ? action : '/* TODO */') +
      '}}>Go</button>\n  </section>;\n}',
  });
  const task = en ? english : pl;
  const description =
    (en ? 'Output before and after two clicks' : 'Wynik przed i po dwóch kliknięciach') +
    ' · ' +
    expected.map((s) => s || '∅').join(' → ');
  return {
    id: 'lab-' + id,
    title: en ? 'React practice' : 'Trening React',
    task,
    instructions: task,
    hints: [description],
    runtimeMode: 'react-tsx',
    starterCode: code(false),
    solutionCode: code(true),
    rules: [
      {
        id: 'click',
        ruleType: 'react_render_assert',
        description,
        target: `(() => {
        const get = id => __document.getElementById(id);
        return ${JSON.stringify(expected)}.every((value,i) => {
          if(i) get("go").click();
          return get("out").textContent === value ${input ? '&& get("name").value === value' : ''};
        });
      })()`,
      },
    ],
  };
}
