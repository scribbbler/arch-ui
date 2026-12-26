import React, { forwardRef, useContext } from 'react';
import { Button, type ButtonProps } from '../Button';
import { DIALOG_WORDS } from '../Dialog';
import { useWords } from '../Locale/useWords';
import { RequestCloseContext } from './useAskBeforeClose';

export type OverlayCloseButtonProps = Omit<ButtonProps<'button'>, 'as' | 'ref'>;

/**
 * OverlayCloseButton
 *
 * A button that closes the Modal, Drawer or Sheet it is in. If there are unsaved changes,
 * it asks first. It takes the props of `Button`, and says "Cancel" if you give it no words.
 *
 * @example
 * <Modal isOpen={isOpen} onClose={close} hasUnsavedChanges={isDirty}>
 *   <ModalHeader onClose={close}>Edit recipe</ModalHeader>
 *   <ModalBody>…</ModalBody>
 *   <ModalFooter>
 *     <OverlayCloseButton />
 *     <Button onClick={save}>Save recipe</Button>
 *   </ModalFooter>
 * </Modal>
 */
const OverlayCloseButton = forwardRef<HTMLButtonElement, OverlayCloseButtonProps>(
  function OverlayCloseButton({ kind = 'tertiary', onClick, children, ...rest }, ref) {
    const requestClose = useContext(RequestCloseContext);
    const { cancel } = useWords('dialog', DIALOG_WORDS);
    return (
      <Button
        ref={ref}
        kind={kind}
        onClick={(event: React.MouseEvent) => {
          onClick?.(event);
          if (!event.defaultPrevented) requestClose?.();
        }}
        {...rest}
      >
        {children ?? (rest['aria-label'] ? undefined : cancel)}
      </Button>
    );
  }
);

export { OverlayCloseButton };
export default OverlayCloseButton;
