import React from 'react';
import { DragIndicatorIcon } from '@superuikit/icons/DragIndicatorIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
/* Their styles, for the drawings below. A real dialog would open over the page. */
import '../../../../packages/components/src/Dialog';
import '../../../../packages/components/src/DndList';
import { Grid } from '../../../../packages/components/src/Grid';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Menu } from '../../../../packages/components/src/Menu';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';
import '../samples/elevation.css';

/* ─── What floats ────────────────────────────────────────────────────────────── */

const RECIPES = [
  ['Lentil soup', '30 minutes'],
  ['Flat bread', '1 hour'],
  ['Bean salad', '15 minutes'],
  ['Apple cake', '50 minutes'],
];

const showRecipes = (isFloating: boolean) => () => (
  <Grid columns={2} gap="spacing-component-medium">
    {RECIPES.map(([name, time]) => (
      <Card key={name} className={isFloating ? 'docs-elevation-floating' : undefined}>
        <CardHeader>{name}</CardHeader>
        <CardBody>{time}</CardBody>
      </Card>
    ))}
  </Grid>
);

const STOPS = ['Harbor', 'Old town', 'Castle'];

/** Somebody holds the second row, and moves it down. */
const PickedUp = (): React.ReactElement => (
  <ul className="superui-dnd-list">
    {STOPS.map((stop) => (
      <li
        key={stop}
        className={`superui-dnd-list__item${stop === 'Old town' ? ' superui-dnd-list__item--dragging docs-elevation-picked' : ''}`}
      >
        <span className="superui-dnd-list__handle">
          <DragIndicatorIcon />
        </span>
        <span className="superui-dnd-list__label">{stop}</span>
      </li>
    ))}
  </ul>
);

const NothingMoves = (): React.ReactElement => (
  <div className="docs-elevation-rows">
    {STOPS.map((stop) => (
      <div key={stop} className="docs-elevation-row">
        {stop}
      </div>
    ))}
  </div>
);

/* ─── One layer at a time ────────────────────────────────────────────────────── */

const dialog = (title: string, back: string, main: React.ReactNode) => (
  <div className="superui-dialog docs-guidance__in-place">
    <div className="superui-dialog__title">{title}</div>
    <div className="superui-dialog__footer">
      <Button kind="tertiary">{back}</Button>
      {main}
    </div>
  </div>
);

const deleteDialog = dialog('Delete the plan?', 'Keep it', <Button kind="dangerPrimary">Delete</Button>);
const sendDialog = dialog('Send the invoice?', 'Not yet', <Button>Send</Button>);

const fileMenu = <Menu aria-label="Plan" items={[{ label: 'Share' }, { label: 'Move' }, { label: 'Delete', danger: true }]} />;

const FILES = ['Plan', 'Budget'];
const INVOICE = ['Invoice 48', 'Total: €120'];

const showDialog = (lines: string[], onTop: React.ReactElement, hasShade = true) => () => (
  <div className="docs-elevation-page docs-guidance__over docs-guidance__over--bottom">
    <div className="docs-elevation-page__lines">
      {lines.map((name) => (
        <Label key={name}>{name}</Label>
      ))}
    </div>
    {hasShade && <div className="docs-elevation-shade" />}
    {onTop}
  </div>
);

const Pile = (): React.ReactElement => (
  <div className="docs-elevation-pile">
    <div>
      <Label>Details</Label>
    </div>
    <div>{fileMenu}</div>
    <div>{deleteDialog}</div>
  </div>
);

/* ─── Shadow or line ─────────────────────────────────────────────────────────── */

const showMenu = (className?: string) => () => (
  <Menu aria-label="Photo" className={className} items={[{ label: 'Turn' }, { label: 'Cut' }, { label: 'Print' }]} />
);

const showName = (isSoft: boolean) => () => (
  <div className={isSoft ? 'docs-elevation-soft' : undefined}>
    <Field label="Name">
      <Input />
    </Field>
  </div>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  'Floating things': [
    {
      isFull: true,
      do: { show: showRecipes(false), reason: 'The cards are part of the page, so they are flat. The names stand out.' },
      dont: { show: showRecipes(true), reason: 'Every card floats, and the page has no quiet place.' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: () => <PickedUp />, reason: 'Somebody moves “Old town”. The shadow says that it is off the page now.' },
      dont: { show: () => <NothingMoves />, reason: 'The rows look loose, but nobody can move them.' },
    },
  ],
  'One layer at a time': [
    {
      isFull: true,
      isStill: true,
      do: { show: showDialog(FILES, deleteDialog), reason: 'The menu closed before the dialog opened. There is one thing to answer.' },
      dont: { show: () => <Pile />, reason: 'A dialog on a menu on a panel. Which one closes first?' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showDialog(INVOICE, sendDialog), reason: 'The page behind it is darker, so people see what comes first. Our dialog does this for you.' },
      dont: { show: showDialog(INVOICE, sendDialog, false), reason: 'Page and dialog are equally bright, and people try to press both.' },
    },
  ],
  'Shadows and lines': [
    {
      isFull: true,
      do: { show: showMenu(), reason: 'The shadow is enough to lift the menu.' },
      dont: { show: showMenu('docs-elevation-lined'), reason: 'A shadow says it floats, a thick line says it is chosen. Two signs for one menu.' },
    },
    {
      isFull: true,
      do: { show: showName(false), reason: 'A thin line shows where the field starts and ends.' },
      dont: { show: showName(true), reason: 'With only a soft shadow, the edge is hard to see. Some people see no field at all.' },
    },
  ],
};
