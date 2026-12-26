import axe from 'axe-core';
import { describeRule, type RuleWords } from './words';

export interface FoundElement {
  element: Element | null;
  /** A selector that finds it. */
  path: string;
  /** What was measured there. */
  detail?: string;
}

export interface Problem extends RuleWords {
  id: string;
  /** False when the check can't tell, and a person has to look. */
  isSure: boolean;
  elements: FoundElement[];
}

export const HOST_ATTRIBUTE = 'data-superui-checker';

/* How many rules run before the page gets a turn. */
const GROUP_SIZE = 12;

/* The slowest rule by far looks at every text. So it takes the texts in parts of this size. */
const TEXT_RULE = 'color-contrast';
const TEXTS_AT_ONCE = 300;

const WEIGHT: Record<string, number> = { critical: 0, serious: 1, moderate: 2, minor: 3 };

/** WCAG 2.2 A and AA, and good practice. Not what is experimental, outdated or AAA. */
export const getRuleIds = () =>
  axe
    .getRules()
    .filter(({ tags }) => !tags.some((tag) => /aaa$|^experimental$|^deprecated$/.test(tag)))
    .map(({ ruleId }) => ruleId);

/** Elements with words of their own. What is inside a shadow root comes along with its host. */
const findTexts = () =>
  Array.from(document.body.querySelectorAll('*')).filter(
    (element) =>
      !element.closest(`[${HOST_ATTRIBUTE}]`) &&
      (element.shadowRoot ||
        Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue?.trim()))
  );

/** How much a text stands out, and how much it has to. */
const describeContrast = ({ any }: axe.NodeResult) => {
  const { contrastRatio, expectedContrastRatio } = (any[0]?.data ?? {}) as { contrastRatio?: number; expectedContrastRatio?: string };
  if (!contrastRatio || !expectedContrastRatio) return undefined;
  return `Now ${contrastRatio} to 1. It needs ${parseFloat(expectedContrastRatio)} to 1.`;
};

const split = <T,>(list: readonly T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, index) => list.slice(index * size, (index + 1) * size));

/**
 * Checks the page a few rules at a time. `pause` runs in between, and stops the check by giving
 * false. Then the result is null. Nothing goes over the network: no preloading, no frames.
 */
export async function checkPage(
  ignore: readonly string[],
  pause: () => Promise<boolean>
): Promise<Problem[] | null> {
  const ids = getRuleIds().filter((id) => !ignore.includes(id));
  const found = new Map<string, Problem & { weight: number }>();

  const add = (rule: axe.Result, isSure: boolean) => {
    const key = `${rule.id} ${isSure}`;
    const problem = found.get(key) ?? {
      ...describeRule(rule),
      id: rule.id,
      isSure,
      weight: (isSure ? 0 : 10) + (WEIGHT[rule.impact ?? 'minor'] ?? 3),
      elements: [],
    };
    found.set(key, problem);
    for (const node of rule.nodes) {
      const element = node.element ?? null;
      if (element && problem.elements.some((other) => other.element === element)) continue;
      problem.elements.push({ element, path: node.target.flat().join(' '), detail: rule.id === TEXT_RULE ? describeContrast(node) : undefined });
    }
  };

  const jobs = [
    ...split(ids.filter((id) => id !== TEXT_RULE), GROUP_SIZE).map((rules) => ({ rules, include: () => [document.documentElement] as Element[] })),
    ...(ids.includes(TEXT_RULE)
      ? split(findTexts(), TEXTS_AT_ONCE).map((texts) => ({ rules: [TEXT_RULE], include: () => texts.filter((text) => text.isConnected) }))
      : []),
  ];

  for (const { rules, include } of jobs) {
    if (!(await pause())) return null;
    const elements = include();
    if (!elements.length) continue;
    const result = await axe.run(
      { include: elements, exclude: [`[${HOST_ATTRIBUTE}]`] } as unknown as axe.ElementContext,
      {
        runOnly: { type: 'rule', values: rules },
        resultTypes: ['violations', 'incomplete'],
        elementRef: true,
        preload: false,
        iframes: false,
      }
    );
    for (const rule of result.violations) add(rule, true);
    for (const rule of result.incomplete) add(rule, false);
  }
  return [...found.values()].sort((a, b) => a.weight - b.weight);
}
