import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import type { ComponentType, ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { listSources, readSource } from './test-utils/cascade';
import { createOrderCheck } from './test-utils/styleOrder';

/* Banner's close button was 24px in Storybook and 36px on the docs site. Banner and Button both set
   its size with rules that count the same, so the file that came last won. This draws every story,
   and looks for two files that do that to the same part. To fix one, write the class twice in the
   rule that should win: `.superui-banner .superui-banner__close.superui-banner__close`. */

type Draw = (args: object, context: object) => ReactElement;

interface Story {
  args?: object;
  argTypes?: Record<string, { action?: string }>;
  render?: Draw;
  component?: ComponentType;
  decorators?: Array<(Inner: ComponentType, context: object) => ReactElement>;
}

/* Vite fills this in. The stories are outside this package, so they aren't imported by name. */
const stories = (import.meta as unknown as {
  glob: (path: string) => Record<string, () => Promise<Record<string, Story>>>;
}).glob('../../../apps/storybook/src/*.stories.tsx');

const styles = listSources().filter((path) => path.endsWith('.css'));
const findClashes = createOrderCheck(Object.fromEntries(styles.map((path) => [path, readSource(path)])));

function getStory({ default: meta, ...all }: Record<string, Story>, name: string): ComponentType {
  const story = all[name];
  /* Storybook fills these in too. Without onClose, some parts have no close button. */
  const actions = Object.entries(meta.argTypes ?? {}).flatMap(([prop, { action }]) => (action ? [[prop, () => {}]] : []));
  const context = { args: { ...Object.fromEntries(actions), ...meta.args, ...story.args }, globals: {} };
  const draw = story.render ?? meta.render;
  const Plain: ComponentType = () =>
    draw ? draw(context.args, context) : createElement(meta.component as ComponentType, context.args);
  return [...(story.decorators ?? []), ...(meta.decorators ?? [])].reduce<ComponentType>(
    (Inner, decorate) => () => decorate(Inner, context),
    Plain
  );
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

it('has stories to look at', () => {
  expect(Object.keys(stories).length).toBeGreaterThan(100);
});

describe('no style depends on the order of the stylesheets', () => {
  it.each(Object.entries(stories))('in %s', async (_, load) => {
    const file = await load();
    const found = new Set<string>();
    const look = () => findClashes(document.body).forEach((clash) => found.add(clash));

    for (const name of Object.keys(file).filter((key) => key !== 'default')) {
      render(createElement(getStory(file, name)));
      await act(async () => {});
      look();
      /* Opens what is closed, such as a menu or a dialog. */
      for (const control of [...document.querySelectorAll('button, input, [role="combobox"]')].slice(0, 6)) {
        await act(async () => {
          fireEvent.focus(control);
          fireEvent.click(control);
        });
        look();
      }
      cleanup();
      document.body.innerHTML = '';
    }

    expect([...found]).toEqual([]);
  }, 60000);
});
