import { forwardRef } from 'react';
import { LineBase, type LineBaseProps } from './LineBase';

export interface LineChartProps extends LineBaseProps {
  /** Starts the numbers at zero. Defaults to true. Turn it off to see small changes in large numbers. */
  startAtZero?: boolean;
}

/**
 * LineChart
 *
 * Shows how numbers change over time. A missing value leaves a gap.
 *
 * @example
 * <LineChart
 *   title="Members"
 *   summary="Membership grew every month this spring."
 *   data={[{ month: '2026-03', members: 120 }, { month: '2026-04', members: 134 }]}
 *   x="month"
 *   y="members"
 * />
 */
export const LineChart = forwardRef<HTMLElement, LineChartProps>(function LineChart(
  { startAtZero = true, ...props },
  ref
) {
  return <LineBase {...props} frameRef={ref} kind="line" layout="overlap" startAtZero={startAtZero} />;
});
