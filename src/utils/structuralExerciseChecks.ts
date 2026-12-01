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
