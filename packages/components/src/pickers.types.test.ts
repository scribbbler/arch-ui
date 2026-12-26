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

it('only Datepicker has a wheel', () => {
  const path = resolve(import.meta.dirname, 'Datepicker/DateRangePicker.tsx');
  const program = ts.createProgram([path], { noLib: true, jsx: ts.JsxEmit.Preserve, moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext });
  const getProps = (name: string, file: string) => {
    const source = program.getSourceFile(resolve(import.meta.dirname, 'Datepicker', file));
    const node = source?.statements.find((item) => ts.isInterfaceDeclaration(item) && item.name.text === name) as ts.InterfaceDeclaration;
    return program.getTypeChecker().getTypeAtLocation(node);
  };
  expect(getProps('DatepickerProps', 'Datepicker.tsx').getProperty('appearance')).toBeDefined();
  expect(getProps('DateRangePickerProps', 'DateRangePicker.tsx').getProperty('needsApply')).toBeDefined();
  expect(getProps('DateRangePickerProps', 'DateRangePicker.tsx').getProperty('appearance')).toBeUndefined();
});
