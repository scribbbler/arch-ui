import { forwardRef } from 'react';
import { LineBase, type LineBaseProps } from './LineBase';

export type AreaChartLayout = 'stacked' | 'percent' | 'overlap';

export interface AreaChartProps extends LineBaseProps {
  /** With more than one group: on top of each other, as shares of 100%, or each from zero. Defaults to 'stacked'. */
  layout?: AreaChartLayout;
}

/**
 * AreaChart
 *
 * Shows how an amount, and the parts it is made of, change over time.
 *
 * @example
 * <AreaChart
 *   title="Clay used"
 *   summary="Stoneware is most of what we use."
 *   data={[{ month: '2026-03', stoneware: 80, porcelain: 20 }]}
 *   x="month"
 *   y={['stoneware', 'porcelain']}
 * />
 */
export const AreaChart = forwardRef<HTMLElement, AreaChartProps>(function AreaChart(
  { layout = 'stacked', ...props },
  ref
) {
  const isAlone = !Array.isArray(props.y) || props.y.length === 1;
  /* One group has nothing to stand on, and a line on top shows it better. */
  const drawn = isAlone && layout === 'stacked' ? 'overlap' : layout;
  return <LineBase {...props} frameRef={ref} kind="area" layout={drawn} startAtZero />;
});
