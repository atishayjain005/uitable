// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { UITable } from "../src/UITable";
import { getVisibleRows } from "../src/table-state";
import type { Column } from "../src/table-state";

const rows = [
  { id: 10, name: "Orange" },
  { id: 2, name: "Apple" },
  { id: 5, name: "Pear" },
];
const columns: Column<(typeof rows)[number]>[] = [
  { id: "id", header: "ID", value: row => row.id },
  { id: "name", header: "Name", value: row => row.name },
];
const rowKey = (row: (typeof rows)[number]) => row.id;

afterEach(cleanup);

describe("UITable", () => {
  it("filters across columns and sorts numbers without mutating the data", () => {
    expect(getVisibleRows(rows, columns, "  PEAR ", null)).toEqual([rows[2]]);
    expect(getVisibleRows(rows, columns, "10", null)).toEqual([rows[0]]);
    expect(getVisibleRows(rows, columns, "", { columnId: "id", direction: "ascending" }))
      .toEqual([rows[1], rows[2], rows[0]]);
    expect(rows.map(rowKey)).toEqual([10, 2, 5]);
  });

  it("toggles sort direction and exposes it on the active header", () => {
    render(<UITable caption="Fruit" columns={columns} rows={rows} rowKey={rowKey} />);
    const sort = screen.getByRole("button", { name: "ID" });
    fireEvent.click(sort);
    expect(screen.getByRole("columnheader", { name: "ID" }).getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getAllByRole("row")[1].textContent).toBe("2Apple");
    fireEvent.click(sort);
    expect(screen.getByRole("columnheader", { name: "ID" }).getAttribute("aria-sort")).toBe("descending");
    expect(screen.getAllByRole("row")[1].textContent).toBe("10Orange");
  });

  it("returns to the first page on search and announces an empty result", async () => {
    const demoRows = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
    render(<UITable caption="Items" columns={columns} rows={demoRows} rowKey={rowKey} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("status").textContent).toBe("11–12 of 12 rows");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Item 1" } });
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("1–4 of 4 rows"));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "missing" } });
    await screen.findByText("No matching rows.");
    expect(screen.getByRole("status").textContent).toBe("0 rows");
  });
});
