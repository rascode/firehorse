// Firehorse site: the table surface (TBL-5) at every level, from one set of fields and rows.
// Sample data only: companies, people and figures are invented.
import { TableSurface } from "./table-surface.js";

const stages = [{ value: "Lead", tone: "sky" }, { value: "Qualified", tone: "teal" }, { value: "Proposal", tone: "amber" }, { value: "Won", tone: "lime" }, { value: "Lost", tone: "rose" }];
const services = [{ value: "Design system", tone: "fuchsia" }, { value: "Website", tone: "violet" }, { value: "AI agents", tone: "sky" }, { value: "Automation", tone: "orange" }, { value: "Consulting", tone: "teal" }];
const org = (label, tone) => ({ id: label.toLowerCase().replace(/[^a-z]+/g, ""), label, kind: "organization", tone, href: "#" });
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

const fields = [
  { key: "org", label: "Company", semanticType: "entity_reference", entity: "organization", width: "15rem" },
  { key: "contact", label: "Contact", type: "user" },
  { key: "stage", label: "Stage", type: "status", options: stages },
  { key: "services", label: "Services", type: "multi", options: services, width: "14rem" },
  { key: "value", label: "Value", type: "currency" },
  { key: "next", label: "Next step", type: "date", overdue: true },
  { key: "owner", label: "Owner", type: "user" },
  { key: "website", label: "Website", type: "url", width: "13rem" },
];
const rows = [
  ["Northwind Labs", "sky", "Ava", "Proposal", ["Design system", "Website"], 38200, 3, "Mateo", "northwind"],
  ["Halcyon Health", "teal", "Cole", "Won", ["AI agents"], 24650, -6, "Ruth", "halcyon"],
  ["Tastin & Co", "violet", "Eleanor", "Qualified", ["Website", "Automation"], 18900, 8, "Sam", "tastin"],
  ["Juniper Dental", "lime", "Maya", "Proposal", ["AI agents", "Automation"], 15750, -2, "Cole", "juniper"],
  ["Lumen Legal", "fuchsia", "Ray", "Lost", ["Design system"], 12300, -14, "Isla", "lumenlegal"],
  ["Kestrel Freight", "amber", "Isla", "Lead", ["Consulting"], 9400, 14, "Ava", "kestrel"],
].map(([name, tone, contact, stage, svc, value, next, owner, slug], i) => ({
  id: `r${i + 1}`, org: org(name, tone), contact: { name: contact }, stage, services: svc, value, next: day(next), owner: { name: owner }, website: `https://${slug}.example`,
}));

const toast = (msg) => window.fhToast?.(msg);
for (const el of document.querySelectorAll("[data-fh-surface-demo]")) {
  const level = el.dataset.fhSurfaceDemo;
  const t = new TableSurface(el, {
    id: `surface-${level}`, store: false, level, title: "Client pipeline", eyebrow: "Organizations · pipeline", icon: "briefcase", tone: "sky",
    primary: "org", currency: "USD", fields, rows: rows.map((r) => ({ ...r })),
  });
  el.fhTable = t;
  el.addEventListener("fh:title-change", (e) => toast(`Renamed to "${e.detail.title}": wire fh:title-change to your save.`));
  el.addEventListener("fh:change", (e) => toast(`${e.detail.row.org.label}: ${e.detail.key} saved. Wire fh:change to your save.`));
}
