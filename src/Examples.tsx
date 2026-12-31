import { original } from "./labels";
import { useState } from "react";
import {
  Bookmark,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  ChartNoAxesCombined,
  Map,
  ShieldCheck,
  Users,
  ChartColumn,
  ChartPie,
  Check,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { cases, exportTemplate, plan } from "./plans";
import { sources, translate, type T } from "./data";

const icons = [
  ChartNoAxesCombined,
  Map,
  ShieldCheck,
  Users,
  ChartColumn,
  ChartPie,
];
export function Examples({
  t,
  limit = 6,
  saved,
  only = false,
}: {
  t: T;
  limit?: number;
  saved: number[];
  only?: boolean;
}) {
  return (
    <div className="examples">
      {cases.slice(0, limit).map((c, i) => {
        if (only && !saved.includes(i)) return null;
        const Icon = icons[i];
        return (
          <a
            className={"card example tone" + i}
            href={"#examples/" + i}
            key={c.q}
          >
            <div className="flex items-center gap-2">
              <Icon size={19} />
              {t(c.tag)}
              {saved.includes(i) && <Bookmark size={15} fill="currentColor" />}
              <ChevronRight size={18} className="ml-auto chev" />
            </div>
            <h3>{t(c.q)}</h3>
            <div className="terms">
              {plan(i)
                .filter((f) => ["risk", "measure", "metric"].includes(f.key))
                .flatMap((f) => f.choices)
                .map((v) => (
                  <span key={v}>{translate(true)(v)}</span>
                ))}
            </div>
          </a>
        );
      })}
    </div>
  );
}
export function Example({
  t,
  index,
  saved,
  toggle,
  open,
}: {
  t: T;
  index: number;
  saved: boolean;
  toggle: () => void;
  open: (key: string) => void;
}) {
  const c = cases[index],
    opts = plan(index);
  const [copied, set] = useState(false);
  const format = (values: string[]) =>
    values.length > 8
      ? values[0] + "–" + values.at(-1) + t("（逐年）| (annual)")
      : values
          .map(original)
          .map((v) =>
            t(v) === translate(true)(v)
              ? t(v)
              : t(v) + " · " + translate(true)(v),
          )
          .join(" / ");
  async function copy() {
    const list = [
      t(c.q),
      ...opts.map((f) => t(f.name) + " — " + format(f.choices)),
      t("结果字段|Results") + " — val, lower, upper",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(list);
      set(true);
      setTimeout(() => set(false), 1800);
    } catch {
      window.prompt(t("复制以下清单|Copy the following list"), list);
    }
  }
  return (
    <>
      <p>{t(c.why)}</p>
      <div className="row-title">
        <h3>{t("需要选择的变量|Variables to select")}</h3>
        <Button variant="link" onClick={toggle}>
          <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          {saved ? t("已收藏|Saved") : t("收藏示例|Save example")}
        </Button>
      </div>
      <div className="plan">
        {opts.map((f) => (
          <button key={f.key} onClick={() => open(f.key)}>
            <div>
              <b>{t(f.name)}</b>
              <small>{f.columns[0]}</small>
            </div>
            <span>{format(f.choices)}</span>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <p className="hint">
        {t(
          "导出时保留 val（估计值）、lower 和 upper（不确定区间上下限）。模板只演示字段组合，结果留空。|Keep val (estimate), lower and upper (uncertainty limits). The CSV template leaves results blank.",
        )}
      </p>
      <div className="actions">
        <Button onClick={copy}>
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? t("已复制|Copied") : t("复制清单|Copy list")}
        </Button>
        <Button asChild variant="outline">
          <a
            href={
              "data:text/csv;charset=utf-8," +
              encodeURIComponent("\ufeff" + exportTemplate(index))
            }
            download={"gbd-template-" + (index + 1) + ".csv"}
          >
            <Download size={17} />
            {t("空白 CSV 模板|CSV template")}
          </a>
        </Button>
        <Button variant="link" asChild>
          <a target="_blank" rel="noreferrer" href={sources.tool}>
            GBD Results <ExternalLink size={15} />
          </a>
        </Button>
      </div>
    </>
  );
}
