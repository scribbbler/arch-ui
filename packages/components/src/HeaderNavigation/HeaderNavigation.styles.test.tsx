import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { readSource } from '../test-utils/cascade';
import { HeaderNavigation, HeaderNavigationLeft } from './HeaderNavigation';

/**
 * Style regression tests. The links are plain <a> elements, which the shared
 * style resolver doesn't support, so this reads their rules directly.
 */

/** Returns the rules in HeaderNavigation.css that apply to an element at rest. */
function getRules(element: Element): CSSStyleRule[] {
  const sheet = document.createElement('style');
  sheet.textContent = readSource('HeaderNavigation/HeaderNavigation.css');
  document.head.append(sheet);
  const rules = Array.from(sheet.sheet?.cssRules ?? []) as CSSStyleRule[];
  sheet.remove();
  return rules.filter(
    ({ selectorText }) =>
      !/:hover|:focus-visible/.test(selectorText) && element.matches(selectorText)
  );
}

function renderLink() {
  render(
    <HeaderNavigation>
      <HeaderNavigationLeft>
        <a href="#home">Home</a>
      </HeaderNavigationLeft>
    </HeaderNavigation>
  );
  return screen.getByRole('link');
}

describe('HeaderNavigation styles', () => {
  it('gives plain links the text color of the header, without an underline', () => {
    const rules = getRules(renderLink());
    expect(rules.map(({ style }) => style.color)).toEqual(['inherit']);
    expect(rules.map(({ style }) => style.textDecoration)).toEqual(['none']);
  });

  it('sets the header text color and side padding', () => {
    renderLink();
    const nav = screen.getByRole('navigation');
    const styles = getRules(nav).map(({ style }) => style);
    expect(styles.map(({ color }) => color).filter(Boolean)).toEqual(['var(--color-text-default)']);
    expect(styles.find(({ color }) => color)?.getPropertyValue('padding-inline')).toBe('var(--header-navigation-padding-x)');
  });

  it('has styles only for the classes it uses', () => {
    const classNames = readSource('HeaderNavigation/HeaderNavigation.css').match(/superui-[\w-]+/g);
    const component = readSource('HeaderNavigation/HeaderNavigation.tsx');
    expect([...new Set(classNames)].filter((name) => !component.includes(`'${name}'`))).toEqual([]);
  });

  it('keeps the link rules weaker than any class, so styled links keep their look', () => {
    getRules(renderLink()).forEach(({ selectorText }) => {
      expect(selectorText.replace(/:where\([^)]*\)/g, '')).not.toMatch(/[.:#[]/);
    });
  });

  it('keeps clear space between links', () => {
    renderLink();
    const [style] = getRules(document.querySelector('.superui-header-navigation__left') as Element).map(({ style }) => style);
    expect(style.getPropertyValue('gap')).toBe('var(--spacing-component-small) var(--spacing-component-xlarge)');
    expect(style.getPropertyValue('flex-wrap')).toBe('wrap');
  });
});
