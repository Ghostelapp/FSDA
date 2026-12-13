import { parseFragment, type DefaultTreeAdapterTypes } from 'parse5';

type Element = DefaultTreeAdapterTypes.Element;
type Parent = DefaultTreeAdapterTypes.ParentNode;

function elements(parent: Parent, tag: string): Element[] {
  return parent.childNodes.filter((node): node is Element => 'tagName' in node && node.tagName === tag);
}

function hasText(parent: Parent): boolean {
  return parent.childNodes.some(node =>
    ('value' in node && node.value.trim().length > 0) ||
    ('childNodes' in node && hasText(node))
  );
}

function findTables(parent: Parent): Element[] {
  return parent.childNodes.flatMap(node =>
    !('tagName' in node) ? [] : node.tagName === 'table' ? [node] : findTables(node)
  );
}

function hasTwoCells(row: Element, tag: string): boolean {
  const cells = elements(row, tag);
  return cells.length === 2 && cells.every(hasText);
}

export function hasLessonTableStructure(html: string): boolean {
  const fragment = parseFragment(html, { sourceCodeLocationInfo: true });
  const tables = findTables(fragment);
  return tables.some(table =>
    elements(table, 'thead').some(head => elements(head, 'tr').some(row => hasTwoCells(row, 'th'))) &&
    elements(table, 'tbody').some(body =>
      Boolean(body.sourceCodeLocation?.startTag) &&
      elements(body, 'tr').some(row => hasTwoCells(row, 'td'))
    )
  );
}

export function hasResponsiveStack(css: string): boolean {
  const media = /@media\s*\(\s*min-width\s*:\s*768px\s*\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/gi;
  const stack = (value: string) => new RegExp(
    '(?:^|})\\s*\\.stack-container\\s*\\{[^{}]*\\bflex-direction\\s*:\\s*' + value + '\\s*(?:;|})',
    'i'
  );
  const queryBlocks = [...css.matchAll(media)];
  const base = css.replace(/@[^{}]*\{(?:[^{}]|\{[^{}]*\})*\}/g, '');
  return stack('column').test(base) && queryBlocks.some(match => stack('row').test(match[1]));
}

// An attribute on an unrelated element (including the starter markup)
// must not satisfy the task. Reuse parse5 in the browser and in Functions.
export function checkLessonMarkup(id: string, html: string, en: boolean): string | undefined {
  function find(parent: Parent, tag: string): Element[] {
    const matches: Element[] = [];
    const stack: Parent[] = [parent];
    while (stack.length) {
      for (const child of stack.pop()!.childNodes) {
        if (!('tagName' in child)) continue;
        if (child.tagName === tag) matches.push(child);
        stack.push(child);
      }
    }
    return matches;
  }
  const attr = (node: Element, name: string) => node.attrs.find(a => a.name === name)?.value.trim();
  const root = parseFragment(html);
  switch (id) {
    case 'ex-html-text':
      if (!find(root, 'p').some(p => find(p, 'strong').some(hasText)))
        return en ? 'Emphasize text inside the paragraph.' : 'Umieść tekst w <strong> wewnątrz akapitu.';
      break;
    case 'ex-html-lists':
      if (!find(root, 'a').some(a => attr(a, 'href') && hasText(a)))
        return en ? 'Add link text and href to the same anchor.' : 'Dodaj tekst i href do tego samego linku.';
      break;
    case 'ex-html-11': {
      const links = find(root, 'a');
      if (!links.some(a => attr(a, 'target')?.toLowerCase() === '_blank' && /^https?:\/\/(?:www\.)?github\.com(?:\/|$)/i.test(attr(a, 'href') || '')) ||
          !links.some(a => /^mailto:.+@.+/i.test(attr(a, 'href') || '')))
        return en ? 'Open GitHub in a new tab and add a separate mailto link.' : 'Otwórz GitHub w nowej karcie i dodaj osobny link mailto.';
      break;
    }
    case 'ex-html-4':
      if (!find(root, 'img').some(img => attr(img, 'src') && attr(img, 'alt')))
        return en ? 'Give the banner both src and descriptive alt text.' : 'Dodaj do banera adres src i opis alt.';
      break;
    case 'ex-html-3':
      if (!find(root, 'form').some(form =>
        find(form, 'input').some(i => attr(i, 'type')?.toLowerCase() === 'email' && attr(i, 'required') !== undefined) &&
        find(form, 'button').some(b => ['submit', undefined].includes(attr(b, 'type')?.toLowerCase()))))
        return en ? 'Put the required email input and submit button inside one form.' : 'W jednym formularzu umieść wymagane pole e-mail i przycisk wysyłania.';
      break;
    case 'ex-html-6':
      if (!find(root, 'video').some(v => attr(v, 'controls') !== undefined))
        return en ? 'Add controls to the video itself.' : 'Dodaj controls bezpośrednio do elementu video.';
      break;
    case 'ex-html-5':
      if (!find(root, 'button').some(b => attr(b, 'aria-label')))
        return en ? 'Label the button with aria-label.' : 'Dodaj aria-label do przycisku.';
  }
}
