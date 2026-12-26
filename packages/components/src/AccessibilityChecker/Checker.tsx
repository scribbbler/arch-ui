import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import type { AccessibilityCheckerProps } from './AccessibilityChecker';
import { checkPage, type FoundElement, type Problem } from './check';
import { watchPage } from './watchPage';
import './AccessibilityChecker.css';

/* How many elements of one problem the list shows. */
const MOST_ELEMENTS = 20;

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
  shown: Element | null;
  onShow: (element: Element | null) => void;
}

function ProblemItem({ problem, shown, onShow }: ProblemItemProps) {
  const { elements } = problem;
  const renderElement = ({ element, path }: FoundElement) => {
    const isShown = element !== null && shown === element;
    return (
      <li key={path} className="superui-checker__element">
        <code className="superui-checker__path">{path}</code>
        <Button
          kind="secondary"
          size="mini"
          disabled={!element?.isConnected}
          aria-pressed={isShown}
          aria-label={`Show on the page: ${path}`}
          onClick={() => onShow(isShown ? null : element)}
        >
          Show
        </Button>
      </li>
    );
  };
  return (
    <li className="superui-checker__problem">
      <h3 className="superui-checker__title">{problem.problem}</h3>
      <p className="superui-checker__text"><strong>Who:</strong> {problem.who}.</p>
      <p className="superui-checker__text"><strong>Fix:</strong> {problem.fix}</p>
      <p className="superui-checker__id">{count(elements.length, 'place', 'places')} · {problem.id}</p>
      <ul className="superui-checker__list">{elements.slice(0, MOST_ELEMENTS).map(renderElement)}</ul>
      {elements.length > MOST_ELEMENTS && (
        <p className="superui-checker__id">And {elements.length - MOST_ELEMENTS} more</p>
      )}
    </li>
  );
}

/* ─── The tool ───────────────────────────────────────────────────────────────── */

export function Checker({ corner = 'bottom-start', defaultIsOpen = false, ignore }: AccessibilityCheckerProps) {
  const [problems, setProblems] = useState<Problem[] | null>(null);
  const [isOpen, setIsOpen] = useState(defaultIsOpen);
  const [shown, setShown] = useState<Element | null>(null);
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

  const show = useCallback((element: Element | null) => {
    const isCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    element?.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
    setShown(element);
  }, []);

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
      : 'No problems found by the check';

  const renderList = (list: Problem[]) => (
    <ul className="superui-checker__list">
      {list.map((problem) => (
        <ProblemItem key={problem.id + String(problem.isSure)} problem={problem} shown={shown} onShow={show} />
      ))}
    </ul>
  );

  return createPortal(
    <div
      data-superui-checker=""
      role="region"
      aria-label="Accessibility checker"
      className={`superui-checker superui-checker--${corner}`}
      onKeyDown={handleKeyDown}
    >
      {isOpen && (
        <div id={panelId} className="superui-checker__panel">
          <div className="superui-checker__header">
            <h2 className="superui-checker__heading">{summary}</h2>
            <Button kind="tertiary" size="compact" shape="circle" aria-label="Close the list" startEnhancer={<CloseIcon />} onClick={close} />
          </div>
          <div className="superui-checker__body" role="group" aria-label="Problems" tabIndex={0}>
            {renderList(sure)}
            {unsure.length > 0 && (
              <>
                <h2 className="superui-checker__heading">Look at these yourself</h2>
                <p className="superui-checker__text">The check can&apos;t tell if these are fine, for example because of a picture behind the text.</p>
                {renderList(unsure)}
              </>
            )}
          </div>
          <div className="superui-checker__footer">
            <p className="superui-checker__text">
              This finds only some problems. Also use the page with a keyboard, with a screen reader, and zoomed in.
            </p>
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
      <span role="status" className="superui-checker__status">{message}</span>
      {shown && <Highlight element={shown} />}
    </div>,
    document.body
  );
}
