import React from 'react';
import { translate } from '@docusaurus/Translate';
import { OpenInNewIcon } from '@superuikit/icons/OpenInNewIcon';

export default function IconExternalLink(): React.ReactElement {
  return (
    <OpenInNewIcon
      size={16}
      className="docs-external-link-icon"
      aria-label={translate({
        id: 'theme.IconExternalLink.ariaLabel',
        message: '(opens in new tab)',
        description: 'The ARIA label for the external link icon',
      })}
    />
  );
}
