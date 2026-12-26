import { resolve } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

/* The tests don't check types, so an example that uses a prop without a type still passes them. */
it.each(['Datepicker', 'Timepicker', 'TimezonePicker'])('%s has a type for the id that a label points at', (name) => {
  const path = resolve(import.meta.dirname, name, `${name}.tsx`);
  const program = ts.createProgram([path], { noResolve: true, noLib: true, jsx: ts.JsxEmit.Preserve });
  const props = program.getSourceFile(path)?.statements.find(
    (node) => ts.isInterfaceDeclaration(node) && node.name.text === `${name}Props`
  ) as ts.InterfaceDeclaration;
  expect(program.getTypeChecker().getTypeAtLocation(props).getProperty('id')).toBeDefined();
});
