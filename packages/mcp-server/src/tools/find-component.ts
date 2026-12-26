import { getComponents, getParts, type ComponentManifest } from '../data.js';
import { everydayWords } from '../everyday-words.js';

export const definition = {
  name: 'find_component',
  description: 'Find components matching a user intent or description. Returns ranked matches.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      intent: { type: 'string', description: 'What you want to accomplish (e.g. "show a loading state", "collect user input").' },
    },
    required: ['intent'],
  },
};

/** Words that say nothing about a component. */
const SMALL_WORDS = new Set(
  'a an and are at be by can do for from how i in is it its me my of on or our so some that the their them they this to want we when which with you your'.split(' '),
);

/** How much a word counts, by where it is found. */
const WEIGHTS = { name: 1, everyday: 0.8, description: 0.4, usage: 0.15 };
const EXACT = { name: 1, part: 0.98, everyday: 0.95 };
/** Everything that isn't exact stays below this. */
const MOST = 0.9;

/** "Deleting", "deletes" and "delete" are the same word here. */
const stem = (word: string) => word.replace(/(?<=\w{3})(ing|ed|es|s|e)$/, '');

/** "DatePicker" and "date picker" both give date, picker. */
const toWords = (text: string): string[] =>
  (text.replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

const withoutSmallWords = (words: string[]) => {
  const rest = words.filter((word) => !SMALL_WORDS.has(word));
  return rest.length ? rest : words;
};

const toStems = (text: string) => toWords(text).map(stem);

/** Spaces, hyphens and endings don't matter: "pop-ups" is "popup". */
function isSame(words: string[], text: string): boolean {
  const others = withoutSmallWords(toWords(text));
  return (
    words.join('') === others.join('') || words.map(stem).join('') === others.map(stem).join('')
  );
}

function describe(manifest: ComponentManifest) {
  const everyday = everydayWords[manifest.name] ?? [];
  return {
    manifest,
    parts: Object.keys(getParts(manifest)),
    everyday,
    stems: {
      name: new Set(toStems(manifest.name)),
      everyday: new Set(everyday.flatMap(toStems)),
      description: new Set(toStems(`${manifest.description} ${manifest.category ?? ''}`)),
      usage: new Set((manifest.usage?.do ?? []).flatMap(toStems)),
    },
  };
}

type Described = ReturnType<typeof describe>;

/** How well one component fits, from 0 to 1. Only an exact name gives 1. */
function score(component: Described, terms: string[], rarity: Map<string, number>): number {
  const { manifest, parts, everyday, stems } = component;
  if (isSame(terms, manifest.name)) return EXACT.name;
  if (parts.some((part) => isSame(terms, part))) return EXACT.part;
  if (everyday.some((phrase) => isSame(terms, phrase))) return EXACT.everyday;

  let found = 0;
  let total = 0;
  for (const term of terms) {
    const weight = rarity.get(term) ?? 1;
    total += weight;
    const places = (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).filter((place) =>
      stems[place].has(stem(term)),
    );
    found += weight * Math.max(0, ...places.map((place) => WEIGHTS[place]));
  }

  /* A name or an everyday phrase inside a longer question: "show a date picker". */
  let phrase = 0;
  for (let start = 0; start < terms.length; start++) {
    for (let end = start + 1; end <= terms.length; end++) {
      const words = terms.slice(start, end);
      const share = (end - start) / terms.length;
      if (isSame(words, manifest.name)) phrase = Math.max(phrase, share);
      else if (everyday.some((name) => isSame(words, name))) phrase = Math.max(phrase, share * WEIGHTS.everyday);
    }
  }

  return MOST * (0.6 * (found / total) + 0.4 * phrase);
}

export function handler({ intent }: { intent: string }): object {
  const components = Object.values(getComponents()).map(describe);
  const terms = withoutSmallWords(toWords(intent));

  /* A word that is in many manifests, such as "show", says little. */
  const rarity = new Map(
    terms.map((term) => {
      const count = components.filter(({ stems }) =>
        Object.values(stems).some((place) => place.has(stem(term))),
      ).length;
      return [term, Math.log(1 + components.length / (1 + count))];
    }),
  );

  const matches = components
    .map((component) => ({
      name: component.manifest.name,
      description: component.manifest.description,
      category: component.manifest.category ?? 'uncategorised',
      status: component.manifest.status ?? 'unknown',
      confidence: terms.length ? Math.round(score(component, terms, rarity) * 100) / 100 : 0,
    }))
    .filter(({ confidence }) => confidence > 0)
    .sort((a, b) => b.confidence - a.confidence || a.name.localeCompare(b.name))
    .slice(0, 10);

  if (matches.length === 0) {
    return { matches: [], suggestion: 'No components matched. Try broader terms.' };
  }

  return { matches };
}
