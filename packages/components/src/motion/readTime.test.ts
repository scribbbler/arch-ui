import { afterEach, describe, expect, it } from 'vitest';
import { readTime } from './readTime';

const element = document.body.appendChild(document.createElement('div'));
afterEach(() => element.removeAttribute('style'));

describe('readTime', () => {
  it.each([
    ['300ms', 300],
    [' 0.5s', 500],
    ['.2s', 200],
    ['0ms', 0],
    ['0', 0],
  ])('reads %s as %d milliseconds', (value, expected) => {
    element.style.setProperty('--motion-semantic-delay-short', value);
    expect(readTime(element, '--motion-semantic-delay-short')).toBe(expected);
  });

  it('gives 0 when the token is missing', () => {
    expect(readTime(element, '--motion-semantic-delay-short')).toBe(0);
  });
});
