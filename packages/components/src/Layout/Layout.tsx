import React, { forwardRef } from 'react';
import type { ScreenSize } from '../responsive/responsive';
import './Layout.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

/** The space on both sides of the page. */
export type LayoutMargins = 'narrow' | 'fluid' | 'fixed';

export interface LayoutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'> {
  /**
   * The space on both sides of the header, content and footer. 'narrow' is always 16px.
   * 'fluid' grows with the screen: 16, 24 and 40px. 'fixed' does too, and keeps the content
   * in the middle, at most 1280px wide. Defaults to 'narrow'.
   */
  margins?: LayoutMargins;
  /** On screens narrower than this, the sidebar goes above the content. */
  stackBelow?: Exclude<ScreenSize, 'base'>;
  /** Layout sub-components. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

export interface LayoutSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'className'> {
  /** Section content. */
  children?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/**
 * LayoutHeader — renders a <header> element for the top area of the page.
 */
const LayoutHeader = forwardRef<HTMLElement, LayoutSectionProps>(
  function LayoutHeader({ children, className, ...rest }, ref) {
    const classes = ['superui-layout__header', className]
      .filter(Boolean)
      .join(' ');
    return (
      <header {...rest} ref={ref} className={classes}>
        {children}
      </header>
    );
  },
);

LayoutHeader.displayName = 'LayoutHeader';

/**
 * LayoutSidebar — renders an <aside> element for side navigation.
 */
const LayoutSidebar = forwardRef<HTMLElement, LayoutSectionProps>(
  function LayoutSidebar({ children, className, ...rest }, ref) {
    const classes = ['superui-layout__sidebar', className]
      .filter(Boolean)
      .join(' ');
    return (
      <aside {...rest} ref={ref} className={classes}>
        {children}
      </aside>
    );
  },
);

LayoutSidebar.displayName = 'LayoutSidebar';

/**
 * LayoutContent — renders a <main> element for the primary content area.
 */
const LayoutContent = forwardRef<HTMLElement, LayoutSectionProps>(
  function LayoutContent({ children, className, ...rest }, ref) {
    const classes = ['superui-layout__content', className]
      .filter(Boolean)
      .join(' ');
    return (
      <main {...rest} ref={ref} className={classes}>
        {children}
      </main>
    );
  },
);

LayoutContent.displayName = 'LayoutContent';

/**
 * LayoutFooter — renders a <footer> element for the bottom area of the page.
 */
const LayoutFooter = forwardRef<HTMLElement, LayoutSectionProps>(
  function LayoutFooter({ children, className, ...rest }, ref) {
    const classes = ['superui-layout__footer', className]
      .filter(Boolean)
      .join(' ');
    return (
      <footer {...rest} ref={ref} className={classes}>
        {children}
      </footer>
    );
  },
);

LayoutFooter.displayName = 'LayoutFooter';

/* ─── Layout ─────────────────────────────────────────────────────────────────── */

/**
 * Layout
 *
 * Page-level layout with header, sidebar, content, and footer areas.
 *
 * @example
 * <Layout>
 *   <LayoutHeader>App Header</LayoutHeader>
 *   <LayoutSidebar>Navigation</LayoutSidebar>
 *   <LayoutContent>Main content</LayoutContent>
 *   <LayoutFooter>Footer</LayoutFooter>
 * </Layout>
 */
const Layout = forwardRef<HTMLDivElement, LayoutProps>(
  function Layout({ margins = 'narrow', stackBelow, children, className, ...rest }, ref) {
    const classes = [
      'superui-layout',
      margins !== 'narrow' ? `superui-layout--${margins}` : '',
      stackBelow ? `superui-layout--stack-below-${stackBelow}` : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div {...rest} ref={ref} className={classes}>
        {children}
      </div>
    );
  },
);

Layout.displayName = 'Layout';

export { Layout, LayoutHeader, LayoutSidebar, LayoutContent, LayoutFooter };
export default Layout;
