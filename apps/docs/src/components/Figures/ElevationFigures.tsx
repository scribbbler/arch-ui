import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader } from '../../../../../packages/components/src/Card';
import { Menu } from '../../../../../packages/components/src/Menu';
import { PlaceMarker } from '../../../../../packages/components/src/PlaceMarker';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { nothing } from '../Anatomy/types';
import '../Anatomy/Anatomy.css';
import Figure, { Panel } from './Figure';
import { readValues, type TokenValues } from './tokenValues';

/* Dialog and Sheet open on top of the whole page, so these have only their elements and classes. */
const LEVELS = [
  {
    name: 'None',
    use: 'Card',
    show: (
      <Card>
        <CardHeader>Team meeting</CardHeader>
        <CardBody>Friday, 14:00 to 15:00</CardBody>
      </Card>
    ),
  },
  {
    name: 'Small',
    use: 'Chosen segment',
    show: (
      <SegmentedControl
        aria-label="Period"
        activeId="week"
        onChange={nothing}
        options={[
          { id: 'week', label: 'Week' },
          { id: 'month', label: 'Month' },
        ]}
      />
    ),
  },
  { name: 'Medium', use: 'Place on a map', show: <PlaceMarker name="Café" icon={<LocalCafeIcon />} size="medium" /> },
  {
    name: 'Large',
    use: 'Menu',
    show: (
      <Menu
        aria-label="File"
        items={[
          { label: 'Share', icon: <ShareIcon /> },
          { label: 'Move', icon: <FolderIcon /> },
          { label: 'Delete', icon: <DeleteIcon />, danger: true },
        ]}
      />
    ),
  },
  {
    name: 'Overlay',
    use: 'Dialog',
    show: (
      <div className="superui-dialog docs-anatomy__in-place">
        <div className="superui-dialog__title">Delete this file?</div>
        <div className="superui-dialog__body">You can’t undo this.</div>
        <div className="superui-dialog__footer">
          <Button kind="tertiary">Cancel</Button>
          <Button>Delete</Button>
        </div>
      </div>
    ),
  },
  {
    name: 'Sheet',
    use: 'Sheet from the bottom',
    show: (
      <div className="docs-level__screen">
        <div className="superui-sheet docs-anatomy__in-place">
          <div className="superui-sheet__top">
            <header className="superui-sheet__header">
              <h2 className="superui-sheet__title">Payment</h2>
            </header>
          </div>
          <div className="superui-sheet__body">Pay by card or on delivery.</div>
          <footer className="superui-sheet__footer">
            <Button fullWidth>Continue</Button>
          </footer>
        </div>
      </div>
    ),
  },
];

/** The levels on the real components that use them. `names` picks some of them. */
export function ElevationLevels({ names }: { names?: string[] }): React.ReactElement {
  const levels = LEVELS.filter(({ name }) => !names || names.includes(name));
  return (
    <Figure
      label={`What has each shadow. ${levels.map(({ name, use }) => `${name}: ${use.toLowerCase()}`).join('. ')}.`}
    >
      <div className="docs-figure__grid docs-figure__grid--wide">
        {levels.map(({ name, use, show }) => (
          <Panel key={name} name={name} detail={use}>
            <div className={`docs-level docs-level--${name.toLowerCase()}`}>{show}</div>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}

const LAYERS: Record<string, string> = {
  base: 'Page',
  dropdown: 'Menu',
  sticky: 'Fixed bar',
  overlay: 'Shade',
  modal: 'Dialog',
  popover: 'Popover',
  toast: 'Toast',
  tooltip: 'Tooltip',
};

/** What covers what. Each layer has its real `z-index`, so the picture is as true as the token. */
export function StackingOrder({ values }: TokenValues): React.ReactElement {
  const layers = readValues(values)
    .map(([token, value]) => ({ layer: token.replace('z-semantic-', ''), height: Number(value) }))
    .filter(({ layer }) => LAYERS[layer])
    .sort((a, b) => a.height - b.height);
  return (
    <Figure label={`From the back to the front: ${layers.map(({ layer }) => LAYERS[layer].toLowerCase()).join(', ')}.`}>
      <div className="docs-layers">
        {layers.map(({ layer, height }) => (
          <div key={layer} className={`docs-layers__layer docs-layers__layer--${layer}`}>
            <span>{LAYERS[layer]}</span>
            <span>{height}</span>
          </div>
        ))}
      </div>
    </Figure>
  );
}
