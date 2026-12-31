import test from "node:test";
import assert from "node:assert/strict";
import { cases, exportTemplate, plan } from "../src/plans";
import { fields, translate } from "../src/data";
import { original } from "../src/labels";
import { inspect } from "../src/inspect";
import coverage from "../src/coverage.json";
import glossary from "../src/terms.json";
test("official labels and cached metadata", () => {
  assert.equal(coverage.rows.length, 36);
  assert.ok(coverage.rows.every((r) => r.flags.length === 4));
  for (const f of fields.slice(0, 8))
    assert.ok(glossary.terms.includes(translate(true)(f.name)), f.name);
  for (const v of fields[6].values)
    assert.ok(glossary.terms.includes(translate(true)(original(v))), v);
});
cases.forEach((c, i) =>
  test(c.tag, () => {
    const list = plan(i);
    assert.ok(list.every((f) => f.choices.length && f.choices.every(Boolean)));
    assert.equal(
      list.some((f) => f.key === "risk"),
      !!c.risk,
    );
    assert.ok(
      !c.count ||
        !list
          .find((f) => f.key === "age")
          ?.choices.join("")
          .includes("Age-standardized"),
    );
    const csv = exportTemplate(i);
    assert.ok(
      csv
        .split("\r\n")
        .slice(1)
        .every((s) => s.endsWith(',"","",""')),
    );
    assert.equal(inspect(csv).count, [34, 2, 1, 2, 4, 2][i]);
  }),
);
test("read headers and distinct selections, never retain values from results", () => {
  const d = inspect("location_name,year,val\nChina,1990,\nChina,1991,");
  assert.deepEqual(
    d.columns.map((c) => c.values.length),
    [1, 2, 0],
  );
  assert.throws(() => inspect("abc,foo\n1,2"));
});
