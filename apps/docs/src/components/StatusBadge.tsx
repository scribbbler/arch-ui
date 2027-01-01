import React from 'react';
import { Badge, type BadgeVariant } from '../../../../packages/components/src/Badge';

/** How ready something is. The words are explained on /get-started/how-ready. */
const VARIANTS: Record<string, BadgeVariant> = {
  Draft: 'neutral',
  Beta: 'info',
  Stable: 'success',
  Deprecated: 'danger',
};

export default function StatusBadge({ status }: { status: string }): React.ReactElement {
  return <Badge variant={VARIANTS[status] ?? 'neutral'}>{status}</Badge>;
}
