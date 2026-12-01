import ts from 'typescript-exercise';

export type ExhaustivenessResult = 'passed' | 'invalid_types' | 'missing_state' | 'incomplete_check' | 'unavailable';

export function checkStateExhaustiveness(source: string, libraries: Record<string, string>): ExhaustivenessResult {
  const file = 'exercise.ts';
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    noResolve: true,
    types: [],
    skipLibCheck: true,
  };
  const parse = (name: string, text: string) => ts.createSourceFile(name, text, ts.ScriptTarget.ESNext, true);
  const exercise = parse(file, source);
  const state = exercise.statements.find(
    (statement): statement is ts.TypeAliasDeclaration => ts.isTypeAliasDeclaration(statement) && statement.name.text === 'State',
  );
  if (!state || !ts.isUnionTypeNode(state.type)) return 'missing_state';
  const libraryFiles = Object.entries(libraries).map(([name, text]) => parse(name, text));
  const definitions = new Map(libraryFiles.map(definition => [definition.fileName, definition]));

  function diagnostics(studentFile: ts.SourceFile) {
    const lookup = (name: string) => name === file ? studentFile : definitions.get(name);
    const host: ts.CompilerHost = {
      getSourceFile: lookup,
      getDefaultLibFileName: () => 'lib.es5.d.ts',
      getCurrentDirectory: () => '',
      getCanonicalFileName: name => name,
      getNewLine: () => '\n',
      useCaseSensitiveFileNames: () => true,
      fileExists: name => Boolean(lookup(name)),
      readFile: name => lookup(name)?.text,
      writeFile: () => {},
    };
    const program = ts.createProgram([file, ...definitions.keys()], options, host);
    return ts.getPreEmitDiagnostics(program);
  }

  if (diagnostics(exercise).length) return 'invalid_types';

  // Keep the learner's implementation intact and add an unhandled State variant.
  const end = state.type.end;
  const amended = parse(file, source.slice(0, end) + " | { status: '__fsda_new_status' }" + source.slice(end));
  const issues = diagnostics(amended);
  const detectsNewStatus = issues.some(issue => {
    const message = ts.flattenDiagnosticMessageText(issue.messageText, '\n');
    return issue.file?.fileName === file && (
      ([2322, 2345, 1360].includes(issue.code) && message.includes("type 'never'"))
      || issue.code === 2366
    );
  });
  return detectsNewStatus ? 'passed' : 'incomplete_check';
}
