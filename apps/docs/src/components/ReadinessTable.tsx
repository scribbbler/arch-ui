import React from 'react';
import Link from '@docusaurus/Link';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../packages/components/src/Table';
import AccessibilityTest from './AccessibilityTest';
import { componentPages, groupPages } from './siteData';
import StatusBadge from './StatusBadge';

/** The status of every component, and the test for it if there is one. */
export default function ReadinessTable(): React.ReactElement {
  return (
    <div className="docs-readiness">
      {groupPages(componentPages).map(({ label, pages }) => (
        <Table key={label} caption={label}>
          <Thead>
            <Tr>
              <Th scope="col">Component</Th>
              <Th scope="col">Status</Th>
              <Th scope="col">Checked for accessibility</Th>
            </Tr>
          </Thead>
          <Tbody>
            {pages.map(({ page, url, title, status, accessibilityTest }) => (
              <Tr key={page}>
                <Td>
                  <Link to={url}>{title}</Link>
                </Td>
                <Td>
                  <StatusBadge status={status} />
                </Td>
                <Td>
                  {accessibilityTest ? <AccessibilityTest file={accessibilityTest} label="See the test" /> : 'Not yet'}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      ))}
    </div>
  );
}
