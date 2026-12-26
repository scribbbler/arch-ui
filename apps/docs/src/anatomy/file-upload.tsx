import React from 'react';
import { FileUpload } from '../../../../packages/components/src/FileUpload';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <FileUpload
        onRemove={nothing}
        onRetry={nothing}
        items={[
          { id: '1', name: 'report.pdf', status: 'done', size: 240000 },
          { id: '2', name: 'photo.jpg', status: 'failed', size: 910000 },
        ]}
      >
        <span>
          Drop files here, or <strong>choose them</strong>
        </span>
      </FileUpload>
    ),
    parts: [
      {
        name: 'Drop area',
        need: 'required',
        use: 'People drop files here, or press it to choose.',
        find: '.superui-file-upload__zone',
        side: 'top',
      },
      {
        name: 'File',
        need: 'required',
        use: 'One file that people chose.',
        find: '.superui-file-upload__item',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Status',
        need: 'required',
        use: 'Says how the upload is going.',
        find: '.superui-file-upload__item:last-child .superui-file-upload__item-status',
        side: 'bottom',
        narrowSide: 'start',
      },
      {
        name: 'Try again button',
        need: 'optional',
        use: 'Uploads a failed file again.',
        find: '.superui-file-upload__item--failed .superui-button',
        side: 'bottom',
      },
      {
        name: 'Remove button',
        need: 'optional',
        use: 'Takes a file off the list.',
        find: '.superui-file-upload__remove',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
