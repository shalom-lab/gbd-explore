import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import coverage from "./coverage.json";
import { Check, Minus } from "lucide-react";
import type { T } from "./data";
const names =
  "死亡 人口 生育 迁移 死因 非致死性健康结局 风险因素 协变量 估计值 原始数据来源 年龄组 疾病与伤害 功能损害 损伤性质 地区 风险因素 性别 年份 死亡数 伤残调整寿命年 伤残生存年 早死损失寿命年 患病数 发病数 孕产妇死亡比 死亡概率 预期寿命 健康预期寿命 综合暴露值 预期寿命分解 期望值 协变量 人口 迁移 生育 全民健康覆盖有效覆盖指数".split(
    " ",
  );
const sections = [
  "所有项目|All entries",
  "研究内容|Components",
  "输出类型|Outputs",
  "筛选维度|Dimensions",
  "指标|Indicators",
];
const cats = [...new Set(coverage.rows.map((r) => r.category))];
const data = coverage.rows.map((r, i) => ({ ...r, zh: names[i] }));
const col = createColumnHelper<(typeof data)[number]>();
export function Matrix({ t }: { t: T }) {
  const [section, set] = useState(4);
  const filtered = useMemo(
    () => data.filter((r) => !section || r.category === cats[section - 1]),
    [section],
  );
  const table = useReactTable({
    data: filtered,
    autoResetPageIndex: false,
    columns: [
      col.accessor("name", {
        header: t("数据项目|Data item"),
        cell: (info) => (
          <>
            {t(info.row.original.zh + "|" + info.getValue())}
            {t("中|英") === "中" && <small>{info.getValue()}</small>}
          </>
        ),
      }),
      ...coverage.tools.map((name, i) =>
        col.accessor((row) => row.flags[i], {
          id: name,
          header: name.replace(" tool", ""),
          cell: (cell) =>
            cell.getValue() ? (
              <Check aria-label={t("已标注|Marked")} className="yes" />
            ) : (
              <Minus aria-label={t("未标注|Unmarked")} className="no" />
            ),
        }),
      ),
    ],
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <section className="box">
      <h2>{t("各工具能查到什么？|Which tool covers what?")}</h2>
      <p>
        {t(
          "勾号表示 IHME 对照表中标记的项目。横线只表示该表未标记，实际可选项请在工具中确认。|Checks reproduce the IHME matrix. A dash means unmarked in this file. Verify availability in the tool.",
        )}
      </p>
      <div className="filters">
        {sections.map((s, i) => (
          <button key={s} aria-pressed={section === i} onClick={() => set(i)}>
            {t(s)}
          </button>
        ))}
      </div>
      <div className="overflow-auto">
        <table>
          <thead>
            {table.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th key={h.id}>
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((c) => (
                  <td key={c.id}>
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
