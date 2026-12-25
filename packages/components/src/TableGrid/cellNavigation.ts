/** Lays the cells out as people see them. A cell over several columns or rows is in each of them. */
function getCellMap(grid: Element): HTMLElement[][] {
  const map: HTMLElement[][] = [];
  const rows = Array.from(grid.querySelectorAll('[role="row"]')).filter(
    (row) => row.closest('.superui-table-grid') === grid
  );
  rows.forEach((row, y) => {
    let x = 0;
    for (const cell of Array.from(row.children) as HTMLElement[]) {
      while (map[y]?.[x]) x++;
      const width = Number(cell.getAttribute('aria-colspan') ?? 1);
      const height = Number(cell.getAttribute('aria-rowspan') ?? 1);
      for (let down = 0; down < height; down++) {
        for (let along = 0; along < width; along++) {
          (map[y + down] ??= [])[x + along] = cell;
        }
      }
      x += width;
    }
  });
  return map;
}

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

/**
 * Gives what a key moves focus to, or null when the key isn't for the grid. Enter goes to the
 * control in a cell and Escape comes back, so arrows keep working inside a text field.
 */
export function getNextCell(event: React.KeyboardEvent, grid: Element): HTMLElement | null {
  const target = event.target as HTMLElement;
  const map = getCellMap(grid);
  const cell = map.flat().find((candidate) => candidate.contains(target));
  if (!cell) return null;
  if (target !== cell) return event.key === 'Escape' ? cell : null;
  if (event.key === 'Enter' || event.key === 'F2') return cell.querySelector<HTMLElement>(FOCUSABLE);

  const y = map.findIndex((row) => row.includes(cell));
  const x = map[y].indexOf(cell);
  const forward = getComputedStyle(grid).direction === 'rtl' ? -1 : 1;
  const isFar = event.ctrlKey || event.metaKey;

  /* Goes on in one direction until it's in another cell. */
  const walk = (stepX: number, stepY: number) => {
    let next: HTMLElement | undefined = cell;
    for (let i = 1; next === cell; i++) next = map[y + stepY * i]?.[x + stepX * i];
    return next ?? null;
  };

  switch (event.key) {
    case 'ArrowRight':
      return walk(forward, 0);
    case 'ArrowLeft':
      return walk(-forward, 0);
    case 'ArrowDown':
      return walk(0, 1);
    case 'ArrowUp':
      return walk(0, -1);
    case 'Home':
      return map[isFar ? 0 : y][0];
    case 'End':
      return map[isFar ? map.length - 1 : y].at(-1) ?? null;
    default:
      return null;
  }
}
