/** The parts of the Button file that the homepage shows. */
export const AGENT_EXAMPLE = { component: 'Button', props: ['kind', 'size'], sentences: 2 };

/** The lines under one heading, such as `## Props`. */
const getLines = (text, heading) => (text.split(`\n## ${heading}\n`)[1] ?? '').split('\n\n')[0].split('\n');

/**
 * Cuts a few whole lines out of a file for AI agents, so that the homepage shows the real thing.
 * It stops the build when something it needs is gone.
 */
export function createAgentExample(files, { component, props, sentences } = AGENT_EXAMPLE) {
  const file = `llms/${component}.txt`;
  const text = files[file];
  const need = (value, what) => {
    if (!value || !value.length) throw new Error(`The homepage shows ${what} of ${file}, but it isn't there.`);
    return value;
  };
  const lines = need(text && getLines(text, 'Props'), 'the props');
  const pick = (heading) =>
    need(
      getLines(text, heading)
        .filter((line) => line.startsWith('- '))
        .slice(0, sentences),
      `"${heading}"`,
    );
  return {
    component,
    file,
    props: props.map((name) => {
      const line = need(
        lines.find((item) => item.startsWith(`- ${name}: `)),
        name,
      );
      return {
        name,
        line,
        values: need(
          [...line.split('. ')[0].matchAll(/'([^']+)'/g)].map(([, value]) => value),
          `the values of ${name}`,
        ),
      };
    }),
    do: pick('Do'),
    doNot: pick('Do not'),
  };
}
