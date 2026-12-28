import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { FileUpload } from '../../../../packages/components/src/FileUpload';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <FileUpload
          onRemove={nothing}
          onRetry={nothing}
          items={[
            { id: '1', name: 'photo.jpg', status: 'failed', size: 910000 },
            { id: '2', name: 'report.pdf', status: 'done', size: 240000 },
          ]}
        >
          <span>
            <strong>Choose files</strong>, or drop them here
          </span>
        </FileUpload>
      </Box>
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
        need: 'optional',
        use: 'One file that people chose. The list shows after that.',
        find: '.superui-file-upload__item',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Status',
        need: 'optional',
        use: 'Says how the upload of a file is going.',
        find: '.superui-file-upload__item:last-child .superui-file-upload__item-status',
        side: 'bottom',
      },
      {
        name: 'Try again button',
        need: 'optional',
        use: 'Uploads a failed file again.',
        find: '.superui-file-upload__item--failed .superui-button',
        side: 'bottom',
        narrowSide: 'end',
      },
      {
        name: 'Remove button',
        need: 'optional',
        use: 'Takes a file off the list.',
        find: '.superui-file-upload__item:last-child .superui-file-upload__remove',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
