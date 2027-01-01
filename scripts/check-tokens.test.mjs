/**
 * Good and bad cases for check-tokens.mjs. Run from the repo root:
 *   node --test scripts/check-tokens.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { checkCss, checkCode, checkFolder, compare, findingKey, readCss } from './check-tokens.mjs';

const ts = createRequire(join(process.cwd(), 'package.json'))('typescript');
const T = (layer, type, owner = '', value = '') => ({ layer, type, owner, value });
const tokens = new Map(Object.entries({
  'spacing-16': T('primitive', 'dimension'), 'color-blue-600': T('primitive', 'color'), 'typography-family-sans': T('primitive', 'fontFamily'),
  'spacing-component-medium': T('semantic', 'dimension'), 'size-icon-small': T('semantic', 'dimension'), 'size-control-medium': T('semantic', 'dimension'),
  'radius-component-medium': T('semantic', 'dimension'), 'border-width-default': T('semantic', 'dimension'), 'border-width-focus': T('semantic', 'dimension'),
  'color-text-default': T('semantic', 'color'), 'color-background-default': T('semantic', 'color'), 'color-border-default': T('semantic', 'color'), 'color-border-focus': T('semantic', 'color'), 'color-icon-subtle': T('semantic', 'color'), 'color-feedback-danger-text': T('semantic', 'color'),
  'typography-emphasis-strong': T('semantic', 'fontWeight'), 'typography-line-height-text': T('semantic', 'number'), 'typography-family-body': T('semantic', 'fontFamily'), 'typography-scale-paragraph-medium-line-height': T('semantic', 'dimension'), 'typography-scale-paragraph-medium-font-size': T('semantic', 'dimension'),
  'motion-semantic-duration-fast': T('semantic', 'duration'), 'motion-semantic-easing-default': T('semantic', 'cubicBezier'), 'motion-semantic-delay-short': T('semantic', 'duration'),
  'shadow-overlay': T('semantic', 'shadow'), 'z-semantic-raised': T('semantic', 'number'), 'opacity-faint': T('semantic', 'number'), 'size-scale-selected': T('semantic', 'number'),
  'breakpoint-medium': T('primitive', 'dimension', 'breakpoint', '600px'), 'breakpoint-short': T('primitive', 'dimension', 'breakpoint', '400px'),
  'button-radius': T('component', 'dimension', 'button'), 'button-bg': T('component', 'color', 'button'), 'card-radius': T('component', 'dimension', 'card'),
}));
const ctx = (css = '', set = []) => {
  const locals = new Map(); for (const d of readCss(css).declarations) if (d.property.startsWith('--')) locals.set(d.property.slice(2), [d.value]);
  return { tokens, locals, setInCode: new Set(set), owners: ['button'] };
};
const css = (body) => { const text = body.includes('{') ? body : `.superui-button { ${body} }`; return checkCss('Button.css', text, ctx(text, ['superui-set-in-code'])).results; };
const code = (body) => checkCode('Button.tsx', body, ctx('', ['superui-set-in-code']), ts);

/* [declaration or rule, kind it must be reported as] */
const badCss = [
  ['padding: 4px', 'raw size'], ['padding: 0 4px', 'raw size'], ['gap: .5rem', 'raw size'], ['inline-size: 1.5em', 'raw size'], ['inline-size: 20ch', 'raw size'], ['margin: -8px', 'raw size'], ['inset: 10PX', 'raw size'], ['width: 1e2px', 'raw size'],
  ['width: calc(100% - 12px)', 'raw size'], ['width: calc(var(--size-icon-small) + 2px)', 'raw size'], ['padding: var(--spacing-component-medium, 12px)', 'raw size'], ['padding: env(safe-area-inset-bottom, 20px)', 'raw size'], ['grid-template-columns: 240px 1fr', 'raw size'], ['width: clamp(10rem, 50vw, 100%)', 'raw size'],
  ['padding: 4px !important', 'raw size'], ['--superui-gap: 4px', 'raw size'], ['transform: translateX(4px)', 'raw size'], ['filter: blur(4px)', 'raw size'], ['background-size: 12px', 'raw size'], ['columns: 200px', 'raw size'],
  ['max-block-size: 85vh', 'raw screen size'], ['max-inline-size: 90vw', 'raw screen size'], ['block-size: 50dvh', 'raw screen size'], ['inline-size: 80cqi', 'raw screen size'], ['block-size: calc(85svh - var(--spacing-component-medium))', 'raw screen size'],
  ['inline-size: 35%', 'raw share'], ['inline-size: 50%', 'raw share'], ['transform: translate(-10%, 0)', 'raw share'], ['background-image: linear-gradient(var(--color-background-default) 30%, transparent)', 'raw share'], ['line-height: 150%', 'raw share'], ['font-size: 90%', 'raw share'], ['opacity: 80%', 'raw share'], ['filter: opacity(50%)', 'raw share'],
  ['border-radius: 50%', 'raw corner'], ['border-radius: 8px', 'raw corner'], ['border-start-start-radius: 2px', 'raw corner'],
  ['color: #fff', 'raw colour'], ['color: #FFFFFF80', 'raw colour'], ['color: rgb(0 0 0 / 50%)', 'raw colour'], ['color: oklch(60% 0.2 250)', 'raw colour'], ['color: red', 'raw colour'], ['color: Tomato', 'raw colour'], ['color: rebeccapurple', 'raw colour'], ['background: linear-gradient(white, var(--color-background-default))', 'raw colour'], ['--superui-line: navy', 'raw colour'], ['color: red !important', 'raw colour'], ['color: var(--color-text-default, black)', 'raw colour'],
  ['background: color-mix(in srgb, var(--color-text-default), transparent)', 'raw colour'], ['box-shadow: inset 0 0 0 999px 999px rgba(0, 0, 0, 0.04)', 'raw colour'], ['color: rgb(from var(--color-text-default) r g b / 0.5)', 'raw colour'], ['color: CanvasText', 'raw colour'], ['color: light-dark(var(--color-text-default), var(--color-border-default))', 'raw colour'],
  [`background-image: url("data:image/svg+xml,%3Csvg fill='%23000'%3E%3C/svg%3E")`, 'raw colour'], [`background-image: url("data:image/svg+xml,%3Csvg stroke='grey'%3E%3C/svg%3E")`, 'raw colour'],
  ['transition: opacity 150ms var(--motion-semantic-easing-default)', 'raw time'], ['animation-duration: 0.3s', 'raw time'], ['--superui-speed: 200ms', 'raw time'], ['transition-delay: 50ms !important', 'raw time'],
  ['transition: opacity var(--motion-semantic-duration-fast) ease', 'raw easing'], ['animation-timing-function: linear', 'raw easing'], ['transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1)', 'raw easing'], ['animation-timing-function: steps(4, end)', 'raw easing'], ['--superui-curve: ease-out', 'raw easing'], ['animation-timing-function: linear(0, 0.5, 1)', 'raw easing'],
  ['font-weight: 600', 'raw font'], ['font-weight: bold', 'raw font'], ['font-weight: 600 !important', 'raw font'], ['font-weight: normal', 'raw font'], ['line-height: 1.5', 'raw font'], ['line-height: 1', 'raw font'], ['line-height: 1.2 !important', 'raw font'], ['font-size: 14px', 'raw font'], ['font-size: small', 'raw font'], ['font-size: x-large', 'raw font'], ['letter-spacing: 0.02em', 'raw font'], ['font-family: Georgia', 'raw font'], ['font-family: "Inter", sans-serif', 'raw font'], ['font-family: var(--typography-family-body), serif', 'raw font'], ['font: 14px/1.5 Arial', 'raw font'], ['font-variation-settings: "wght" 620', 'raw font'],
  ['z-index: 10', 'raw layer'], ['z-index: -1', 'raw layer'], ['z-index: 10 !important', 'raw layer'],
  ['opacity: 0.5', 'raw opacity'], ['opacity: .5 !important', 'raw opacity'], ['fill-opacity: 0.4', 'raw opacity'],
  ['transform: scale(1.35)', 'raw scale'], ['scale: 0.9', 'raw scale'], ['transform: scale(calc(1.1))', 'raw scale'], ['transform: rotate(3deg)', 'raw angle'], ['margin: calc(var(--size-icon-small) * -0.2)', 'raw multiplier'], ['filter: brightness(0.8)', 'raw multiplier'],
  ['outline: 2px solid var(--color-border-focus)', 'raw focus ring'], ['outline-offset: -2px', 'raw focus ring'], ['border: thin solid var(--color-border-default)', 'raw border'], ['border-width: medium', 'raw border'], ['border: 1px solid var(--color-border-default)', 'raw size'],
  ['padding: var(--spacing-16)', 'primitive spacing'], ['color: var(--color-blue-600) !important', 'primitive color'], ['--superui-pad: var(--spacing-16)', 'primitive spacing'], ['width: calc(2 * var(--spacing-16))', 'primitive spacing'],
  ['border-radius: var(--card-radius)', 'token of another component'], ['color: var(--color-text-defualt)', 'unknown token'], ['max-width: var(--superui-never-set, none)', 'unknown token'],
  ['background-color: var(--color-text-default)', 'wrong purpose'], ['background: var(--color-border-default)', 'wrong purpose'], ['background-color: var(--color-feedback-danger-text)', 'wrong purpose'], ['color: var(--color-background-default)', 'wrong purpose'], ['border: var(--border-width-default) solid var(--color-text-default)', 'wrong purpose'], ['border-color: var(--color-background-default)', 'wrong purpose'], ['border-radius: var(--spacing-component-medium)', 'wrong purpose'], ['padding: var(--radius-component-medium)', 'wrong purpose'], ['inline-size: var(--spacing-component-medium)', 'wrong purpose'], ['block-size: var(--typography-scale-paragraph-medium-font-size)', 'wrong purpose'], ['font-size: var(--spacing-component-medium)', 'wrong purpose'], ['opacity: var(--z-semantic-raised)', 'wrong purpose'], ['z-index: var(--size-scale-selected)', 'wrong purpose'], ['color: var(--button-radius)', 'wrong purpose'], ['padding: var(--color-text-default)', 'wrong purpose'], ['transition-duration: var(--motion-semantic-easing-default)', 'wrong purpose'],
  ['.a { --superui-fill: var(--color-text-default); background-color: var(--superui-fill) }', 'wrong purpose'],
  ['.a { width: 8px; clip: rect(0, 0, 0, 0) }', 'raw size'], ['.a { clip: rect(0, 0, 0, 0); padding: 1px }', 'raw size'],
  ['@media (min-width: 600px) { .a { padding: 4px } }', 'raw size'], ['@keyframes x { 40% { inline-size: 30% } }', 'raw share'], ['.a { .b & { gap: 3px } }', 'raw size'], ['@supports (gap: 1px) { .a { gap: 3px } }', 'raw size'],
];
for (const [body, kind] of badCss) test(`bad css: ${body}`, () => { const kinds = css(body).map((f) => f.kind); assert.deepEqual([...new Set(kinds)].includes(kind), true, `reported as ${kinds.join(', ') || 'nothing'}`); });

const goodCss = [
  'padding: 0', 'margin: 0 auto', 'inline-size: 100%', 'inset-inline-start: 50%', 'transform: translate(-50%, -50%)', 'min-block-size: 100vh', 'max-inline-size: calc(100vw - 2 * var(--spacing-component-medium))', 'block-size: 100dvh',
  'padding: var(--spacing-component-medium) !important', 'margin: calc(-1 * var(--spacing-component-medium))', 'inline-size: calc(100% - var(--spacing-component-medium))', 'inline-size: var(--size-icon-small)', 'border-radius: var(--button-radius)', 'border-radius: var(--radius-component-medium) 0 0 0',
  'color: inherit', 'color: currentColor', 'background: none', 'background-color: transparent', 'background-color: var(--color-icon-subtle)', 'color: var(--color-text-default)', 'fill: currentColor',
  'border: var(--border-width-default) solid var(--color-border-default)', 'border: none', 'outline: var(--border-width-focus) solid var(--color-border-focus)', 'box-shadow: 0 0 0 var(--border-width-focus) var(--color-border-focus)', 'box-shadow: var(--shadow-overlay)',
  'transition: background-color var(--motion-semantic-duration-fast) var(--motion-semantic-easing-default)', 'transition: none', 'animation: superui-red-ease var(--motion-semantic-duration-fast) var(--motion-semantic-easing-default) infinite', 'animation-name: linear-blue', 'transition-property: color, inline-size',
  'opacity: 0', 'opacity: 1', 'opacity: var(--opacity-faint)', 'z-index: 0', 'z-index: var(--z-semantic-raised)', 'font: inherit', 'font-family: inherit', 'font-family: var(--typography-family-body)', 'font-weight: var(--typography-emphasis-strong)', 'line-height: var(--typography-line-height-text)',
  'flex: 1 1 0', 'flex-grow: 2', 'order: 3', 'grid-template-columns: repeat(7, minmax(0, 1fr))', 'grid-column: 1 / span 2', 'aspect-ratio: 16 / 9', '-webkit-line-clamp: 3', 'transform: rotate(45deg)', 'transform: rotate(-180deg)', 'transform: rotate(1turn)', 'transform: scale(1)', 'transform: scaleX(-1)', 'transform: scale(var(--size-scale-selected))', 'content: "4px red 150ms"', 'grid-template-areas: "red blue"',
  'background-image: linear-gradient(to right, var(--color-background-default) 50%, transparent)', `mask: url("data:image/svg+xml,%3Csvg viewBox='0 -960 960 960'%3E%3Cpath d='M382-240 154-468l57-57z'/%3E%3C/svg%3E") center / 100% no-repeat`, `background-image: url("data:image/svg+xml,%3Csvg fill='none' stroke='currentColor'%3E%3C/svg%3E")`,
  'color: var(--superui-set-in-code)', '.a { --superui-pad: var(--spacing-component-medium); padding: var(--superui-pad) }', '.red-600:not(.blue) { color: inherit }', '/* 4px #fff red */ color: inherit',
  'margin-block-start: calc((var(--typography-scale-paragraph-medium-line-height) - var(--size-icon-small)) / 2)',
  '.a { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0) }', '.a { inline-size: 1px; block-size: 1px; clip-path: inset(50%) }',
  '@media (width < 600px) { .a { padding: 0 } }', '@keyframes x { 0% { opacity: 0 } 40% { opacity: 1 } }',
];
for (const body of goodCss) test(`good css: ${body.slice(0, 90)}`, () => assert.deepEqual(css(body).map((f) => `${f.kind} ${f.value}`), []));

const badCode = [
  ['const a = <svg width="14" height={14} viewBox="0 0 24 24" />', 'svg size'], ['const a = <Skeleton height="48px" />', 'raw size'], ['const a = <Icon size={24} />', 'raw size in code'], ['const a = <path fill="#000" />', 'raw colour'], ['const a = <path stroke="grey" />', 'raw colour'], ['const a = <Box gap="spacing-16" />', 'primitive spacing'],
  ['const a = <div style={{ padding: 8 }} />', 'inline style'], ['const a = <div style={{ position: "absolute" }} />', 'inline style'], ['const a = <div style={{ width: open ? 200 : x }} />', 'inline style'], ['const box: React.CSSProperties = { marginTop: 4 }', 'inline style'], ['const box = { top: 8 }; const a = <div style={box} />', 'inline style'], ['const a = <div style={{ "--superui-gap": "4px" }} />', 'raw size'],
  ['el.style.width = "20px"', 'raw size'], ['el.style.cssText = "width: 20px"', 'raw size'], ['el.style.setProperty("--superui-x", "150ms")', 'raw time'], ['Object.assign(el.style, { top: "4px" })', 'inline style'], ['el.style["z-index"] = "10"', 'raw layer'],
  ['function A({ delay = 300 }) {}', 'raw time in code'], ['const EXIT_MS = 1; const EXIT_DURATION = 200', 'raw time in code'], ['const EXIT_DURATION_MS = 200', 'raw time in code'], ['const motion = { duration: 200 }', 'raw time in code'], ['const motion = { enter: { delay: 50 } }', 'raw time in code'], ['const DURATIONS = { enter: 200, exit: 100 }', 'raw time in code'], ['setTimeout(close, 200)', 'raw time in code'], ['window.setTimeout(close, fast ? 100 : 200)', 'raw time in code'], ['el.animate([{ opacity: 0 }], { duration: 200 })', 'raw time in code'], ['el.animate([], { duration: d, easing: "ease-out" })', 'raw easing'], ['const t = props.delay ?? 300; const delay = props.delay ?? 300', 'raw time in code'], ['const motion = "opacity 150ms"', 'raw time in code'],
  ['const GAP = 8', 'raw size in code'], ['const OFFSET_PX = 8', 'raw size in code'], ['const SIZES = { small: 16, medium: 24 }', 'raw size in code'], ['const x = { offset: 12 }', 'raw size in code'], ['const width = "20rem"', 'raw size in code'], ['const s = "minmax(200px, 1fr)"', 'raw size in code'], ['const s = `calc(100% - ${n}px - 8px)`', 'raw size in code'], ['const h = "85vh"', 'raw size in code'],
  ['const top = rect.bottom + 8', 'raw size in code'], ['const y = 8 + trigger.getBoundingClientRect().bottom', 'raw size in code'], ['const y = rect.top - box.height - 4', 'raw size in code'], ['const x = Math.max(8, rect.left)', 'raw size in code'], ['const h = window.innerHeight * 0.85', 'raw size in code'], ['const y = rect.top + window.scrollY + 8', 'raw size in code'],
  ['const c = "#1a73e8"', 'raw colour'], ['const c = "rgba(0,0,0,.5)"', 'raw colour'], ['const color = "tomato"', 'raw colour'], ['const e = "cubic-bezier(0.4, 0, 0.2, 1)"', 'raw easing'], ['const t = "color-background-primary"', 'unknown token'], ['const t = "typography-family-sans"', 'primitive typography'], ['const t = `var(--color-blue-600)`', 'primitive color'], ['const a = <div style={{ "--superui-r": "var(--card-radius)" }} />', 'token of another component'],
];
for (const [body, kind] of badCode) test(`bad code: ${body}`, () => { const kinds = code(body).map((f) => f.kind); assert.equal(kinds.includes(kind), true, `reported as ${kinds.join(', ') || 'nothing'}`); });

const goodCode = [
  'const a = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v2" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>', 'const a = <svg><rect width="24" height="24" fill="currentColor" /></svg>', 'const a = <Grid columns={3} />', 'const a = <input maxLength={4} tabIndex={-1} />', 'const a = <Skeleton width="100%" />', 'const a = <Icon size="medium" />',
  'const a = <div style={{ "--superui-level": depth }} />', 'const a = <div style={{ top: coords.top, left: coords.left }} />', 'const a = <div style={{ "--superui-pad": "var(--spacing-component-medium)" }} />', 'const a = <div style={{ width: size }} />', 'const a = <div className="superui-box--2px red" />',
  'document.body.style.overflow = "hidden"', 'el.style.height = "auto"', 'el.style.height = `${el.scrollHeight}px`', 'el.style.setProperty(name, value)', 'setTimeout(focus, 0)', 'setTimeout(close, delay)', 'const delay = 0', 'const seconds = Math.ceil(ms / 1000)', 'const pageSize = 10', 'const step = 5; const max = 100', 'const i = index + 1', 'const mid = rect.left + rect.width / 2', 'const p = (rect.left - box.left) / box.width * 100', 'const w = Math.max(0, rect.width)',
  'const text = "Wait 5s before you try again"', 'const label = "Red"', 'const id = "#main"', 'const a = <a href="#fff">Go</a>', 'const t = "var(--color-text-default)"', 'const t = "border-box"', 'const t = `var(--${name})`', 'import x from "./size-16"', 'type Gap = "spacing-16"', 'const pad = "spacing-component-medium"', 'const months = { 1: "Jan", 12: "Dec" }',
];
for (const body of goodCode) test(`good code: ${body.slice(0, 90)}`, () => assert.deepEqual(code(body).map((f) => `${f.kind} ${f.value}`), []));

/* A second round, written after the checker was finished. Any report counts. */
const more = {
  badCss: ['border-image-width: 3px','border-spacing: 2px','text-indent: 4px','text-underline-offset: 2px','text-decoration-thickness: 1px','stroke-width: 2px','perspective: 500px','inset: calc(var(--spacing-component-medium) * 1.5)','scroll-margin-top: 80px','border-inline: 1px solid var(--color-border-default)','object-position: 20% 30%','background-position: 10px center','mask-size: 12px','-webkit-text-stroke: 1px black','text-shadow: 0 1px 2px black','caret-color: blue','scrollbar-color: gray white','accent-color: #06c','row-gap: 1lh','font: 600 1rem/1.5 var(--typography-family-body)','font: bold 1em inherit','animation: spin 1s linear infinite','transition: all .2s','transition: opacity var(--motion-semantic-duration-fast) var(--motion-semantic-easing-default) 40ms','width: min(320px, 100%)','width: max-content; padding: 3px','height: calc(100vh - 64px)','border-radius: 0 0 4px 4px','border-radius: 9999px','--a: 1.35; transform: scale(var(--a))','translate: 0 4px','rotate: 12deg','scale: 1.02','opacity: calc(var(--opacity-faint) * 2.5)','background: rgb(var(--x, 0 0 0) / .4)','color: hsl(0deg 0% 0%)','outline: thick double var(--color-border-focus)','fill: #000','stop-color: white','color: ButtonText','flex: 0 0 200px','flex-basis: 33%','grid-auto-rows: 48px','grid-template: 40px 1fr / auto','margin-inline: -1px','top: 13%','animation-delay: -150ms','line-height: 20px','border-width: 0 0 1.5px','background-color: var(--color-accent-text)','background-color: var(--color-icon-default); color: var(--color-surface-base)','border-color: var(--color-surface-base)','gap: var(--size-icon-small, 1em)','max-width: 65ch','zoom: 1.1','width: 12.5%','box-shadow: 0 0 4px var(--color-border-default)','font-weight: 700!important','font-size: larger','background: url(#x) red'],
  badCode: ['const S = { small: { height: 28 }, medium: { height: 36 } }','const style = useMemo(() => ({ padding: 4 }), []); const a = <div style={style}/>','ref.current!.style.top = "8px"','const top = coords.top + 4','const pos = { left: rect.left + rect.width / 2 - 6 }','const x = isOpen ? "120ms" : "0ms"','await new Promise(r => setTimeout(r, 250))','const timer = setInterval(tick, 16)','new IntersectionObserver(cb, { rootMargin: "200px" })','requestAnimationFrame(() => { node.style.transform = "translateY(4px)" })','const a = <circle cx="12" cy="12" r="10" stroke="#ccc" />','const a = <rect fill="white" />','const a = <img width="96" height="96" />','const a = <line stroke="var(--color-blue-600)" />','const a = <Spinner speed={300} transitionDuration={300} />','const a = <Popover offset={8} />','const a = <Modal maxWidth="384px" />','const zIndex = 1000','const HOVER_DELAY = 150','const css = `.x { padding: 4px }`','const a = <Text style={{ ...base, fontSize: 12 }} />','const y = Math.min(window.innerHeight - 16, top)','const r = { borderRadius: 4 }; const a = <b style={r}/>','function useDelay(ms = 300, timeoutMs = 300) {}','const w = width * 0.5'],
  goodCss: ['border-collapse: collapse','border-spacing: 0','text-decoration: underline','animation-iteration-count: 3','animation-fill-mode: both','flex: 1','columns: 2','inset: auto 0 0 auto','grid-area: header','grid-template-columns: auto 1fr auto','grid-template-columns: repeat(auto-fill, minmax(var(--size-column-medium), 1fr))','background: var(--color-background-hover) center / cover','background: linear-gradient(var(--color-background-hover) 0 0)','inline-size: calc(var(--size-selection-track-x-medium) - 2 * var(--spacing-component-xsmall))','inline-size: fit-content','color-scheme: light dark','forced-color-adjust: none','border-block-start-color: transparent','border: var(--border-width-strong) solid transparent','cursor: pointer','block-size: var(--border-width-default)','font-size: var(--size-icon-small)','max-block-size: var(--size-overlay-max-height)','line-height: var(--typography-line-height-single)','list-style: none','tab-size: 4','position-anchor: --superui-x','stroke-dasharray: 4 2','box-shadow: var(--button-shadow, none)'.replace('--button-shadow','--shadow-overlay'),'transform: none','margin: 0 0 0 calc(-1 * var(--spacing-component-medium))','text-wrap: balance','inline-size: 100cqi','color: var(--button-spinner-primary)','padding: var(--button-padding-x-small)','background-position: 100% 0','letter-spacing: normal','font-style: normal','unicode-bidi: isolate','hyphens: auto','transition-behavior: allow-discrete'],
  goodCode: ['const rows = 10; const columns = 3','const [open,setOpen] = useState(false)','const a = <td colSpan={2} />','const KEY = "ArrowLeft"','const day = 24 * 60 * 60 * 1000','const angle = value / 100','arr.slice(0, 5)','const top = rect.top + window.scrollY','const y = rect.bottom + gap','const id = `${base}-item-2`','const re = /^#[0-9a-f]{3}$/','const a = <Trans>Red 4px</Trans>','const maxLength = 16','const size = "medium"','const a = <Tag color="red" />','const version = "1.0.0"','const t = "2 mins"','const x = clientX - rect.left','const a = <svg width="1em" />'.replace('"1em"','{size}'),'const total = items.length + 1','const percent = `${value}%`','const phone = "+1 555 0100"','const h = "01:30"','const minutes = 5'],
};
for (const name of ['color-accent-text', 'color-icon-default', 'color-surface-base', 'color-background-hover', 'button-spinner-primary']) tokens.set(name, T(name.startsWith('button') ? 'component' : 'semantic', 'color', 'button'));
for (const name of ['spacing-component-xsmall', 'size-column-medium', 'size-selection-track-x-medium', 'size-overlay-max-height', 'border-width-strong', 'button-padding-x-small']) tokens.set(name, T(name.startsWith('button') ? 'component' : 'semantic', 'dimension', 'button'));
tokens.set('typography-line-height-single', T('semantic', 'number'));
for (const body of more.badCss) test(`more bad css: ${body}`, () => assert.notEqual(css(body).length, 0));
for (const body of more.badCode) test(`more bad code: ${body}`, () => assert.notEqual(code(body).length, 0));
for (const body of more.goodCss) test(`more good css: ${body}`, () => assert.deepEqual(css(body), []));
for (const body of more.goodCode) test(`more good code: ${body}`, () => assert.deepEqual(code(body), []));

/* Known limit: a number whose name says nothing, such as useState(240), is not reported. */

test('nested colour functions count once, and each raw value counts', () => {
  assert.equal(css('background: color-mix(in srgb, color-mix(in srgb, red, blue), transparent)').length, 1);
  assert.equal(css('padding: 4px 4px 8px').length, 3);
});
test('line numbers survive comments, strings and nesting', () => assert.equal(css('/* a\n b */\n.a {\n  content: "}";\n  gap: 4px;\n}')[0].line, 5));
for (const query of ['@media (width < 600px)', '@container x (inline-size > 600px)', '@media (width >= 600px) and (height < 400px)', '@media (max-height: 25rem)', '@media (hover: hover)', '@media (min-width: 0px)', '@media (min-resolution: 2dppx)']) test(`good query: ${query}`, () => { assert.deepEqual(checkCss('a.css', `${query} { .a { gap: 0 } }`, ctx()).results, []); });
for (const [query, size] of [['@media (max-width: 599px)', '599px'], ['@media (599px < width < 600px)', '599px'], ['@container (inline-size > 601px)', '601px'], ['@media (min-width: 30rem)', '30rem'], ['@custom-media --small (width < 500px)', '500px']]) test(`bad query: ${query}`, () => {
  const text = query.startsWith('@custom') ? `${query};` : `${query} { .a { gap: 0 } }`, { results } = checkCss('a.css', text, ctx());
  assert.deepEqual(results.map((f) => [f.kind, f.value]), [['unknown breakpoint', size]]);
});
const inQuery = (query, body) => css(`${query} { .a { ${body} } }`).map((f) => `${f.kind} ${f.value}`);
const HIGH_CONTRAST = '@media (forced-colors: active)';
for (const body of ['color: GrayText', 'background-color: Highlight', 'color: highlighttext !important', 'border: var(--border-width-default) solid ButtonBorder', 'outline-color: CanvasText', 'box-shadow: inset 0 0 0 var(--border-width-focus) Canvas', '--superui-line: LinkText', 'fill: ButtonText', 'color: AccentColorText', 'color: SelectedItem']) {
  test(`high contrast, good: ${body}`, () => assert.deepEqual(inQuery(HIGH_CONTRAST, body), []));
  for (const query of ['@media (forced-colors: none)', '@media (prefers-contrast: more)', '@media not (forced-colors: active)', '@media (forced-colors: active) or (hover: hover)', '@media (forced-colors: active), print', '@supports (forced-color-adjust: none)']) test(`${query}, bad: ${body}`, () => assert.equal(inQuery(query, body).length, 1));
  test(`no query, bad: ${body}`, () => assert.equal(css(`.a { ${body} }`).length, 1));
}
for (const [body, value] of [['color: #fff', '#fff'], ['color: rgb(0 0 0)', 'rgb(0 0 0)'], ['color: red', 'red'], ['background: linear-gradient(Canvas, white)', 'white'], ['--superui-line: navy', 'navy'], ['color: var(--color-text-default, black)', 'black'], ['color: color-mix(in srgb, Canvas, CanvasText)', 'color-mix(in srgb, Canvas, CanvasText)'], [`background-image: url("data:image/svg+xml,%3Csvg fill='%23000'%3E%3C/svg%3E")`, '%23000']]) test(`high contrast, bad: ${body}`, () => assert.deepEqual(inQuery(HIGH_CONTRAST, body), [`raw colour ${value}`]));
test('high contrast, bad: a size is still a size', () => assert.deepEqual(inQuery(HIGH_CONTRAST, 'outline: 2px solid Highlight'), ['raw focus ring 2px']));
for (const query of ['@media (forced-colors:active)', '@media screen and (FORCED-COLORS: active)', '@media (forced-colors: active) and (width >= 600px)']) test(`good query for system colours: ${query}`, () => assert.deepEqual(inQuery(query, 'color: GrayText'), []));
test('system colours are fine in blocks inside and around the query', () => {
  assert.deepEqual(css('.a { @media (forced-colors: active) { color: GrayText } }'), []);
  assert.deepEqual(css('@media (forced-colors: active) { @media (hover: hover) { .a { color: GrayText } } }'), []);
  assert.equal(css('@media (forced-colors: active) { .a { color: GrayText } } .b { color: GrayText }').length, 1);
});
test('with no list, every screen size fails', () => { const r = checkCss('a.css', '@media (width < 600px) { .a { gap: 0 } }', { ...ctx(), tokens: new Map() }); assert.equal(r.results.length, 1); assert.equal(r.breakpoints.length, 1); });

test('moving a finding keeps its key; changing its place or value does not', () => {
  const key = (text) => findingKey(css(text)[0]);
  assert.equal(key('.a { gap: 4px }'), key('\n\n.z { color: inherit }\n.a { gap:  4px; }'));
  assert.notEqual(key('.a { gap: 4px }'), key('.b { gap: 4px }')); assert.notEqual(key('.a { gap: 4px }'), key('.a { gap: 6px }'));
});
test('an allowed value needs a reason, and must still be there', () => {
  const [f] = css('.a { inline-size: 35% }'), k = findingKey(f);
  assert.equal(compare([f], { [k]: 'part of the drawing of the tick' }).allowed.length, 1);
  assert.deepEqual(compare([f], { [k]: 'ok' }).weak, [k]); assert.deepEqual(compare([], { [k]: 'part of the drawing of the tick' }).unused, [k]);
});

test('the command: a problem, a fix, an allowed value, an entry nobody uses', () => {
  const root = mkdtempSync(join(tmpdir(), 'tokens-')), at = (...p) => join(root, ...p);
  try {
    const script = join(dirname(fileURLToPath(import.meta.url)), 'check-tokens.mjs');
    for (const d of ['t/primitive', 't/semantic', 't/component', 'c/Button', 'c/Card', 's']) mkdirSync(at(d), { recursive: true });
    writeFileSync(at('t/semantic/spacing.json'), '{"spacing":{"component":{"medium":{"$value":"12px","$type":"dimension"}}}}');
    const put = (name, text) => writeFileSync(at('c', name, `${name}.css`), text);
    const run = (...args) => spawnSync(process.execPath, [script, '--tokens', at('t'), '--components', at('c'), '--allowed', at('s'), ...args], { encoding: 'utf8' });
    put('Button', '.a { gap: 0 }'); put('Card', '.b { gap: 4px }');
    assert.equal(run().status, 1); assert.match(run().stdout, /Card\/Card\.css:1 .*4px/); assert.equal(run('Button').status, 0);
    put('Card', '.b { gap: var(--spacing-component-medium) }'); assert.equal(run().status, 0);
    put('Card', '.b { inline-size: 35% }'); const [f] = checkFolder(at('c/Card'), 'Card', tokens, ts).results;
    writeFileSync(at('s/Card.json'), JSON.stringify({ allow: { [findingKey(f)]: 'part of the drawing of the tick' } })); assert.equal(run().status, 0);
    put('Card', '.b { gap: 0 }'); assert.match(run().stdout, /allowed, but no longer there/); assert.equal(run().status, 1);
    assert.equal(run('Nothing').status, 2); assert.equal(run('--wrong').status, 2);
    writeFileSync(at('s/Old.json'), '{}'); assert.match(run().stdout, /Old\.json belongs to no component/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
test('test files and stories are not read', () => {
  const root = mkdtempSync(join(tmpdir(), 'tokens-'));
  try { writeFileSync(join(root, 'Button.test.tsx'), 'const GAP = 8'); writeFileSync(join(root, 'Button.stories.tsx'), 'const GAP = 8'); writeFileSync(join(root, 'Button.css'), '.a { gap: 0 }'); assert.equal(checkFolder(root, 'Button', tokens, ts).files, 1); } finally { rmSync(root, { recursive: true, force: true }); }
});
