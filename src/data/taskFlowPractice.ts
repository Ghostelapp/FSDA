import type { InteractiveExercise, User } from '../types';

const htmlId = 'practice-taskflow-html';
const cssId = 'practice-taskflow-css';
const jsId = 'practice-taskflow-js';

export function taskFlowPractice(lessonId: string, en: boolean, saved: User['savedCode']) {
  const heading = en ? 'My first task' : 'Moje pierwsze zadanie';
  const status = en ? 'To do' : 'Do zrobienia';
  const done = en ? 'Done' : 'Gotowe';
  const html = `<article class="task">\n  <h2>${heading}</h2>\n  <p id="status">${status}</p>\n</article>`;
  const css = '.task {\n  padding: 12px;\n  border-radius: 8px;\n  background: #e0e7ff;\n  color: #172554;\n}';
  const starter = { html, css: '', js: '' };
  const practice = (exercise: InteractiveExercise, step: number, next: string | null) => ({
    exercise: { ...exercise, difficulty: 'beginner' as const }, step, next,
  });

  switch (lessonId) {
    case 'html-7': {
      const task = en ? 'Replace the comment with an h2 heading for your task. Give it your own title.'
        : 'Zastąp komentarz nagłówkiem h2 i wpisz własny tytuł zadania.';
      return practice({
        id: htmlId,
        title: en ? 'Make a task card' : 'Utwórz kartę zadania',
        instructions: task,
        task,
        starterCode: { ...starter, html: html.replace(`<h2>${heading}</h2>`, '<!-- h2 -->') },
        solutionCode: starter,
        hints: [en ? 'Place your title between <h2> and </h2> inside the card.'
          : 'Wpisz swój tytuł między <h2> i </h2> wewnątrz karty.'],
        rules: [{ id: 'heading', description: en ? 'The card contains an h2' : 'Karta zawiera nagłówek h2', ruleType: 'html_tag_exists', target: 'h2' },
        { id: 'card-title', ruleType: 'js_runtime_assert',
          description: en ? 'The task card has a title and a status' : 'Karta zadania zawiera tytuł i status',
          target: '(() => { const card = __document.querySelector(".task"); return Boolean(card && card.querySelector("h2")?.textContent.trim() && card.querySelector("#status")?.textContent.trim()); })()',
        }],
      }, 1, 'css-7');
    }
    case 'css-7': {
      const task = en ? 'Finish the CSS for your task card. Set padding to 12px and border-radius to 8px.'
        : 'Dokończ styl karty zadania. Ustaw padding na 12px i border-radius na 8px.';
      const code = { ...starter, html: saved[htmlId]?.html ?? html, css };
      return practice({
        id: cssId,
        title: en ? 'Style the same card' : 'Ostyluj tę samą kartę',
        instructions: task,
        task,
        starterCode: { ...code, css: css.replace('padding: 12px;\n  border-radius: 8px;', '/* padding, border-radius */') },
        solutionCode: code,
        hints: [en ? 'Add both declarations inside the .task rule.' : 'Dodaj obie właściwości w regule .task.'],
        rules: [
          { id: 'card-padding', description: en ? 'The card has 12px of padding' : 'Odstęp wewnątrz karty wynosi 12px', ruleType: 'css_selector_declaration', target: '.task', param: 'padding: 12px' },
          { id: 'card-radius', description: en ? 'The card corners use an 8px radius' : 'Zaokrąglenie rogów karty wynosi 8px', ruleType: 'css_selector_declaration', target: '.task', param: 'border-radius: 8px' },
        ],
      }, 2, 'js-3');
    }
    case 'js-3': {
      const task = en ? 'Set the status text to "Done" inside the click handler. Then click the button in the preview.'
        : 'Ustaw tekst statusu na „Gotowe” wewnątrz funkcji kliknięcia. Potem kliknij przycisk w podglądzie.';
      const card = saved[htmlId]?.html ?? html;
      const button = `<button type="button" id="finish">${en ? 'Finish' : 'Zakończ'}</button>`;
      const code = { html: `${card}\n${button}`, css: saved[cssId]?.css ?? css,
        js: `const button = document.querySelector("#finish");\nconst statusLabel = document.querySelector("#status");\nstatusLabel.textContent = ${JSON.stringify(status)};\n\nbutton.addEventListener("click", () => {\n  // TODO\n});`,
      };
      return practice({
        id: jsId,
        title: en ? 'Finish the task on click' : 'Zmień status po kliknięciu',
        instructions: task,
        task,
        starterCode: code,
        solutionCode: { ...code, js: code.js.replace('// TODO', `statusLabel.textContent = ${JSON.stringify(done)};`) },
        hints: [en ? 'Assign "Done" to statusLabel.textContent inside the function.'
          : 'Przypisz „Gotowe” do statusLabel.textContent wewnątrz funkcji.'],
        rules: [{ id: 'card-status', ruleType: 'js_runtime_assert',
          description: en ? 'Clicking Finish changes the status' : 'Kliknięcie przycisku zmienia status',
          target: '(() => { const s = __document.querySelector(".task")?.querySelector("#status"); const b = __document.querySelector("#finish"); const complete = () => ["Done", "Gotowe"].includes(s?.textContent.trim() ?? ""); if (!s || !b || complete()) return false; b.click(); return complete(); })()',
        }],
      }, 3, null);
    }
  }
}
