# UITable

UITable is a reusable React and TypeScript data table for dashboards and internal tools. It combines typed column definitions, client-side search, numeric and text sorting, and pagination in a native HTML table.

The demo uses 5,000 synthetic issue records. Search updates the input immediately and defers filtering through React. Pagination limits how many rows are rendered at once. The table uses native controls, a caption, column headers with `aria-sort`, and a result count announced through a status region.

## Run the demo

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm test
npm run build
```

## Reuse the component

Import `UITable` from `src/UITable.tsx` and `Column` from `src/table-state.ts`. Pass a caption, rows, a stable row key, and typed columns. Each column defines an ID, a header, and a function that returns the value to display, filter, and sort. Include `src/styles.css` for the demo styling or supply your own.

This is an early release for client-side datasets. Server-backed filtering, virtualization, and performance measurements across browsers are future work.
