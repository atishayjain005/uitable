export interface SortState {
  columnId: string;
  direction: "ascending" | "descending";
}

export interface Column<Row> {
  id: string;
  header: string;
  value: (row: Row) => string | number;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function getVisibleRows<Row>(
  rows: readonly Row[],
  columns: readonly Column<Row>[],
  query: string,
  sort: SortState | null,
): readonly Row[] {
  const search = query.trim().toLocaleLowerCase();
  const filtered = search
    ? rows.filter(row => columns.some(column =>
        String(column.value(row)).toLocaleLowerCase().includes(search),
      ))
    : rows;

  const column = columns.find(column => column.id === sort?.columnId);
  if (!sort || !column) return filtered;
  const direction = sort.direction === "ascending" ? 1 : -1;

  return [...filtered].sort((left, right) => {
    const a = column.value(left);
    const b = column.value(right);
    const comparison = typeof a === "number" && typeof b === "number"
      ? a - b
      : collator.compare(String(a), String(b));
    return direction * comparison;
  });
}
