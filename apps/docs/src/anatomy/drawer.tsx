import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Drawer } from '../../../../packages/components/src/Drawer';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <div className="superui-drawer superui-drawer--end superui-drawer--open superui-drawer--visible superui-drawer--no-animate superui-drawer--with-parts docs-anatomy__in-place">
        <div className="superui-drawer__header">
          <div className="superui-drawer__title">Filters</div>
          <Button
            className="superui-drawer__close"
            kind="tertiary"
            size="small"
            shape="square"
            aria-label="Close"
            startEnhancer={<CloseIcon />}
          />
        </div>
        <div className="superui-drawer__body">
          <Checkbox checked onChange={nothing}>
            Only my files
          </Checkbox>
        </div>
        <div className="superui-drawer__footer">
          <Button fullWidth>Show 12 files</Button>
        </div>
      </div>
    ),
    real: () => (
      <Drawer isOpen onClose={nothing} title="Filters" footer={<Button fullWidth>Show 12 files</Button>}>
        <Checkbox checked onChange={nothing}>
          Only my files
        </Checkbox>
      </Drawer>
    ),
    parts: [
      /* Only in the table, as the picture shows the drawer alone. */
      {
        name: 'Overlay',
        need: 'optional',
        use: 'The shade over the page, when people must finish first.',
        find: '.superui-overlay',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'The panel at an edge of the screen.',
        find: '.superui-drawer',
      },
      {
        name: 'Title',
        need: 'optional',
        use: 'Says what the drawer is for.',
        find: '.superui-drawer__title',
        side: 'top',
      },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Closes the drawer. It comes with the title.',
        find: '.superui-drawer__close',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'required',
        use: 'Scrolls when there is a lot in it.',
        find: '.superui-drawer__body',
        side: 'end',
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Keeps the main action in view.',
        find: '.superui-drawer__footer .superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
