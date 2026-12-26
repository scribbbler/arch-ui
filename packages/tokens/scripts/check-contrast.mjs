#!/usr/bin/env node
/* eslint-disable no-console -- a command line script */
/**
 * Works out the contrast of every colour pair the components use, in light and dark and for every accent.
 * Reads the token source files, in hex, rgb(), hsl() or oklch(), so it keeps guarding the palette when it changes.
 *
 *   node packages/tokens/scripts/check-contrast.mjs [--tokens DIR] [--all] [--json]
 *
 * Fails (exit 1) when a pair is below its target.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { contrast, distance } from './color.mjs';

const args = process.argv.slice(2);
const dir = args.includes('--tokens') ? args[args.indexOf('--tokens') + 1] : join(import.meta.dirname, '../src');
const flat = (node, path = []) =>
  '$value' in node ? { [path.join('.')]: node.$value } :
  Object.assign({}, ...Object.entries(node).map(([k, v]) => (typeof v === 'object' ? flat(v, [...path, k]) : {})));
const file = (name) => flat(JSON.parse(readFileSync(join(dir, name), 'utf8')));
const list = (name) => readdirSync(join(dir, name)).filter((f) => f.endsWith('.json') && !f.startsWith('.'));

const base = Object.assign({}, file('primitive/color.json'), file('semantic/color.json'),
  ...list('component').map((f) => file(`component/${f}`)));
const dark = file('semantic/color-dark.json');
const onPhoto = file('semantic/surface/on-photo.json');
const accents = Object.fromEntries(list('semantic/accent').map((f) => [f.replace('.json', ''), file(`semantic/accent/${f}`)]));

const lookup = (theme, accent) => {
  /* Words on a picture are always in the dark theme, with some values of their own. */
  const all = { ...base, ...(theme !== 'light' && dark), ...accents[accent], ...(theme === 'photo' && onPhoto) };
  return (name) => {
    let value = all[name];
    for (let i = 0; value !== undefined && i < 9; i++) {
      const link = String(value).match(/^\{(.+)\}$/)?.[1];
      if (!link) return value;
      value = all[link];
    }
    throw new Error(`No colour for ${name}`);
  };
};

const surfaces = ['color.background.default', 'color.surface.raised'];
const page = [...surfaces, 'color.background.subtle'];
/* The greys that words can stand on: two fills, and the layer of a row or an item under the pointer. */
const greys = ['color.background.subtle', 'color.background.muted', ...surfaces.map((surface) => [surface, 'color.background.hover'])];
const on = (backs, front, target, use) => backs.map((back) => ({ front, back: [back].flat(), target, use }));
const P = 'color.';
const hover = P + 'background.hover', active = P + 'background.active', progress = P + 'background.progress';
const chartColors = ['category', 'scale'].flatMap((n) => Object.keys(base).filter((key) => key.startsWith(`${P}chart.${n}.`)))
  .map((key) => key.replace(`${P}chart.`, '')).concat('above-strong', 'above', 'middle', 'below', 'below-strong', 'rest');
/* [front, backgrounds, target]. Main text 7, accents, status and other text 4.5, icons, outlines and focus rings 3.
   A background with several parts is painted in that order: fill first, then the see-through layer. */
const pairs = [
  ...on([...page, P + 'background.muted'], P + 'text.default', 7, 'main text'),
  ...on([...page, P + 'background.muted'], P + 'text.subtle', 4.5, 'quiet text'),
  ...on([...surfaces, [surfaces[1], hover]], 'datepicker.cell-text-outside', 4.5, 'days of another month'),
  ...['danger', 'success', 'warning', 'info'].flatMap((n) => [
    ...on(surfaces, `${P}text.${n}`, 4.5, `${n} text`),
    ...on([P + 'background.subtle'], `${P}feedback.${n}-text`, 4.5, `${n} text on grey`),
    ...on([`${P}feedback.${n}-bg`, [`${P}feedback.${n}-bg`, hover], [`${P}feedback.${n}-bg`, active]], `${P}feedback.${n}-text`, 4.5, `${n} message, tag`),
    ...on([`${P}feedback.${n}-bg`, ...page], `${P}icon.${n}`, 3, `${n} icon`),
  ]),
  ...['danger', 'success', 'warning', 'control', 'strong'].flatMap((n) => on(surfaces, `${P}border.${n}`, 3, `${n} outline`)),
  ...on([surfaces[0], P + 'text.default'], P + 'icon.empty', 3, 'empty star'),
  ...on([P + 'background.inverse', [P + 'background.inverse', P + 'background.inverse-hover'], [P + 'background.inverse', P + 'background.inverse-active']], P + 'text.inverse', 7, 'tooltip, toast, and buttons on them'),
  ...on([P + 'field.bg', P + 'field.bg-readonly'], P + 'field.text', 7, 'field text'),
  ...on([P + 'field.bg', P + 'field.bg-readonly'], P + 'field.placeholder', 4.5, 'hint in a field'),
  ...on(surfaces, P + 'field.label', 7, 'field label'),
  ...on(surfaces, P + 'text.link-visited', 4.5, 'visited link'),
  ...on([P + 'action.secondary', [P + 'action.secondary', hover], [P + 'action.secondary', active]], P + 'action.secondary-text', 7, 'secondary button'),
  ...on([...surfaces, [surfaces[0], hover], [surfaces[0], active]], P + 'action.ghost-text', 7, 'tertiary button'),
  ...on([P + 'action.destructive'], P + 'action.destructive-text', 4.5, 'delete button'),
  ...on([surfaces[0], P + 'action.secondary'], P + 'action.destructive-quiet-text', 4.5, 'quiet delete button'),
  /* ButtonTimed draws the time left behind its label. */
  ...on([[P + 'action.secondary', progress]], P + 'action.secondary-text', 4.5, 'timed button, secondary'),
  ...on([[surfaces[0], progress], [surfaces[1], progress]], P + 'action.ghost-text', 4.5, 'timed button, tertiary'),
  ...on([[P + 'action.destructive', progress]], P + 'action.destructive-text', 4.5, 'timed button, delete'),
  ...on([[P + 'action.secondary', progress], [surfaces[0], progress], [surfaces[1], progress]], P + 'action.destructive-quiet-text', 4.5, 'timed button, quiet delete'),
  ...chartColors.flatMap((n) => on(page, `${P}chart.${n}`, 3, 'chart')),
  /* Names stand on the bands of a flow chart, so only the edge of a band is strong. */
  ...on(['chart.flow', 'chart.flow-active'], 'chart.value-text', 7, 'name on a band of a flow chart'),
  ...on(['chart.flow', 'chart.flow-active'], 'chart.text', 4.5, 'number on a band of a flow chart'),
  ...on(['chart.surface', 'chart.flow'], 'chart.flow-edge', 3, 'edge of a band'),
  ...on(page, P + 'icon.default', 3, 'icon'), ...on(page, P + 'icon.subtle', 3, 'quiet icon'),
];
/* Whatever is behind it, a see-through surface is never darker than over black, or lighter than over white. So these
   two hold for every picture, also without the blur. */
const translucent = (use, front, target, ...levels) => levels.flatMap((level) => ['white', 'black'].flatMap((behind) =>
  on([[P + behind, `${P}surface.translucent-${level}`]], front, target, `${use} on a ${level} see-through surface`)));
pairs.push(
  ...translucent('main text', P + 'text.default', 7, 'thin', 'medium', 'thick'),
  ...translucent('icon', P + 'icon.default', 3, 'thin', 'medium', 'thick'),
  ...translucent('quiet text', P + 'text.subtle', 4.5, 'thick'),
  ...['hover', 'active'].flatMap((state) => ['white', 'black'].flatMap((behind) =>
    on([[P + behind, P + 'surface.translucent-thin', `${P}background.${state}`]], P + 'text.default', 4.5, `main text, see-through surface, ${state}`))),
);
/* Words on the dark layer of a picture. The brightest picture is the hardest. */
const layerOnPhoto = [[P + 'white', P + 'background.overlay'], [P + 'black', P + 'background.overlay']];
const photoPairs = [
  ...on(layerOnPhoto, P + 'text.default', 7, 'text on a picture'), ...on(layerOnPhoto, P + 'text.subtle', 7, 'quiet text on a picture'),
  ...on(layerOnPhoto, P + 'text.link', 7, 'link on a picture'), ...on(layerOnPhoto, P + 'action.ghost-text', 7, 'quiet button on a picture'),
  ...on([P + 'action.secondary'], P + 'action.secondary-text', 7, 'second button on a picture'),
  ...on(layerOnPhoto, P + 'action.destructive-quiet-text', 4.5, 'quiet delete button on a picture'),
  ...['danger', 'success', 'warning', 'info'].flatMap((n) => on(layerOnPhoto, `${P}text.${n}`, 4.5, `${n} text on a picture`)),
  ...on(layerOnPhoto, P + 'border.focus', 3, 'focus ring on a picture'),
  ...on([P + 'action.primary'], P + 'action.primary-text', 4.5, 'main button on a picture'),
  ...on([P + 'action.primary'], 'button.spinner-primary', 3, 'spinner on a picture'),
];
const blackPhotoPairs = [
  ...on(layerOnPhoto, P + 'action.primary', 7, 'main button against a picture'),
  ...on([[P + 'action.primary', P + 'accent.layer-hover'], [P + 'action.primary', P + 'accent.layer-active']], P + 'action.primary-text', 7, 'main button on a picture, pressed'),
];
const blackPairs = on([P + 'accent.fill', [P + 'accent.fill', P + 'accent.layer-hover'], [P + 'accent.fill', P + 'accent.layer-active']], P + 'accent.fill-text', 7, 'main button, black accent');
const accentPairs = [
  ...on([P + 'accent.fill'], P + 'accent.fill-text', 4.5, 'main button'),
  ...on([P + 'accent.control', P + 'accent.control-hover', P + 'accent.control-active'], P + 'accent.fill-text', 3, 'mark in a checked control'),
  ...on([P + 'accent.control-active'], P + 'accent.fill-text', 4.5, 'timed button, main'),
  ...on(surfaces, P + 'accent.text', 4.5, 'link, active tab'), ...on(surfaces, P + 'accent.text-hover', 4.5, 'link, pointer over'),
  ...on([...page, P + 'background.muted', P + 'accent.subtle', [P + 'accent.subtle', hover]], P + 'accent.subtle-text', 4.5, 'chosen row, link on grey'),
  ...on([[P + 'accent.subtle', active], ...surfaces.flatMap((s) => [[s, hover], [s, active]])], P + 'accent.subtle-text', 4.5, 'secondary or quiet button with an accent'),
  ...on([P + 'accent.subtle'], P + 'text.default', 7, 'main text on a chosen row'),
  ...on([...page, P + 'field.bg'], P + 'accent.border', 3, 'tab line, selected outline'),
  ...on([...page, P + 'surface.overlay', P + 'field.bg', P + 'field.bg-readonly'], P + 'border.focus', 3, 'focus ring around a field'),
  ...on(page, P + 'accent.focus', 3, 'focus ring'),
  /* The moving arc of a loading button. The faint ring behind it is decoration. */
  ...on([P + 'accent.fill'], 'button.spinner-primary', 3, 'spinner, main or selected button'),
  ...on([P + 'action.secondary'], 'button.spinner-secondary', 3, 'spinner, secondary button'),
  ...on(surfaces, 'button.spinner-tertiary', 3, 'spinner, tertiary button'),
  ...on([P + 'action.destructive'], 'button.spinner-danger', 3, 'spinner, delete button'),
  ...on([...surfaces, P + 'action.secondary'], 'button.spinner-danger-quiet', 3, 'spinner, quiet delete button'),
  ...on(surfaces, P + 'accent.control', 3, 'checked control'),
  ...on([P + 'background.track'], P + 'accent.border', 3, 'progress on its track'),
  /* A fill and its edge must differ, so one of them shows on a light map and the other on a dark one. */
  ...on(['map-route.casing'], 'map-route.stroke', 3, 'chosen route and its edge'),
  ...on(['map-route.casing'], 'map-route.stroke-other', 3, 'other route and its edge'),
  ...on(['location-dot.casing'], 'location-dot.fill', 3, 'location dot and its edge'),
  ...on(['location-dot.casing'], 'location-dot.fill-lost', 3, 'lost location dot and its edge'),
  ...on(['location-dot.casing'], 'location-dot.accuracy-border', 3, 'accuracy circle and its edge'),
  ...on(['map-label.bg-selected'], 'map-label.border-selected', 3, 'chosen map label and its edge'),
  ...on(['map-label.bg'], 'map-label.text-detail', 4.5, 'quiet text on a map label'),
  ...on(['map-label.bg-selected'], 'map-label.text-selected', 4.5, 'text on a chosen map label'),
  ...on(['place-marker.bg-selected'], 'place-marker.border-selected', 3, 'chosen place marker and its edge'),
  ...on(['map-marker.badge-bg'], 'map-marker.badge-border', 3, 'badge on a map marker and its edge'),
];
/* In light, a shadow alone sets these apart from the map (decision 0027). In dark a shadow doesn't show, so the edge must. */
const darkPairs = [
  ...on(['map-label.bg'], 'map-label.border', 3, 'map label and its edge'),
  ...on(['place-marker.bg'], 'place-marker.border', 3, 'place marker and its edge'),
  ...on(['map-controls.bg'], 'map-controls.border', 3, 'map controls and their edge'),
  ...on(['segmented-control.bg'], 'segmented-control.border-selected', 3, 'chosen segment and the control'),
];
/* Reported even when they pass: the owner chose these, or WCAG exempts them. Those without a target only have a floor. */
const accepted = [
  ...on([...page, P + 'surface.overlay', P + 'field.bg'], P + 'field.border-typing', 3, 'outline of a field while typing'),
  ...on([...page, P + 'surface.overlay', P + 'field.bg', P + 'field.bg-readonly'], P + 'field.border-danger', 3, 'outline of a field with an error'),
  ...on([...page, P + 'surface.overlay', P + 'field.bg', P + 'field.bg-readonly'], P + 'field.border-success', 3, 'outline of a correct field'),
  ...on([P + 'field.bg'], P + 'field.border', 0, 'field outline at rest (owner\'s choice)'),
  ...on([P + 'field.bg-disabled', P + 'background.disabled'], P + 'text.disabled', 0, 'disabled text (exempt)'),
];
/* States that may miss their target, but never by more than the floor recorded for them below. */
const likeBase = [
  ...on([[P + 'action.destructive', hover], [P + 'action.destructive', active]], P + 'action.destructive-text', 4.5, 'delete button, hover and pressed'),
  ...on([[surfaces[0], hover], [surfaces[0], active], [P + 'action.secondary', hover], [P + 'action.secondary', active]], P + 'action.destructive-quiet-text', 4.5, 'quiet delete button, hover and pressed'),
];
likeBase.push(...on(greys, P + 'text.link-visited', 4.5, 'visited link on grey'));
const likeBaseAccent = [
  ...on([[P + 'accent.subtle', hover]], P + 'text.default', 7, 'main text on a chosen row, pointer over'),
  ...on([[P + 'accent.fill', P + 'accent.layer-hover'], [P + 'accent.fill', P + 'accent.layer-active']], P + 'accent.fill-text', 4.5, 'main button, hover and pressed'),
  ...on(surfaces, P + 'accent.text-active', 4.5, 'link, pressed'),
  ...['text', 'text-hover', 'text-active'].flatMap((n) => on(greys, `${P}accent.${n}`, 4.5, `${{ text: 'link', 'text-hover': 'link, pointer over', 'text-active': 'link, pressed' }[n]}, on grey`)),
];

/* The lowest contrast each exception may have: what it had when it was accepted, rounded down. Below it, or without
   a number here, the check fails. Take a line out once its pair meets the target. */
const floors = {
  'light black: color.field.border on color.field.bg': 1.70,
  'light black: color.text.disabled on color.field.bg-disabled': 2.19,
  'light black: color.text.disabled on color.background.disabled': 2.19,
  'dark black: color.action.destructive-text on color.action.destructive + color.background.active': 4.29,
  'dark black: color.action.destructive-quiet-text on color.action.secondary + color.background.active': 4.27,
  'dark black: color.field.border on color.field.bg': 2.74,
  'dark black: color.text.disabled on color.field.bg-disabled': 2.20,
  'dark black: color.text.disabled on color.background.disabled': 2.20,
  'dark black: color.text.default on color.accent.subtle + color.background.hover': 6.39,
  'dark black: color.accent.text-active on color.surface.raised': 4.32,
  'dark blue: color.accent.fill-text on color.accent.fill + color.accent.layer-hover': 3.89,
  'dark blue: color.accent.fill-text on color.accent.fill + color.accent.layer-active': 3.58,
  'dark green: color.accent.fill-text on color.accent.fill + color.accent.layer-hover': 4.05,
  'dark green: color.accent.fill-text on color.accent.fill + color.accent.layer-active': 3.71,
  'dark magenta: color.accent.fill-text on color.accent.fill + color.accent.layer-hover': 4.27,
  'dark magenta: color.accent.fill-text on color.accent.fill + color.accent.layer-active': 3.98,
  'dark purple: color.accent.fill-text on color.accent.fill + color.accent.layer-hover': 3.97,
  'dark purple: color.accent.fill-text on color.accent.fill + color.accent.layer-active': 3.65,
  'dark teal: color.accent.fill-text on color.accent.fill + color.accent.layer-hover': 4.01,
  'dark teal: color.accent.fill-text on color.accent.fill + color.accent.layer-active': 3.68,
};
/* Links on grey that miss their target and wait for the owner's decision, because the fix changes how an accent looks
   on white too. The numbers only keep them from getting worse. */
const undecided = {
  'light black: color.text.link-visited on color.background.subtle': 4.33,
  'light black: color.text.link-visited on color.background.muted': 3.92,
  'light black: color.text.link-visited on color.background.default + color.background.hover': 4.40,
  'light black: color.text.link-visited on color.surface.raised + color.background.hover': 4.40,
  'light blue: color.accent.text on color.background.subtle': 4.12,
  'light blue: color.accent.text on color.background.muted': 3.73,
  'light blue: color.accent.text on color.background.default + color.background.hover': 4.19,
  'light blue: color.accent.text on color.surface.raised + color.background.hover': 4.19,
  'light green: color.accent.text on color.background.subtle': 4.34,
  'light green: color.accent.text on color.background.muted': 3.93,
  'light green: color.accent.text on color.background.default + color.background.hover': 4.41,
  'light green: color.accent.text on color.surface.raised + color.background.hover': 4.41,
  'light magenta: color.accent.text on color.background.subtle': 4.36,
  'light magenta: color.accent.text on color.background.muted': 3.95,
  'light magenta: color.accent.text on color.background.default + color.background.hover': 4.43,
  'light magenta: color.accent.text on color.surface.raised + color.background.hover': 4.43,
  'light purple: color.accent.text on color.background.subtle': 4.22,
  'light purple: color.accent.text on color.background.muted': 3.83,
  'light purple: color.accent.text on color.background.default + color.background.hover': 4.29,
  'light purple: color.accent.text on color.surface.raised + color.background.hover': 4.29,
  'light teal: color.accent.text on color.background.subtle': 4.28,
  'light teal: color.accent.text on color.background.muted': 3.88,
  'light teal: color.accent.text on color.background.default + color.background.hover': 4.35,
  'light teal: color.accent.text on color.surface.raised + color.background.hover': 4.35,
  'dark black: color.accent.text-active on color.background.subtle': 4.32,
  'dark black: color.accent.text-active on color.background.muted': 3.48,
  'dark black: color.accent.text-active on color.background.default + color.background.hover': 4.07,
  'dark black: color.accent.text-active on color.surface.raised + color.background.hover': 3.16,
  'dark blue: color.accent.text on color.surface.raised + color.background.hover': 4.45,
  'dark green: color.accent.text on color.surface.raised + color.background.hover': 4.47,
  'dark magenta: color.accent.text on color.surface.raised + color.background.hover': 4.33,
  'dark purple: color.accent.text on color.surface.raised + color.background.hover': 4.40,
  'dark teal: color.accent.text on color.surface.raised + color.background.hover': 4.40,
};
const keyOf = ({ theme, accent, front, back }) => `${theme} ${accent}: ${front} on ${back.join(' + ')}`;

const results = [];
for (const theme of ['light', 'dark']) {
  const run = (set, accent) => {
    const value = lookup(theme, accent);
    for (const pair of set) results.push({ theme, accent, ...pair, floor: { ...floors, ...undecided }[keyOf({ theme, accent, ...pair })], base: likeBase.includes(pair) || likeBaseAccent.includes(pair), ratio: contrast(value(pair.front), value('color.background.default'), ...pair.back.map(value)) });
  };
  run([...pairs, ...blackPairs, ...likeBase, ...accepted], 'black');
  for (const accent of Object.keys(accents)) run([...accentPairs, ...likeBaseAccent, ...(theme === 'dark' ? darkPairs : [])], accent);
}
for (const accent of Object.keys(accents)) {
  const value = lookup('photo', accent);
  for (const pair of [...photoPairs, ...(accent === 'black' ? blackPhotoPairs : [])]) {
    results.push({ theme: 'photo', accent, ...pair, ratio: contrast(value(pair.front), value('color.background.default'), ...pair.back.map(value)) });
  }
}
const missed = results.filter((r) => r.ratio < r.target || !r.target);
const isKept = (r) => (r.base || !r.target) && r.ratio >= r.floor;
const failed = missed.filter((r) => !isKept(r));
const [kept, waiting] = [false, true].map((isWaiting) => missed.filter((r) => isKept(r) && r.target && keyOf(r) in undecided === isWaiting));
const stale = Object.keys({ ...floors, ...undecided }).filter((key) => !missed.some((r) => keyOf(r) === key));
if (args.includes('--json')) console.log(JSON.stringify(results, null, 1));
else {
  const show = (r) => `  ${r.ratio.toFixed(2).padStart(5)}  need ${r.base && r.floor ? `${r.target}, floor ${r.floor}` : r.target || `floor ${r.floor}`}  ${r.theme.padEnd(5)} ${r.accent.padEnd(8)} ${r.use}: ${r.front} on ${r.back.join(' + ')}`;
  if (args.includes('--all')) results.forEach((r) => console.log(show(r)));
  const lowest = (test) => results.filter((r) => r.target && !r.base && test(r)).sort((a, b) => a.ratio - b.ratio)[0];
  for (const [name, target] of [['main text, black button (7)', 7], ['accents, status, quiet text (4.5)', 4.5], ['icons, outlines, focus (3)', 3]]) {
    console.log(`Lowest, ${name}:\n${['light', 'dark', 'photo'].map((t) => show(lowest((r) => r.target === target && r.theme === t))).join('\n')}`);
  }
  console.log('\nAccents            fill+text  hover  pressed   text on page  on soft fill   ring   distance from delete button');
  for (const theme of ['light', 'dark']) for (const accent of Object.keys(accents)) {
    const v = lookup(theme, accent); const a = (n) => v(`color.accent.${n}`); const bg = v('color.background.default');
    const cells = [contrast(a('fill-text'), a('fill')), contrast(a('fill-text'), bg, a('fill'), a('layer-hover')), contrast(a('fill-text'), bg, a('fill'), a('layer-active')), contrast(a('text'), bg), contrast(a('subtle-text'), a('subtle')), contrast(a('focus'), bg)];
    console.log(`${theme.padEnd(6)}${accent.padEnd(9)}${cells.map((c) => c.toFixed(2).padStart(10)).join('')}${distance(a('fill'), v('color.action.destructive')).toFixed(3).padStart(14)}`);
  }
  console.log('\nBelow target by choice:'); results.filter((r) => !r.target).forEach((r) => console.log(show(r)));
  console.log(`\nAccepted exceptions, below target (${kept.length}):`); kept.forEach((r) => console.log(show(r)));
  console.log(`\nWaiting for a decision, below target (${waiting.length}):`); waiting.forEach((r) => console.log(show(r)));
  console.log(`\n${results.length} pairs checked, ${failed.length} below target, ${kept.length} accepted exceptions, ${waiting.length} waiting for a decision.`); failed.forEach((r) => console.log(show(r)));
  stale.forEach((key) => console.log(`  No longer an exception, so remove its floor: ${key}`));
}
process.exitCode = failed.length || stale.length ? 1 : 0;
