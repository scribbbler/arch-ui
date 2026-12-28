import React from 'react';
import { MapControls } from '../../../../packages/components/src/MapControls';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => <MapControls onZoomIn={nothing} onZoomOut={nothing} onLocate={nothing} onLayersClick={nothing} />,
    parts: [
      {
        name: 'Layers button',
        need: 'optional',
        use: 'Opens the choice of map layers.',
        find: '.superui-map-controls__set .superui-button',
        side: 'end',
      },
      {
        name: 'Location button',
        need: 'optional',
        use: 'Moves the map to where people are.',
        find: '.superui-map-controls__set:nth-child(2) .superui-button',
        side: 'end',
      },
      {
        name: 'Zoom in button',
        need: 'optional',
        use: 'Shows a smaller area.',
        find: '.superui-map-controls__set:nth-child(3) .superui-button',
        side: 'end',
        isJoined: true,
      },
      {
        name: 'Zoom out button',
        need: 'optional',
        use: 'Shows a larger area.',
        find: '.superui-map-controls__set:nth-child(3) .superui-button:last-of-type',
        side: 'end',
        isJoined: true,
      },
    ],
  },
] satisfies AnatomyData;
