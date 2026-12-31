import Papa from "papaparse";
import { fields } from "./data";
export function inspect(text: string) {
  const csv = Papa.parse<string[]>(text, {
    skipEmptyLines: "greedy",
    preview: 1001,
    delimitersToGuess: [",", ";", "\t"],
  });
  const [headers = [], ...rows] = csv.data;
  if (
    !headers.some((h) => fields.some((f) => f.columns.includes(h.trim()))) ||
    csv.errors.some((e) => e.type === "Quotes") ||
    rows.some((r) => r.length !== headers.length)
  )
    throw new Error("Invalid GBD CSV");
  return {
    count: rows.length,
    columns: headers.map((name, i) => {
      const field = fields.find((f) => f.columns.includes(name.trim()));
      const values =
        field?.group === 0
          ? [...new Set(rows.map((r) => r[i]).filter(Boolean))]
          : [];
      return { name, field, values };
    }),
  };
}
