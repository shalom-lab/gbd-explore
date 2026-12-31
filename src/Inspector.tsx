import { useEffect, useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { init, use } from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import { inspect } from "./inspect";
import type { T } from "./data";
use([BarChart, GridComponent, SVGRenderer]);
export default function Inspector({
  t,
  open,
}: {
  t: T;
  open: (key: string) => void;
}) {
  const [data, show] = useState<ReturnType<typeof inspect>>();
  const [error, fail] = useState(false);
  const chart = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!chart.current || !data) return;
    const cols = data.columns.filter(
      (c) => c.values.length && !c.name.endsWith("_id"),
    );
    if (!cols.length) return;
    const el = chart.current;
    const vis = init(el, undefined, {
      renderer: "svg",
      height: cols.length * 26 + 12,
    });
    const color = getComputedStyle(el).color;
    vis.setOption({
      grid: { top: 6, bottom: 6, left: 116, right: 44 },
      xAxis: { type: "value", show: false },
      yAxis: {
        type: "category",
        inverse: true,
        data: cols.map((c) => c.name),
        axisLabel: { color },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: "bar",
          barWidth: 10,
          data: cols.map((c) => c.values.length),
          itemStyle: { color: "#19ada1", borderRadius: 6 },
          label: { show: true, position: "right", color },
        },
      ],
    });
    const ob = new ResizeObserver(() =>
      vis.resize({ height: cols.length * 26 + 12 }),
    );
    ob.observe(el);
    return () => {
      ob.disconnect();
      vis.dispose();
    };
  }, [data, t]);
  async function load(file: File) {
    show(undefined);
    fail(false);
    try {
      if (file.size > 20000000) throw Error();
      show(inspect(await file.text()));
    } catch {
      fail(true);
    }
  }
  return (
    <details className="inspector card">
      <summary>
        <FileUp size={19} />
        {t("对照我的 CSV|Check my CSV")}
        <span>+</span>
      </summary>
      <p>
        {t(
          "选择 GBD 导出的 UTF-8 CSV（最多 20 MB）。仅在本页读取前 1,000 行，不上传、不保存。|Select a UTF-8 GBD CSV up to 20 MB. Only the first 1,000 rows are analyzed locally. Nothing is sent or saved.",
        )}
      </p>
      <input
        aria-label="GBD CSV"
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) load(file);
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert">
          {t(
            "请检查文件大小、编码和表头。至少需要一个字典中收录的英文列名。|Check size, encoding and headers. At least one dictionary column must be present.",
          )}
        </p>
      )}
      {data && (
        <>
          <div className="row-title">
            <h3>
              {t("已读取行数|Rows read")} · {data.count}
            </h3>
            <button className="link" onClick={() => show(undefined)}>
              <X size={16} />
              {t("清除|Clear")}
            </button>
          </div>
          {data.columns.some(
            (c) => c.values.length && !c.name.endsWith("_id"),
          ) && (
            <>
              <p>
                {t(
                  "各维度的不同取值数（已读取行，不含 ID）|Distinct values in the rows read, excluding IDs",
                )}
              </p>
              <div ref={chart} />
            </>
          )}
          {data.columns.map(({ name, field, values }, i) => (
            <div className="csvrow" key={i}>
              <code>{name}</code>
              {field ? (
                <button className="link" onClick={() => open(field.key)}>
                  {t(field.name)} ↗
                </button>
              ) : (
                t("未收录|Unmapped")
              )}
              {values.length > 0 && (
                <small>
                  {values.slice(0, 8).join(" · ")}
                  {values.length > 8 ? " …" : ""}
                </small>
              )}
            </div>
          ))}
        </>
      )}
    </details>
  );
}
