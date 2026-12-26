import React, { useCallback, useEffect, useRef } from 'react';
import { useLockBodyScroll, useNavbarMobileSidebar, useNavbarSecondaryMenu } from '@docusaurus/theme-common/internal';
import NavbarMobileSidebarHeader from '@theme/Navbar/MobileSidebar/Header';
import NavbarMobileSidebarLayout from '@theme/Navbar/MobileSidebar/Layout';
import NavbarMobileSidebarPrimaryMenu from '@theme/Navbar/MobileSidebar/PrimaryMenu';
import NavbarMobileSidebarSecondaryMenu from '@theme/Navbar/MobileSidebar/SecondaryMenu';
import { FocusTrap } from '../../../../../../packages/components/src/FocusTrap';
import { useOverlayEscape } from '../../../../../../packages/components/src/FocusTrap/overlay';

/**
 * The menu on a phone. It covers the page, so focus goes in, stays in, and comes back to the
 * menu button when it closes. Escape closes it too.
 */
export default function NavbarMobileSidebar(): React.ReactElement | null {
  const { shown, shouldRender, toggle } = useNavbarMobileSidebar();
  const { shown: isInSection } = useNavbarSecondaryMenu();
  const trapRef = useRef<HTMLDivElement>(null);
  useLockBodyScroll(shown);
  useOverlayEscape(
    trapRef,
    shown,
    useCallback(() => toggle(), [toggle])
  );

  /* "Back to main menu" slides itself away. Focus goes to the menu that comes in its place. */
  useEffect(() => {
    const now = document.activeElement;
    if (!shown || (now !== document.body && !now?.closest('[inert]'))) return;
    trapRef.current
      ?.querySelector<HTMLElement>('.navbar-sidebar__item:not([inert]) a[href]')
      ?.focus({ preventScroll: true });
  }, [isInSection, shown]);

  if (!shouldRender) return null;

  return (
    <FocusTrap ref={trapRef} active={shown}>
      <div role={shown ? 'dialog' : undefined} aria-modal={shown || undefined} aria-label={shown ? 'Menu' : undefined}>
        <NavbarMobileSidebarLayout
          header={<NavbarMobileSidebarHeader />}
          primaryMenu={<NavbarMobileSidebarPrimaryMenu />}
          secondaryMenu={<NavbarMobileSidebarSecondaryMenu />}
        />
      </div>
    </FocusTrap>
  );
}
