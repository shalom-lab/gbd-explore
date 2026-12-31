import readXlsxFile from "read-excel-file/node";
import { writeFile } from "node:fs/promises";
const source =
  "https://www.healthdata.org/sites/default/files/2025-11/GBD2023_Tool_outputs_and_indicators.xlsx";
const response = await fetch(source);
if (!response.ok) throw Error(response.statusText);
const sheet = await readXlsxFile(Buffer.from(await response.arrayBuffer()));
const tools = sheet[1].slice(2);
if (tools[0] !== "GBD Results tool" || tools.length !== 4)
  throw Error("Unexpected tool headings");
let category;
const rows = sheet.slice(2).map(([group, name, ...marks]) => {
  if (group) category = group;
  if (!name || !category) throw Error("Unexpected blank row");
  return { category, name, flags: marks.map((x) => x === "X") };
});
if (!rows.some((r) => r.name === "Incidence" && r.flags[0]))
  throw Error("Missing Incidence");
await writeFile(
  new URL("../src/coverage.json", import.meta.url),
  JSON.stringify({ source, tools, rows }, null, 2) + "\n",
);
const glossary =
  "https://www.healthdata.org/sites/default/files/2025-11/GBD2023_terms_definitions.xlsx";
const result = await fetch(glossary);
if (!result.ok) throw Error(result.statusText);
const terms = (await readXlsxFile(Buffer.from(await result.arrayBuffer())))
  .slice(1)
  .map((r) => r[0].trim());
if (!terms.includes("Metric (units)") || !terms.includes("Age group"))
  throw Error("Unexpected glossary");
await writeFile(
  new URL("../src/terms.json", import.meta.url),
  JSON.stringify({ glossary, terms }, null, 2) + "\n",
);
