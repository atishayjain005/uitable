import { useDeferredValue, useId, useMemo, useState } from "react";
import { getVisibleRows } from "./table-state";
import type { Column, SortState } from "./table-state";

interface UITableProps<Row> {
  caption: string;
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string | number;
}

const pageSizeOptions = [10, 25, 50];

export function UITable<Row>({ caption, columns, rows, rowKey }: UITableProps<Row>) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState | null>(null);
  const [requestedPage, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const deferredQuery = useDeferredValue(query);
  const visibleRows = useMemo(
    () => getVisibleRows(rows, columns, deferredQuery, sort),
    [rows, columns, deferredQuery, sort],
  );
  const pageCount = Math.max(1, Math.ceil(visibleRows.length / pageSize));
  const page = Math.min(requestedPage, pageCount - 1);
  const offset = page * pageSize;
  const pageRows = visibleRows.slice(offset, offset + pageSize);

  function sortBy(columnId: string) {
    setSort(current => ({
      columnId,
      direction: current?.columnId === columnId && current.direction === "ascending"
        ? "descending"
        : "ascending",
    }));
    setPage(0);
  }

  return (
    <section className="uitable" aria-labelledby={id + "-caption"}>
      <div className="uitable-toolbar">
        <label>
          Search rows
          <input type="search" value={query} aria-controls={id + "-table"} onChange={event => {
            setQuery(event.currentTarget.value);
            setPage(0);
          }} />
        </label>
        <label>
          Rows per page
          <select value={pageSize} onChange={event => {
            setPageSize(Number(event.currentTarget.value));
            setPage(0);
          }}>
            {pageSizeOptions.map(size => <option key={size}>{size}</option>)}
          </select>
        </label>
      </div>
      <div className="uitable-scroll" role="region" aria-labelledby={id + "-caption"} tabIndex={0}>
        <table id={id + "-table"}>
          <caption id={id + "-caption"}>{caption}</caption>
          <thead>
            <tr>
              {columns.map(column => {
                const direction = sort?.columnId === column.id ? sort.direction : undefined;
                return (
                  <th key={column.id} scope="col" aria-sort={direction}>
                    <button type="button" onClick={() => sortBy(column.id)}>
                      {column.header} <span aria-hidden="true">{direction === "ascending" ? "↑" : direction === "descending" ? "↓" : "↕"}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.map(row => (
              <tr key={rowKey(row)}>
                {columns.map(column => <td key={column.id}>{column.value(row)}</td>)}
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr><td colSpan={Math.max(columns.length, 1)}>{query.trim() ? "No matching rows." : "No rows to display."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="uitable-footer">
        <p role="status">
          {pageRows.length ? `${offset + 1}–${offset + pageRows.length} of ${visibleRows.length.toLocaleString()} rows` : "0 rows"}
        </p>
        <nav aria-label={caption + " pagination"}>
          <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <button type="button" disabled={page === pageCount - 1} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      </div>
    </section>
  );
}
