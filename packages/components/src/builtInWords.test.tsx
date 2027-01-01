import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import * as Ui from '.';
import { useWords } from './Locale/useWords';
import { clearAnnouncer } from './test-utils/announcements';
import { findBuiltInWords } from './test-utils/builtInWords';
import { listSources, readSource } from './test-utils/cascade';

/* See decisions/0054-keep-every-word-in-one-list.md. */

const { AppProvider, LocaleProvider, en_US } = Ui;

/* ─── In the code ────────────────────────────────────────────────────────────── */

/** Names that the browser translates, names of themes, and a tool for developers. */
const NOT_BUILT_IN = /^(PhoneInput\/countries|TimezonePicker\/zones|Theme\/|AccessibilityChecker\/)/;
/** A text that is only measured. */
const NOT_SHOWN = ['Charts/usePlotSize.ts:60 Sample 08'];

const code = listSources().filter((path) => /\.tsx?$/.test(path) && !NOT_BUILT_IN.test(path));
const labelFiles = code.filter((path) => path.endsWith('.labels.ts'));

describe('English words', () => {
  it('are found in a component', () => {
    const find = (jsx: string) => findBuiltInWords('A.tsx', `const A = ({ label = 'more', kind = 'more' }) => ${jsx};`);
    expect(find('<p aria-label={n ? "yes" : `${n} left`} className="big text">Two words</p>')).toEqual([
      'A.tsx:1 more', 'A.tsx:1 yes', 'A.tsx:1 0 left', 'A.tsx:1 Two words',
    ]);
    expect(find('<p>{given ?? "Close"}{key === "Escape" && words.close}</p>')).toEqual(['A.tsx:1 more', 'A.tsx:1 Close']);
  });

  it('are only in the .labels.ts files. Put new ones there, and in Locale', () => {
    const found = code.filter((path) => !path.endsWith('.labels.ts')).flatMap((path) => findBuiltInWords(path, readSource(path)));
    expect(found.filter((word) => !NOT_SHOWN.includes(word))).toEqual([]);
  });

  it('reach a component only through useWords', () => {
    /* `{ ...DEFAULT_LABELS, ...labels }` and `labels?.close ?? DEFAULT_LABELS.close` skip the words of the app. */
    const skips = code
      .filter((path) => !path.endsWith('.labels.ts') && !path.startsWith('Locale/'))
      .filter((path) => {
        const names = [...readSource(path).matchAll(/import (?!type)\{([^}]*)\} from ['"][^'"]*\.labels['"]/g)]
          .flatMap((match) => match[1].split(','))
          .map((name) => name.trim())
          .filter((name) => name && !name.startsWith('type '));
        const rest = readSource(path)
          .replace(/^(import|export)[\s\S]*?;$/gm, '')
          .replace(/useWords\('\w+', \w+/g, '');
        return names.some((name) => new RegExp(`\\b${name}\\b`).test(rest));
      });
    expect(skips).toEqual([]);
  });

  it('are all in en_US', async () => {
    const inList = new Set(Object.values(en_US).flatMap((words) => Object.values<unknown>(words)));
    const files = await Promise.all(
      labelFiles.map(async (path) => {
        const [folder, name] = path.replace('.labels.ts', '').split('/');
        const lists: Record<string, Record<string, unknown>> = await import(`./${folder}/${name}.labels.ts`);
        return [path, lists] as const;
      })
    );
    const missing = files.flatMap(([path, lists]) =>
      Object.values(lists).flatMap((list) =>
        Object.entries(list).filter(([, word]) => !inList.has(word)).map(([key]) => `${path} ${key}`)
      )
    );
    expect(missing).toEqual([]);
  });
});

/* ─── On the page ────────────────────────────────────────────────────────────── */

/** Puts ⟦section: ⟧ around every word, as a translation would change it. */
const mark = (section: string, words: unknown): unknown => {
  const wrap = (word: string) => `⟦${section}:${word}⟧`;
  if (typeof words === 'string') return wrap(words);
  if (typeof words === 'function') return (...values: unknown[]) => wrap(words(...values));
  if (Array.isArray(words)) return words.map((word) => mark(section, word));
  return Object.fromEntries(Object.entries(words as object).map(([key, word]) => [key, mark(section, word)]));
};
const marked = Object.fromEntries(
  Object.entries(en_US).map(([section, words]) => [section, mark(section, words)])
) as unknown as Ui.Locale;

const ATTRIBUTES = ['aria-label', 'aria-roledescription', 'aria-valuetext', 'aria-description', 'placeholder', 'title', 'alt'];

function readAll() {
  const words: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) words.push(walker.currentNode.textContent ?? '');
  for (const element of document.body.querySelectorAll('*')) {
    for (const name of ATTRIBUTES) words.push(element.getAttribute(name) ?? '');
  }
  return words.filter(Boolean);
}

/** Takes out the marked words, also those with others in them. */
function withoutMarked(text: string): string {
  const rest = text.replace(/⟦[^⟦⟧]*⟧/g, '');
  return rest === text ? text : withoutMarked(rest);
}

const no = () => undefined;
const day = new Date(2026, 2, 14);
const chart = { title: '1', summary: '1', data: [{ x: '1', y: 1 }], x: 'x', y: 'y', xName: '2' };
const file = { id: '1', name: '1', status: 'uploading' as const, progress: 10 };

/** Shows a message after a press. The place for messages has a name only while there is one. */
function Show({ with: useMessage }: { with: typeof Ui.useSnackbar | typeof Ui.useToast }) {
  const show = Object.values(useMessage())[0] as (message: { message: string; title: string }) => void;
  return <button type="button" onClick={() => show({ message: '1', title: '1' })}>3</button>;
}

/** Shows the words of each section. The app itself writes only digits. */
const cases: Record<keyof Ui.Locale, ReactElement> = {
  aiChat: <Ui.AiChat label="1"><Ui.AiMessage name="1">2</Ui.AiMessage></Ui.AiChat>,
  aiStart: <Ui.AiStart title="1" suggestions={['2']} onSelect={no} />,
  aiIntro: <Ui.AiIntro title="1" can={['2']} cannot={['3']} onDone={no} />,
  aiLauncher: <Ui.AiLauncher>1</Ui.AiLauncher>,
  aiFeedback: <Ui.AiFeedback defaultValue="down" onComment={no} />,
  aiMessage: <><Ui.AiLabel /><Ui.AiMessage status="failed" onRetry={no} /><Ui.AiMessage from="person" status="sending">1</Ui.AiMessage></>,
  aiPrompt: <Ui.AiPrompt label="1" onSend={no} isWorking onStop={no} />,
  aiSuggestions: <Ui.AiSuggestions items={['1']} onSelect={no} />,
  aiSource: <><Ui.AiSource title="1" isUnavailable /><Ui.AiSourceList items={[{ title: '1', href: '#', passage: '2' } as never]} /></>,
  alert: <Ui.Alert title="1" closeable onClose={no} />,
  appNavBar: <Ui.AppNavBar title="1" items={[{ label: '2', href: '#' }]} person={{ name: '3', items: [] }} />,
  avatar: <Ui.Avatar name="" />,
  avatarGroup: <Ui.AvatarGroup max={1}><i /><i /></Ui.AvatarGroup>,
  banner: <Ui.Banner title="1" onClose={no} />,
  bottomNavigation: <Ui.BottomNavigation maxItems={2} items={['1', '2', '3'].map((key) => ({ key, label: key, icon: null, badge: true }))} />,
  breadcrumbs: <Ui.Breadcrumbs items={[{ label: '1' }]} />,
  buttonTimed: <Ui.ButtonTimed initialTime={90} onTimeout={no} moreTime={30}>1</Ui.ButtonTimed>,
  calendar: <Ui.Calendar aria-label="1" value={day} isDateBlocked={() => true} />,
  card: <Ui.Card><Ui.CardHeader heading="1" onClose={no} /><Ui.CardMedia src="/a.jpg" alt="2" onPlay={no} /></Ui.Card>,
  carousel: <Ui.Carousel label="1"><i /><i /></Ui.Carousel>,
  charts: <Ui.BarChart {...chart} />,
  combobox: <Ui.Combobox options={[]} loading />,
  countdown: <Ui.Countdown label="1" duration={90} />,
  countryPicker: <Ui.CountryPicker />,
  datatable: (
    <>
      <Ui.DataTable data={[{ id: '1', a: true }]} columns={[{ key: 'a', title: '1', type: 'boolean', isFilterable: true }]} isSelectable isSearchable />
      <Ui.DataTable data={[]} columns={[{ key: 'a', title: '1' }]} />
      <table><tbody><Ui.TableLoadingRows columns={1} /></tbody></table>
    </>
  ),
  datepicker: <><Ui.Datepicker aria-label="1" /><Ui.DateRangePicker aria-label="1" clearable value={{ start: day, end: day }} /></>,
  dialog: <Ui.Dialog isOpen title="1" onClose={no} onConfirm={no}><Ui.OverlayCloseButton /></Ui.Dialog>,
  dndList: <Ui.DndList items={[{ id: '1', label: '1' }, { id: '2', label: '2' }]} removable hasMoveButtons onChange={no} />,
  drawer: <Ui.Drawer isOpen title="1" onClose={no}>2</Ui.Drawer>,
  durationPicker: <Ui.DurationPicker aria-label="1" value={90} clearable loading />,
  emptyState: <Ui.EmptyState title="1" isLoading />,
  fileupload: <Ui.FileUpload items={[file, { ...file, id: '2', status: 'failed' }]} onRemove={no} onRetry={no}>1</Ui.FileUpload>,
  fileUploaderBasic: <Ui.FileUploaderBasic />,
  formControl: <><Ui.FormControl optional><Ui.FormLabel>1</Ui.FormLabel></Ui.FormControl><Ui.FormControl readOnly><Ui.FormLabel>1</Ui.FormLabel></Ui.FormControl></>,
  formCounter: <Ui.FormCounter count={2} max={10} />,
  headerNavigation: <Ui.HeaderNavigation />,
  input: <><Ui.Input aria-label="1" type="password" revealable loading /><Ui.Input aria-label="1" clearable defaultValue="1" /></>,
  link: <Ui.Link href="#" target="_blank" external>1</Ui.Link>,
  list: <><Ui.List isLoading /><Ui.ListItem isLoading>1</Ui.ListItem></>,
  locationDot: <><Ui.LocationDot heading={90} /><Ui.LocationDot isLost /></>,
  mapControls: <Ui.MapControls onZoomIn={no} onZoomOut={no} onLocate={no} onLayersClick={no} locateStatus="denied" />,
  mapMarker: <><Ui.MapMarker /><Ui.MapMarker label="1" isDraggable position={{ x: 1, y: 1 }} /></>,
  menu: (
    <>
      <Ui.Menu searchable items={[{ label: '1', href: '#', target: '_blank' }]} />
      <Ui.MenuButton items={[]} defaultIsOpen>1</Ui.MenuButton>
    </>
  ),
  messageCard: <Ui.MessageCard heading="1" onClose={no} />,
  mobileHeader: <Ui.MobileHeader title="1" onBack={no} />,
  modal: <Ui.Modal isOpen onClose={no}><Ui.ModalHeader onClose={no}>1</Ui.ModalHeader></Ui.Modal>,
  notification: <Ui.Notification closeable onClose={no}>1</Ui.Notification>,
  pageControl: <Ui.PageControl numPages={3} />,
  pagination: <Ui.Pagination totalPages={9} showFirstLast hasPagePicker pageSizes={[10, 20]} />,
  paymentCard: <Ui.PaymentCard defaultValue="4111" clearable loading />,
  paymentCardCode: <Ui.PaymentCardCode />,
  paymentCardExpiry: <Ui.PaymentCardExpiry />,
  phoneInput: <Ui.PhoneInput />,
  pinCode: <Ui.PinCode length={4} loading />,
  placeMarker: <Ui.PlaceMarker name="1" kind="entrance" />,
  progressBar: <><Ui.ProgressBar label="1" value={40} status="paused" /><Ui.ProgressBar label="1" value={40} status="failed" /></>,
  progressCircle: <><Ui.ProgressCircle label="1" value={40} showValue /><Ui.ProgressCircle label="1" value={100} showValue /></>,
  progressSteps: <Ui.ProgressSteps currentStep={1} steps={[{ label: '1' }, { label: '2', optional: true }, { label: '3', error: true }] as never} />,
  rangeSlider: <Ui.RangeSlider aria-label="1" />,
  rating: <><Ui.Rating aria-label="1" /><Ui.Rating icon="face" aria-label="1" /><Ui.Rating isCompact value={4} reviewCount={2} /></>,
  searchField: <Ui.SearchField defaultValue="1" loading />,
  sectionHeading: <Ui.SectionHeading title="1" isLoading />,
  select: <Ui.Select aria-label="1" loading />,
  sheet: <Ui.Sheet isOpen title="1" onClose={no} onBack={no} step={1} stepCount={3}>2</Ui.Sheet>,
  sideNavigation: <Ui.SideNavigation />,
  skeletonGroup: <Ui.SkeletonGroup placeholder="1" />,
  skipNav: <Ui.SkipNav />,
  slideButton: <><Ui.SlideButton>1</Ui.SlideButton><Ui.SlideButton status="failed">1</Ui.SlideButton></>,
  snackbar: <Ui.SnackbarProvider><Show with={Ui.useSnackbar} /></Ui.SnackbarProvider>,
  spinner: <Ui.Spinner />,
  stepper: <Ui.Stepper value={1} onChange={no} />,
  systemBanner: <Ui.SystemBanner onClose={no}>1</Ui.SystemBanner>,
  tableColumnFilter: <Ui.TableColumnFilter column="1" options={['1', '2']} defaultValue={['1']} />,
  tag: <Ui.Tag closeable onRemove={no}>1</Ui.Tag>,
  tagGroup: <Ui.TagGroup tags={[{ id: '1', label: '1' }]} onAdd={no} onRemove={no} />,
  textarea: <Ui.Textarea aria-label="1" clearable loading defaultValue="1" />,
  tile: <Ui.Tile label="1" loading />,
  timepicker: <Ui.Timepicker aria-label="1" />,
  timezonePicker: <Ui.TimezonePicker aria-label="1" value={null} />,
  toast: <><Ui.ToastProvider><Show with={Ui.useToast} /></Ui.ToastProvider><Ui.Toast title="1" onClose={no} /></>,
  tooltip: <Ui.Tooltip content="1" isOpen hasCloseButton><button type="button">2</button></Ui.Tooltip>,
  tour: <Ui.Tour isOpen steps={[{ title: '1', content: '1' }, { title: '2', content: '2' }]} showDontShowAgain />,
  /* After people try to close it. */
  unsavedChanges: <Ui.Modal isOpen hasUnsavedChanges onClose={no}><Ui.ModalHeader onClose={no}>1</Ui.ModalHeader></Ui.Modal>,
};

/** What the browser writes in the language of the page. */
const FROM_BROWSER = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Su|Mo|Tu|We|Th|Fr|Sa|MM|DD|YYYY|AM|PM|hr|min|hours?|minutes?)\b/g;

describe('the words of the app', () => {
  afterEach(() => act(clearAnnouncer));

  it.each(Object.entries(cases))('replace the English ones of %s', async (section, element) => {
    render(<AppProvider locale={marked}>{element}</AppProvider>);
    if (section === 'unsavedChanges') await userEvent.keyboard('{Escape}');
    if (section === 'snackbar' || section === 'toast') await userEvent.click(screen.getByRole('button', { name: '3' }));
    if (section === 'aiChat') {
      const log = screen.getByRole('log');
      Object.defineProperty(log, 'scrollHeight', { value: 1000 });
      log.scrollTop = 10;
      fireEvent.scroll(log);
    }
    const words = readAll();
    expect(words.join('\n')).toContain(`⟦${section}:`);
    const english = words.map((text) => withoutMarked(text).replace(FROM_BROWSER, '')).filter((text) => /[A-Za-z]/.test(text));
    expect(english).toEqual([]);
  });
});

describe('useWords', () => {
  const english = { close: 'Close' };
  const read = (own?: { close?: string }, app: Ui.PartialLocale = {}) =>
    renderHook(() => useWords('modal', english, own), {
      wrapper: ({ children }) => <LocaleProvider locale={app}>{children}</LocaleProvider>,
    }).result.current.close;

  it("takes the component's own words, then those of the app, then English", () => {
    const app = { modal: { close: 'Schließen' } };
    expect(read({ close: 'Zumachen' }, app)).toBe('Zumachen');
    expect(read(undefined, app)).toBe('Schließen');
    expect(read({ close: undefined }, app)).toBe('Schließen');
    expect(read()).toBe('Close');
  });

  it('keeps English when the app gives something else than words', () => {
    expect(read(undefined, { modal: { close: null } } as never)).toBe('Close');
  });

  it('gives the same words again when nothing changed', () => {
    const { result, rerender } = renderHook(() => useWords('modal', english));
    const before = result.current;
    rerender();
    expect(result.current).toBe(before);
  });

  it('fills in groups of words one by one', () => {
    render(
      <AppProvider locale={{ paymentCard: { brands: { visa: 'V' } } }}>
        <Ui.PaymentCard defaultValue="4111" /><Ui.PaymentCard defaultValue="34" />
      </AppProvider>
    );
    expect(screen.getByText('V')).toBeInTheDocument();
    expect(screen.getByText('Amex')).toBeInTheDocument();
  });

  it('leaves a Menu without items empty, unless it has words of its own for that', () => {
    render(<AppProvider locale={{ menu: { empty: 'Leer' } }}><Ui.Menu items={[]} /></AppProvider>);
    expect(screen.queryByText('Leer')).toBeNull();
  });
});
