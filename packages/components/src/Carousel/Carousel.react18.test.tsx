// The library supports React 18 and 19, and they treat `inert` differently. The docs app has React 18.
import { createRequire } from 'node:module';
import { expect, it, vi } from 'vitest';

const { load } = vi.hoisted(() => ({
  load: async (id: string) => {
    const { createRequire: create } = await import('node:module');
    const { resolve } = await import('node:path');
    const module = create(resolve('../../apps/docs/package.json'))(id);
    return { ...module, default: module };
  },
}));
vi.mock('react', () => load('react'));
vi.mock('react/jsx-runtime', () => load('react/jsx-runtime'));
vi.mock('react/jsx-dev-runtime', () => load('react/jsx-dev-runtime'));

it('keeps items out of view out of reach in React 18', async () => {
  const React = await import('react');
  const { Carousel } = await import('./Carousel');
  const { createRoot } = createRequire(createRequire(import.meta.url).resolve('../../../../apps/docs/package.json'))('react-dom/client');
  const { act } = createRequire(createRequire(import.meta.url).resolve('../../../../apps/docs/package.json'))('react-dom/test-utils');
  expect(React.version).toMatch(/^18\./);

  /* Three items of 100px in a row of 150px: the third is out of view. */
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const at = this.parentElement?.classList.contains('superui-carousel__track')
      ? Array.from(this.parentElement.children).indexOf(this)
      : -1;
    return at < 0 ? new DOMRect(0, 0, 150, 50) : new DOMRect(at * 100, 0, 100, 50);
  });

  const box = document.body.appendChild(document.createElement('div'));
  const root = createRoot(box);
  act(() =>
    root.render(
      <Carousel label="Reports">
        <button type="button">Sales</button>
        <button type="button">Visits</button>
        <button type="button">Storage</button>
      </Carousel>
    )
  );
  const items = Array.from(box.querySelectorAll('.superui-carousel__item'));
  expect(items.map((item) => item.hasAttribute('inert'))).toEqual([false, false, true]);
  act(() => root.unmount());
});
