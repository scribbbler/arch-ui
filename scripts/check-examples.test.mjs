import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkAgentFiles, findWords } from './check-examples.mjs';

const words = (text) => findWords(text).map(({ word }) => word.toLowerCase());

test('finds the old words in text, in names and in links', () => {
  assert.deepEqual(words("<Tag>Raku</Tag>\nconst clayOptions = [];\nhref='/kiln'"), ['raku', 'clay', 'kiln']);
  assert.deepEqual(words('Ask the studio helper'), ['studio']);
  assert.deepEqual(words('celadon-cup.jpg'), ['celadon']);
  assert.deepEqual(words('Two bowls, handbuilding, kilnstreet'), ['bowls', 'handbuilding', 'kilnstreet']);
  assert.deepEqual(findWords('Orders\nGlazes'), [{ line: 2, word: 'Glazes' }]);
});

test('finds a wheel people book, not one they turn', () => {
  assert.equal(words('We hold your wheel').length, 1);
  assert.equal(words('<Tile value="wheel" label="Wheel" />').length > 0, true);
  assert.deepEqual(words('appearance="wheel" with a mouse wheel and onWheel, a WheelEvent'), []);
});

test('leaves real words alone', () => {
  assert.deepEqual(words('Open Storybook in Visual Studio Code. tokens-studio.json. A potential spot, claypool, throws an error.'), []);
});

test('looks through the generated files for AI agents', () => {
  assert.deepEqual(checkAgentFiles({ 'llms/Table.txt': 'Table\n\nFilter by Kiln' }), ['generated llms/Table.txt:3  Kiln']);
  assert.deepEqual(checkAgentFiles(), []);
});
