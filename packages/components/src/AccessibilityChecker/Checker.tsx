import React, { useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { OpenWithIcon } from '@superuikit/icons/OpenWithIcon';
import { Button } from '../Button';
import type { AccessibilityCheckerCorner, AccessibilityCheckerProps } from './AccessibilityChecker';
import { checkPage, type FoundElement, type Problem } from './check';
import { keepCorner, nextCorner, readCorner, reveal } from './place';
import { watchPage } from './watchPage';
import '../page-styles/pageStyles.css';
import './AccessibilityChecker.css';

/* How many elements of one problem the list shows. */
const MOST_ELEMENTS = 20;

/* The words are English on any page, also on one that is read from right to left. */
const ENGLISH = { lang: 'en', dir: 'ltr' } as const;

const count = (number: number, one: string, many: string) => `${number} ${number === 1 ? one : many}`;

/* ─── Highlight ──────────────────────────────────────────────────────────────── */

/** A frame on top of the page, so nothing in the page changes. It follows the element. */
function Highlight({ element }: { element: Element }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const follow = () => {
      const box = element.getBoundingClientRect();
      if (ref.current) {
        const { style } = ref.current;
        style.setProperty('inset-block-start', `${box.top}px`);
        style.setProperty('left', `${box.left}px`);
        style.setProperty('inline-size', `${box.width}px`);
        style.setProperty('block-size', `${box.height}px`);
      }
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [element]);
  return <div ref={ref} className="superui-checker__highlight" />;
}

/* ─── One problem ────────────────────────────────────────────────────────────── */

interface ProblemItemProps {
  problem: Problem;
  isOpen: boolean;
  onToggle: () => void;
  shown: Element | null;
  onShow: (element: Element | null) => void;
}

function ProblemItem({ problem, isOpen, onToggle, shown, onShow }: ProblemItemProps) {
  const { elements } = problem;
  const partId = useId();
  const renderElement = ({ element, path, detail }: FoundElement) => {
    const isShown = element !== null && shown === element;
    return (
      <li key={path} className="superui-checker__element">
        <span className="superui-checker__place">
          <code className="superui-checker__path">{path}</code>
          {detail && <span className="superui-checker__detail">{detail}</span>}
        </span>
        <Button
          kind="secondary"
          size="mini"
          disabled={!element?.isConnected}
          aria-label={`${isShown ? 'Hide the frame' : 'Show on the page'}: ${path}`}
          onClick={() => onShow(isShown ? null : element)}
        >
          {isShown ? 'Hide' : 'Show'}
        </Button>
      </li>
    );
  };
  return (
    <li className="superui-checker__problem">
      <h3 className="superui-checker__title">
        <button type="button" className="superui-checker__opener" aria-expanded={isOpen} aria-controls={isOpen ? partId : undefined} onClick={onToggle}>
          <span>{problem.problem}</span>
          <KeyboardArrowDownIcon className="superui-checker__arrow" />
        </button>
      </h3>
      {isOpen && (
        <div id={partId} className="superui-checker__part">
          <h4 className="superui-checker__label">Who has trouble</h4>
          <p className="superui-checker__text">{problem.who}.</p>
          <h4 className="superui-checker__label">How to fix it</h4>
          <p className="superui-checker__text">{problem.fix}</p>
          {problem.example && <pre className="superui-checker__example"><code>{problem.example}</code></pre>}
          {problem.hints.map((hint) => <p key={hint} className="superui-checker__hint">{hint}</p>)}
          <h4 className="superui-checker__label">Where it is</h4>
          <ul className="superui-checker__list">{elements.slice(0, MOST_ELEMENTS).map(renderElement)}</ul>
          {elements.length > MOST_ELEMENTS && (
            <p className="superui-checker__hint">And {elements.length - MOST_ELEMENTS} more</p>
          )}
          <p className="superui-checker__hint">The name of this rule is <code>{problem.id}</code>.</p>
        </div>
      )}
    </li>
  );
}

/* ─── The tool ───────────────────────────────────────────────────────────────── */

export function Checker({ corner = 'bottom-start', defaultIsOpen = false, ignore }: AccessibilityCheckerProps) {
  const [problems, setProblems] = useState<Problem[] | null>(null);
  const [isOpen, setIsOpen] = useState(defaultIsOpen);
  const [shown, setShown] = useState<Element | null>(null);
  const [movedTo, setMovedTo] = useState(readCorner);
  /* Undefined until people open or close one. Then the first one is open. */
  const [openProblem, setOpenProblem] = useState<string | null | undefined>(undefined);
  /* Only while it shows an element that it would cover. */
  const [awayTo, setAwayTo] = useState<AccessibilityCheckerCorner | null>(null);
  const home = movedTo ?? corner;
  const place = awayTo ?? home;
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /* Only spoken after people ask for a check, so it doesn't talk while they work. */
  const [message, setMessage] = useState('');
  const isAskedRef = useRef(false);
  const watcherRef = useRef<ReturnType<typeof watchPage> | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const ignored = (ignore ?? []).join(' ');

  useEffect(() => {
    const watcher = watchPage(async (pause) => {
      const next = await checkPage(ignored.split(' '), pause);
      if (!next) return false;
      setProblems(next);
      if (isAskedRef.current) {
        isAskedRef.current = false;
        setMessage(`Checked. ${count(next.filter(({ isSure }) => isSure).length, 'problem', 'problems')} found.`);
      }
      return true;
    });
    watcherRef.current = watcher;
    return watcher.stop;
  }, [ignored]);

  /* An element that left the page has no place to show. */
  useEffect(() => {
    if (shown && !shown.isConnected) setShown(null);
  }, [problems, shown]);

  /* The list gets lower while it shows an element, so this measures it after that. */
  useLayoutEffect(() => {
    setAwayTo(null);
    if (!shown || !rootRef.current) return;
    const next = reveal(shown, rootRef.current, home);
    if (next !== home) setAwayTo(next);
    /* The button that people pressed stays in view in the lower list. */
    const { activeElement } = document;
    if (panelRef.current?.contains(activeElement)) activeElement?.scrollIntoView?.({ block: 'nearest' });
  }, [shown, home]);

  const move = () => {
    const next = nextCorner(place, panelRef.current);
    setShown(null);
    setMovedTo(next);
    keepCorner(next);
  };

  const close = () => {
    setIsOpen(false);
    setShown(null);
    toggleRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Escape' || !isOpen) return;
    /* A dialog of the app stays open. */
    event.preventDefault();
    event.nativeEvent.stopPropagation();
    close();
  };

  const sure = problems?.filter(({ isSure }) => isSure) ?? [];
  const unsure = problems?.filter(({ isSure }) => !isSure) ?? [];
  const summary = !problems
    ? 'Checking the page…'
    : sure.length
      ? count(sure.length, 'accessibility problem', 'accessibility problems')
      : unsure.length
        ? `${count(unsure.length, 'thing', 'things')} to look at yourself`
        : 'Nothing found';
  const keyOf = ({ id, isSure }: Problem) => `${id} ${isSure}`;
  const [first] = [...sure, ...unsure];
  const openKey = openProblem === undefined ? first && keyOf(first) : openProblem;

  const renderList = (list: Problem[]) => (
    <ul className="superui-checker__list">
      {list.map((problem) => (
        <ProblemItem
          key={keyOf(problem)}
          problem={problem}
          isOpen={openKey === keyOf(problem)}
          onToggle={() => {
            setOpenProblem(openKey === keyOf(problem) ? null : keyOf(problem));
            setShown(null);
          }}
          shown={shown}
          onShow={setShown}
        />
      ))}
    </ul>
  );

  return createPortal(
    <div
      ref={rootRef}
      data-superui-checker=""
      role="region"
      aria-label="Accessibility checker"
      className={`superui-checker superui-checker--${place}`}
      onKeyDown={handleKeyDown}
    >
      {/* First, so the list lies on top of it. */}
      {shown && <Highlight element={shown} />}
      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          className={`superui-checker__panel${shown ? ' superui-checker__panel--showing' : ''}`}
          {...ENGLISH}
        >
          <div className="superui-checker__header">
            <h2 className="superui-checker__heading">{summary}</h2>
            <span className="superui-checker__tools">
              <Button kind="tertiary" size="compact" shape="circle" aria-label="Move the list to another corner" title="Move to another corner" startEnhancer={<OpenWithIcon />} onClick={move} />
              <Button kind="tertiary" size="compact" shape="circle" aria-label="Close the list" title="Close the list" startEnhancer={<CloseIcon />} onClick={close} />
            </span>
          </div>
          <div className="superui-checker__body" role="group" aria-label="Results" tabIndex={0}>
            {!problems && <p className="superui-checker__text">This takes a few seconds. It waits until the page is quiet.</p>}
            {problems?.length === 0 && (
              <>
                <p className="superui-checker__text">Good start. But the check finds only some problems, and can&apos;t tell if your page makes sense. So try it yourself:</p>
                <ol className="superui-checker__steps">
                  <li>Put the mouse away, and use only the keyboard.</li>
                  <li>Zoom in to 200%. Can you still read and reach everything?</li>
                  <li>Turn on a screen reader, and listen to the page.</li>
                </ol>
              </>
            )}
            {renderList(sure)}
            {unsure.length > 0 && (
              <>
                <h2 className="superui-checker__heading superui-checker__heading--second">Look at these yourself</h2>
                <p className="superui-checker__text">These may be fine. The check can&apos;t tell, for example because there is a picture behind the text.</p>
                {renderList(unsure)}
              </>
            )}
          </div>
          <div className="superui-checker__footer">
            {problems?.length !== 0 && (
              <p className="superui-checker__text">
                This finds only some problems. Also try the page with a keyboard, a screen reader and zoom.
              </p>
            )}
            <Button
              kind="secondary"
              size="compact"
              onClick={() => {
                isAskedRef.current = true;
                setMessage('');
                watcherRef.current?.checkNow();
              }}
            >
              Check again
            </Button>
          </div>
        </div>
      )}
      <Button
        ref={toggleRef}
        {...ENGLISH}
        kind={sure.length ? 'dangerPrimary' : 'secondary'}
        size="compact"
        shape="pill"
        className="superui-checker__toggle"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
      >
        {summary}
      </Button>
      <span role="status" {...ENGLISH} className="superui-checker__status">{message}</span>
    </div>,
    document.body
  );
}
