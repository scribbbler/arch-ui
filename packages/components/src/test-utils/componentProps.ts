import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { readSource } from './cascade';

/* Reads the props of every component from its TypeScript, to compare them with the manifests. */

export interface CodeProp {
  isRequired: boolean;
  /** The words it takes, such as 'small' and 'medium', if its type is a list of words. */
  values: string[];
}

const files = readdirSync(resolve(import.meta.dirname, '..'), { recursive: true })
  .map(String)
  .filter((path: string) => /^[^./][^/]*\/[^./][^/]*\.tsx?$/.test(path) && !/\.test\.|^test-utils/.test(path));

const interfaces = new Map<string, ts.InterfaceDeclaration>();
const aliases = new Map<string, ts.TypeNode>();
for (const path of files) {
  ts.createSourceFile(path, readSource(path), ts.ScriptTarget.Latest, true).forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node)) interfaces.set(node.name.text, node);
    if (ts.isTypeAliasDeclaration(node)) aliases.set(node.name.text, node.type);
  });
}

type Members = Map<string, { isRequired: boolean; type?: ts.TypeNode }>;

const getMember = (member: ts.TypeElement) =>
  ts.isPropertySignature(member) || ts.isMethodSignature(member)
    ? ([[member.name.getText().replace(/['"]/g, ''), { isRequired: !member.questionToken, type: member.type }]] as const)
    : [];

/** The props that a type adds in our own code. Those of React, such as onClick, are left out. */
function getMembers(node: ts.TypeNode | undefined): Members {
  if (!node) return new Map();
  if (ts.isTypeLiteralNode(node)) return new Map(node.members.flatMap(getMember));
  if (ts.isIntersectionTypeNode(node)) return new Map(node.types.flatMap((type) => [...getMembers(type)]));
  if (ts.isParenthesizedTypeNode(node)) return getMembers(node.type);
  if (ts.isUnionTypeNode(node)) {
    /* Needed only when every kind needs it. */
    const kinds = node.types.map(getMembers);
    return new Map(
      kinds.flatMap((kind) =>
        [...kind].map(([name, prop]) => [name, { ...prop, isRequired: kinds.every((other) => other.get(name)?.isRequired) }] as const)
      )
    );
  }
  if (!ts.isTypeReferenceNode(node) && !ts.isExpressionWithTypeArguments(node)) return new Map();
  const name = (ts.isTypeReferenceNode(node) ? node.typeName : node.expression).getText();
  const [first, second] = node.typeArguments ?? [];
  if (name === 'Omit' || name === 'Pick') {
    const chosen = getWords(second);
    return new Map([...getMembers(first)].filter(([prop]) => chosen.includes(prop) === (name === 'Pick')));
  }
  if (name === 'Partial') return new Map([...getMembers(first)].map(([prop, { type }]) => [prop, { isRequired: false, type }]));
  return getNamedMembers(name);
}

function getNamedMembers(name: string): Members {
  const found = interfaces.get(name);
  if (!found) return getMembers(aliases.get(name));
  const parents = found.heritageClauses?.flatMap((clause) => clause.types.flatMap((type) => [...getMembers(type)])) ?? [];
  return new Map([...parents, ...found.members.flatMap(getMember)]);
}

/** `'small' | 'medium'` as a list. Empty for every other type. */
function getWords(node: ts.TypeNode | undefined): string[] {
  if (!node) return [];
  if (ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)) return [node.literal.text];
  if (ts.isUnionTypeNode(node)) return node.types.flatMap(getWords);
  if (ts.isParenthesizedTypeNode(node)) return getWords(node.type);
  if (ts.isTypeReferenceNode(node)) return getWords(aliases.get(node.typeName.getText()));
  if (ts.isIndexedAccessTypeNode(node)) {
    return getWords(getMembers(node.objectType).get(getWords(node.indexType)[0])?.type);
  }
  return [];
}

/** The props of a component by name, such as those of ButtonProps for Button. */
export function getCodeProps(component: string): Record<string, CodeProp> {
  return Object.fromEntries(
    [...getNamedMembers(`${component}Props`)].map(([name, { isRequired, type }]) => [name, { isRequired, values: getWords(type) }])
  );
}
