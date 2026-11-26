import { createRoot } from "react-dom/client";
import { UITable } from "./UITable";
import type { Column } from "./table-state";
import "./styles.css";

const teams = ["Platform", "Design", "Support", "Operations"];
const priorities = ["Low", "Normal", "High"];

const issues = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  title: `Issue ${String(index + 1).padStart(4, "0")}`,
  team: teams[index % teams.length],
  priority: priorities[index % priorities.length],
}));

type Issue = (typeof issues)[number];

const columns: Column<Issue>[] = [
  { id: "id", header: "ID", value: issue => issue.id },
  { id: "title", header: "Issue", value: issue => issue.title },
  { id: "team", header: "Team", value: issue => issue.team },
  { id: "priority", header: "Priority", value: issue => issue.priority },
];

createRoot(document.getElementById("root")!).render(
  <main>
    <header>
      <h1>UITable</h1>
      <p>Search, sort and page through 5,000 sample issues.</p>
    </header>
    <UITable caption="Issue tracker" columns={columns} rows={issues} rowKey={issue => issue.id} />
  </main>,
);
