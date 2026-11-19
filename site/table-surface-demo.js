// Firehorse site: the table surface (TBL-5) at every level, from one set of fields and rows.
// Sample data only: companies, people, work and figures are invented.
// Two sets: the client pipeline (data, grid, simple, compact, list, card, sidecar, gallery, board, matrix) and this
// week's work (tree, timeline), which has a parent field, start and due dates, progress and dependencies.
import { TableSurface } from "./table-surface.js";

const stages = [{ value: "Lead", tone: "sky" }, { value: "Qualified", tone: "teal" }, { value: "Proposal", tone: "amber" }, { value: "Won", tone: "lime" }, { value: "Lost", tone: "rose" }];
const services = [{ value: "Design system", tone: "fuchsia" }, { value: "Website", tone: "violet" }, { value: "AI agents", tone: "sky" }, { value: "Automation", tone: "orange" }, { value: "Consulting", tone: "teal" }];
const org = (label, tone) => ({ id: label.toLowerCase().replace(/[^a-z]+/g, ""), label, kind: "organization", tone, href: "#" });
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

const pipeline = {
  title: "Client pipeline", eyebrow: "Organizations · pipeline", icon: "briefcase", primary: "org",
  fields: [
    { key: "org", label: "Company", semanticType: "entity_reference", entity: "organization", width: "15rem" },
    { key: "contact", label: "Contact", type: "user" },
    { key: "stage", label: "Stage", type: "status", options: stages },
    { key: "services", label: "Services", type: "multi", options: services, width: "14rem" },
    { key: "value", label: "Value", type: "currency" },
    { key: "next", label: "Next step", type: "date", overdue: true },
    { key: "owner", label: "Owner", type: "user" },
    { key: "website", label: "Website", type: "url", width: "13rem" },
  ],
  rows: [
    ["Northwind Labs", "sky", "Ava", "Proposal", ["Design system", "Website"], 38200, 3, "Mateo", "northwind"],
    ["Halcyon Health", "teal", "Cole", "Won", ["AI agents"], 24650, -6, "Ruth", "halcyon"],
    ["Tastin & Co", "violet", "Eleanor", "Qualified", ["Website", "Automation"], 18900, 8, "Mateo", "tastin"],
    ["Juniper Dental", "lime", "Maya", "Proposal", ["AI agents", "Automation"], 15750, -2, "Ruth", "juniper"],
    ["Lumen Legal", "fuchsia", "Ray", "Lost", ["Design system"], 12300, -14, "Isla", "lumenlegal"],
    ["Kestrel Freight", "amber", "Isla", "Lead", ["Consulting"], 9400, 14, "Mateo", "kestrel"],
  ].map(([name, tone, contact, stage, svc, value, next, owner, slug], i) => ({
    id: `r${i + 1}`, org: org(name, tone), contact: { name: contact }, stage, services: svc, value, next: day(next), owner: { name: owner }, website: `https://${slug}.example/work`,
  })),
};

const states = [{ value: "Done", tone: "lime" }, { value: "Moving", tone: "sky" }, { value: "Waiting", tone: "amber" }, { value: "Planned", tone: "violet" }];
const tags = [{ value: "Firehorse", tone: "accent" }, { value: "Helm", tone: "sky" }, { value: "Design", tone: "fuchsia" }, { value: "Release", tone: "rose" }, { value: "Code", tone: "teal" }];
const ref = (id, label) => ({ id, label });
const work = {
  title: "This week", eyebrow: "Helm · work", icon: "calendar-days", primary: "work", parent: "parent",
  fields: [
    { key: "work", label: "Work", type: "text", width: "22rem" },
    { key: "summary", label: "Summary", type: "long" },
    { key: "tags", label: "Tags", type: "tags", options: tags },
    { key: "status", label: "Status", type: "status", options: states },
    { key: "owner", label: "Owner", type: "user" },
    { key: "start", label: "Starts", type: "date" },
    { key: "due", label: "Due", type: "date" },
    { key: "progress", label: "Progress", type: "progress" },
    { key: "depends", label: "Depends on", type: "link" },
    { key: "parent", label: "Part of", semanticType: "entity_reference", parent: true },
  ],
  rows: [
    { id: "w1", work: "Firehorse data tables relay", summary: "One table surface with every level, the Display menu and state that sticks.", tags: ["Firehorse", "Design"], status: "Moving", owner: { name: "Claude" }, start: day(-2), due: day(4), progress: 60 },
    { id: "w2", work: "Display menu", summary: "The wide Rich menu for picking how a value is shown.", tags: ["Firehorse"], status: "Done", owner: { name: "Claude" }, start: day(-2), due: day(-1), progress: 100, parent: ref("w1", "Firehorse data tables relay") },
    { id: "w3", work: "Table surface: seven levels", summary: "Data, grid, simple, compact, list, card and sidecar from one set of rows.", tags: ["Firehorse", "Code"], status: "Moving", owner: { name: "Claude" }, start: day(-1), due: day(2), progress: 70, depends: [ref("w2", "Display menu")], parent: ref("w1", "Firehorse data tables relay") },
    { id: "w4", work: "Tree, timeline, gallery", summary: "The levels that need more from the data, offered only when it can fill them.", tags: ["Firehorse", "Code"], status: "Planned", owner: { name: "Claude" }, start: day(1), due: day(3), progress: 0, depends: [ref("w3", "Table surface: seven levels")], parent: ref("w1", "Firehorse data tables relay") },
    { id: "w5", work: "Freeze and tag v1.1.0", summary: "Freeze the library, tag it and announce it.", tags: ["Release"], status: "Moving", owner: { name: "Rascode" }, start: day(0), due: day(1), progress: 40 },
    { id: "w6", work: "Launch", summary: "The release goes out.", tags: ["Release"], status: "Planned", owner: { name: "Rascode" }, start: day(2), due: day(2), progress: 0, parent: ref("w5", "Freeze and tag v1.1.0") },
    { id: "w7", work: "Helm sweep", summary: "Every Helm table names its level and moves onto the surface.", tags: ["Helm", "Code"], status: "Waiting", owner: { name: "Cursor" }, start: day(3), due: day(6), progress: 0, depends: [ref("w4", "Tree, timeline, gallery")] },
    { id: "w8", work: "Firehorse Social", summary: "Brand profiles designed once, every platform's header, avatar and bio derived.", tags: ["Design"], status: "Planned", owner: { name: "Rascode" }, progress: 0 },
  ],
};

const toast = (msg) => window.fhToast?.(msg);
for (const el of document.querySelectorAll("[data-fh-surface-demo]")) {
  const level = el.dataset.fhSurfaceDemo;
  const set = ["tree", "timeline"].includes(level) ? work : pipeline;
  const t = new TableSurface(el, {
    id: `surface-${level}${el.dataset.surfaceRecords ? `-${el.dataset.surfaceRecords}` : ""}`, store: false, level, tone: "sky", currency: "USD", ...set,
    rows: set.rows.map((r) => ({ ...r })),
    options: level === "card" && el.dataset.surfaceRecords ? { records: el.dataset.surfaceRecords } : undefined,
  });
  el.fhTable = t;
  const name = (row) => row.org?.label ?? row.work ?? "Record";
  el.addEventListener("fh:title-change", (e) => toast(`Renamed to "${e.detail.title}": wire fh:title-change to your save.`));
  el.addEventListener("fh:change", (e) => toast(`${name(e.detail.row)}: ${e.detail.key} saved. Wire fh:change to your save.`));
  el.addEventListener("fh:freeze-change", (e) => toast(`${name(e.detail.row)} ${e.detail.frozen ? "frozen" : "unfrozen"}. Wire fh:freeze-change to your save.`));
  el.addEventListener("fh:row-action", (e) => e.detail.action !== "freeze" && toast(`${name(e.detail.row)}: ${e.detail.action}. Wire fh:row-action to your app.`));
  el.addEventListener("fh:bulk-action", (e) => toast(`${e.detail.rows.length} records: ${e.detail.action}. Wire fh:bulk-action to your app.`));
}
