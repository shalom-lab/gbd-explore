import { Topics } from "./Topics";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  LayoutGrid,
  BookOpen,
  FlaskConical,
  Database,
  Search,
  Moon,
  Sun,
  Languages,
  ArrowRight,
  ChevronRight,
  Globe2,
  CalendarDays,
  UsersRound,
  VenusAndMars,
  HeartPulse,
  ShieldAlert,
  ChartColumnBig,
  ChartPie,
  FileText,
  ExternalLink,
  Bookmark,
  Lightbulb,
  ArrowLeft,
  X,
} from "lucide-react";
import {
  fields,
  translate,
  groups,
  aliases,
  notes,
  sources,
  type Field,
  type T,
} from "./data";
import coverage from "./coverage.json";
import { Examples, Example } from "./Examples";
import { cases } from "./plans";
import { Matrix } from "./Matrix";
import { Button } from "./components/ui/button";
import { Dialog } from "./components/ui/dialog";
import Globe from "./Globe";
import logo from "./logo.svg";
import "@fontsource-variable/inter/index.css";
import "./style.css";

import { original } from "./labels";
import { glossary } from "./terms.json";
const Inspector = lazy(() => import("./Inspector"));
const pages = ["home", "dictionary", "examples", "sources"];
const titles = [
  "数据概览|Overview",
  "变量字典|Dictionary",
  "研究示例|Examples",
  "数据来源|Sources",
];
const navIcons = [LayoutGrid, BookOpen, FlaskConical, Database];
const icons = [
  Globe2,
  CalendarDays,
  UsersRound,
  VenusAndMars,
  HeartPulse,
  ShieldAlert,
  ChartColumnBig,
  ChartPie,
];
const English = translate(true);
const match = (a: string, q: string) =>
  a.toLowerCase().includes(q.trim().toLowerCase());
function matches(v: string, q: string) {
  const k = English(v);
  return match([v, original(v), aliases[k], notes[k]].join(" "), q);
}
function pick(q: string) {
  return fields.filter(
    (f) =>
      !q ||
      match([f.name, f.desc, f.sample, ...f.columns].join(" "), q) ||
      f.values.some((v) => matches(v, q)),
  );
}
function findValue(f: Field, q: string) {
  return q ? f.values.find((v) => matches(v, q)) : undefined;
}
function Icon({ field }: { field: Field }) {
  const i = fields.indexOf(field);
  const Glyph = icons[i] || FileText;
  return (
    <i className={"ico i" + i}>
      <Glyph size={25} strokeWidth={2} />
    </i>
  );
}
function Bilingual({ s, t }: { s: string; t: T }) {
  return (
    <>
      {t(s)}
      {English(s) !== t(s) && <small>{English(s)}</small>}
    </>
  );
}
function Detail({ f, t, seed }: { f: Field; t: T; seed: string }) {
  const [q, change] = useState(seed);
  const [category, choose] = useState(-1);
  const categories =
    f.key === "cause"
      ? [
          "传染病与妇幼营养|CMNN",
          "非传染性疾病|Non-communicable",
          "伤害|Injuries",
        ]
      : f.key === "risk"
        ? [
            "行为|Behavioral",
            "代谢|Metabolic",
            "环境与职业|Environmental and occupational",
          ]
        : [];
  const markers =
    f.key === "cause"
      ? [
          "Communicable, maternal, neonatal, and nutritional diseases",
          "Non-communicable diseases",
          "Injuries",
        ]
      : [
          "Behavioral risks",
          "Metabolic risks",
          "Environmental and occupational risks",
        ];
  const boundaries = [
    ...markers.map((m) => f.values.findIndex((v) => English(v) === m)),
    f.values.length,
  ];
  const vals = f.values.filter(
    (v, i) =>
      matches(v, q) &&
      (category < 0 ||
        (i >= boundaries[category] && i < boundaries[category + 1])),
  );
  const hierarchy = [
    "cause",
    "location",
    "risk",
    "injury",
    "etiology",
    "impairment",
  ].includes(f.key);
  const refLink = hierarchy
    ? sources.hierarchy
    : ["age", "sex"].includes(f.key)
      ? sources.dimensions
      : ["measure", "metric", "sdi", "attribution", "life"].includes(f.key)
        ? glossary
        : sources.results;
  const refLabel = hierarchy
    ? "完整分类与编号 · GHDx|Full hierarchies · GHDx"
    : refLink === glossary
      ? "IHME 英文术语表 · Excel|IHME terms · Excel"
      : refLink === sources.dimensions
        ? "IHME 维度说明|IHME dimensions"
        : "IHME 数据范围|IHME coverage";

  return (
    <>
      <div className="flex items-center gap-4">
        <Icon field={f} />
        <div>
          <h3>{t(f.desc)}</h3>
          <div className="terms">
            {f.columns.map((c) => (
              <code key={c}>{c}</code>
            ))}
          </div>
        </div>
      </div>
      <p className="hint">{t(f.tip)}</p>
      <div className="sourcebar">
        <a className="link" href={refLink} target="_blank" rel="noreferrer">
          {t(refLabel)} <ExternalLink size={14} />
        </a>
        <a
          className="link"
          href={sources.tool}
          target="_blank"
          rel="noreferrer"
        >
          GBD Results <ExternalLink size={14} />
        </a>
      </div>
      {f.values.length > 0 && (
        <>
          <h3>
            {f.key === "year"
              ? t("常用年份范围|Common year range")
              : t("取值示例|Example selections")}
          </h3>
          {categories.length > 0 && (
            <div className="filters">
              {["全部|All", ...categories].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={category === i - 1}
                  onClick={() => {
                    choose(i - 1);
                    change("");
                  }}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          )}
          {(f.values.length > 10 || seed) && (
            <Query
              q={q}
              update={change}
              placeholder={t("在当前变量中搜索|Search these options")}
            />
          )}
          <div className={"values " + (f.key === "year" ? "years" : "")}>
            {vals.map((v) => (
              <div key={v}>
                <Bilingual s={original(v)} t={t} />
                {notes[English(v)] && <em>{t(notes[English(v)])}</em>}
              </div>
            ))}
          </div>
          {!vals.length && (
            <Empty
              t={t}
              clear={() => {
                choose(-1);
                change("");
              }}
            />
          )}
        </>
      )}
      <div className="detailfoot">
        {t(
          "取值为教学示例，实际组合和拼写请以下载文件为准。|Examples only. Check combinations and spelling against your download.",
        )}{" "}
        <a href={sources.guide} target="_blank" rel="noreferrer">
          {t("查看官方说明|Official guide")} ↗
        </a>
      </div>
    </>
  );
}
function Query({
  q,
  update,
  placeholder,
  focus,
}: {
  q: string;
  update: (s: string) => void;
  placeholder: string;
  focus?: boolean;
}) {
  return (
    <div className="query">
      <Search size={19} />
      <input
        aria-label={placeholder}
        type="text"
        autoFocus={focus}
        value={q}
        onChange={(e) => update(e.target.value)}
        placeholder={placeholder}
      />
      {q && (
        <button aria-label="Clear" onClick={() => update("")}>
          <X size={18} />
        </button>
      )}
    </div>
  );
}
function Empty({ t, clear }: { t: T; clear: () => void }) {
  return (
    <p className="empty">
      {t(
        "示例库中没有匹配项。可换个关键词或查阅官方目录。|No match in these examples. Try another term or check the official catalog.",
      )}{" "}
      <Button variant="link" onClick={clear}>
        {t("重置|Reset")}
      </Button>
    </p>
  );
}
type Open = (key: string, q?: string) => void;
function Dictionary({
  t,
  open,
  compact = false,
}: {
  t: T;
  open: Open;
  compact?: boolean;
}) {
  const [q, update] = useState(""),
    [filter, select] = useState(-1);
  const items = pick(q).filter((f) => filter < 0 || filter === f.group);
  return (
    <div className="dict">
      <Query
        q={q}
        update={update}
        focus={compact}
        placeholder={t(
          "搜索变量、疾病、风险因素或英文列名|Search variables, diseases, risks or columns",
        )}
      />
      <div className="filters">
        {["全部|All", ...groups].map((name, i) => (
          <button
            key={i}
            aria-pressed={filter === i - 1}
            onClick={() => select(i - 1)}
          >
            {t(name)}
          </button>
        ))}
      </div>
      {!items.length && (
        <Empty
          t={t}
          clear={() => {
            update("");
            select(-1);
          }}
        />
      )}
      {items.map((f) => {
        const val = findValue(f, q);
        return (
          <button
            className="fieldrow card"
            key={f.key}
            onClick={() => open(f.key, val && f.values.length > 10 ? q : "")}
          >
            <Icon field={f} />
            <div>
              <b>
                <Bilingual s={f.name} t={t} />
              </b>
              <p>{val ? t("匹配选项 · |Option · ") + t(val) : t(f.desc)}</p>
            </div>
            {!compact && (
              <div className="terms ml-auto">
                {f.columns.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </div>
            )}
            <ChevronRight className="chev" size={18} />
          </button>
        );
      })}
    </div>
  );
}
function Home({
  t,
  dark,
  open,
  saved,
}: {
  t: T;
  dark: boolean;
  open: Open;
  saved: number[];
}) {
  return (
    <>
      <section className="hero">
        <Globe dark={dark} />
        <div className="intro">
          <a
            className="badge"
            href={sources.results}
            target="_blank"
            rel="noreferrer"
            aria-label={t("GBD 2023 官方覆盖范围|GBD 2023 official coverage")}
          >
            <i />
            GBD 2023 <ExternalLink size={12} />
          </a>
          <h1>{t("全球疾病负担数据指南|Global Burden of Disease Guide")}</h1>
          <p>
            {t(
              "看看 GBD 收录了哪些数据，每个变量代表什么、有哪些取值。|Explore GBD data, variable definitions and available selections.",
            )}
          </p>
          <div className="stats">
            {[
              ["204", "国家和地区|Countries & territories"],
              ["375", "疾病与伤害|Diseases & injuries"],
              ["88", "风险因素|Risk factors"],
              ["1990–2023", "覆盖年份|Years covered"],
            ].map(([num, s]) => (
              <div key={s}>
                <b>{num}</b>
                <span>{t(s)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Section
        label={t("核心变量|Core variables")}
        to="dictionary"
        link={t("查看变量字典|Variable dictionary")}
      />
      <div className="core">
        {fields.slice(0, 8).map((f) => (
          <button
            key={f.key}
            className="card variable"
            onClick={() => open(f.key)}
          >
            <div className="flex items-center gap-3.5">
              <Icon field={f} />
              <h3>
                <Bilingual s={f.name} t={t} />
              </h3>
              <ChevronRight size={18} className="ml-auto chev" />
            </div>
            <p>{t(f.sample)}</p>
          </button>
        ))}
      </div>
      <Topics t={t} open={open} />
      <Section
        label={t("研究示例|Research examples")}
        to="examples"
        link={t("全部示例|All examples")}
      />
      <Examples t={t} limit={3} saved={saved} />
      <aside className="hint flex gap-3">
        <Lightbulb size={20} />
        <div>
          {t(
            "第一次使用？先选一个研究示例，查看需要的变量，再到变量字典核对每个选项。|New to GBD? Start with an example and look up its selections in the dictionary.",
          )}
        </div>
      </aside>
    </>
  );
}
function Section({
  label,
  to,
  link,
}: {
  label: string;
  to: string;
  link: string;
}) {
  return (
    <div className="row-title">
      <h2>{label}</h2>
      <a className="link" href={"#" + to}>
        {link}
        <ArrowRight size={16} />
      </a>
    </div>
  );
}
function Sources({ t }: { t: T }) {
  const links = [
    [
      sources.results,
      "GBD Results · 覆盖范围|GBD Results · Scope",
      "首页数字、常用年份和可查询的结果类型。|Home page figures, years and available outputs.",
    ],
    [
      sources.guide,
      "GBD 2023 · 数据与工具指南|GBD 2023 · Data and tools guide",
      "核对病因与风险配对、指标定义和年龄限制。|Check risk–cause pairs, definitions and ages.",
    ],
    [
      glossary,
      "IHME · 英文术语原表|IHME · Terms and definitions",
      "查看 Age group、Metric (units) 等原始术语与定义。|Original term labels and definitions, including Age group and Metric (units).",
    ],
    [
      sources.glossary,
      "GBD · 术语解释|GBD · Key concepts",
      "疾病层级、患病与发病、健康寿命等概念。|Cause levels, incidence, prevalence and healthy life expectancy.",
    ],
    [
      sources.hierarchy,
      "GHDx · 完整层级文件|GHDx · Hierarchy files",
      "疾病、风险因素和地点的分类及编号。下载可能需要登录。|Causes, REIs, places and IDs. Sign-in may be required.",
    ],
    [
      coverage.source,
      "IHME · 工具与指标对照表|IHME · Outputs and indicators",
      "下方对照表的原始 Excel 文件。|Source spreadsheet for the matrix below.",
    ],
    [
      sources.fields,
      "qci · CSV 列名示例|qci · CSV column examples",
      "第三方格式参考。不同批次的字段可能不同。|Third-party format reference. Columns may vary between exports.",
    ],
  ];
  return (
    <>
      <div className="sources">
        {links.map(([url, name, desc]) => (
          <a
            className="card"
            href={url}
            key={url}
            target="_blank"
            rel="noreferrer"
          >
            <h3>
              {t(name)} <ExternalLink size={16} />
            </h3>
            <p>{t(desc)}</p>
          </a>
        ))}
      </div>
      <Matrix t={t} />
    </>
  );
}
function App() {
  const [hash, route] = useState(location.hash);
  const [en, lang] = useState(localStorage.getItem("language") === "en");
  const [dark, theme] = useState(localStorage.getItem("theme") === "dark");
  const [saved, save] = useState<number[]>([]);
  const [only, filter] = useState(false);
  const [searching, search] = useState(false);
  const [detail, show] = useState<{ f: Field; q: string }>();
  const previous = useRef<HTMLElement | null>(null);
  const [name, part] = hash.slice(1).split("/");
  const page = Math.max(pages.indexOf(name), 0);
  const index = page === 2 && part && cases[Number(part)] ? Number(part) : -1;
  const t = translate(en);
  useEffect(() => {
    get<number[]>("saved-examples")
      .then((a) => {
        if (a) save(a);
      })
      .catch(() => {});
    const change = () => {
      route(location.hash);
      show(undefined);
      search(false);
    };
    const hot = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show(undefined);
        search(true);
      }
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", hot);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", hot);
    };
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "zh-CN";
    document.documentElement.classList.toggle("dark", dark);
    document.title = "GBD Explore · " + t(titles[page]);
    localStorage.setItem("language", en ? "en" : "zh");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [en, dark, page]);
  const open: Open = (key, q = "") => {
    if (!detail && !searching && index < 0)
      previous.current = document.activeElement as HTMLElement;
    show({ f: fields.find((f) => f.key === key)!, q });
  };
  function close() {
    if (detail) show(undefined);
    else if (searching) search(false);
    else location.hash = "examples";
    if (!detail || (!searching && index < 0))
      previous.current?.focus({ preventScroll: true });
  }
  const toggle = () => {
    const next = saved.includes(index)
      ? saved.filter((i) => i !== index)
      : [...saved, index];
    save(next);
    set("saved-examples", next).catch(() => {});
  };
  return (
    <>
      <header>
        <div className="wrap top">
          <a href="#home" className="brand">
            <img src={logo} alt="" />
            GBD Explore
          </a>
          <nav>
            {titles.map((s, i) => {
              const I = navIcons[i];
              return (
                <a
                  key={s}
                  href={"#" + pages[i]}
                  aria-current={page === i ? "page" : undefined}
                >
                  <I size={17} />
                  {t(s)}
                </a>
              );
            })}
          </nav>
          <div className="tools">
            <button
              className="search"
              aria-label={t("搜索|Search")}
              onClick={() => {
                previous.current = document.activeElement as HTMLElement;
                search(true);
              }}
            >
              <Search size={17} />
              <span>{t("搜索变量、疾病…|Search variables…")}</span>
              <kbd>⌘ K</kbd>
            </button>
            <Button
              variant="ghost"
              className="lang"
              onClick={() => lang(!en)}
              aria-label={en ? "切换中文" : "English"}
            >
              <Languages size={19} />
              {en ? "中" : "EN"}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => theme(!dark)}
              aria-label={
                dark ? t("浅色模式|Light mode") : t("深色模式|Dark mode")
              }
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </Button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {!page ? (
          <Home {...{ t, dark, open, saved }} />
        ) : (
          <>
            <div className="pagetitle">
              <h1>{t(titles[page])}</h1>
              <p>
                {t(
                  [
                    "",
                    "查看常用筛选项、下载列名和结果字段。取值为精选示例，完整层级见数据来源。|Explore filters, column names and results. Values are selected examples. See Sources for full hierarchies.",
                    "点开问题查看选项和空白数据模板。示例用于学习选变量，不包含研究结论。|Open a question for suggested selections and a blank template. Examples contain no findings.",
                    "本站是独立学习工具。研究范围与术语参考 IHME 的 GBD 2023 资料，未收录人群估计值。|An independent learning tool based on IHME’s GBD 2023 documentation. No population estimates are included.",
                  ][page],
                )}
              </p>
            </div>
            {page === 1 ? (
              <>
                <Suspense>
                  <Inspector {...{ t, open }} />
                </Suspense>
                <Dictionary {...{ t, open }} />
              </>
            ) : page === 2 ? (
              <>
                <div className="filters">
                  <button aria-pressed={!only} onClick={() => filter(false)}>
                    {t("全部示例|All examples")}
                  </button>
                  <button aria-pressed={only} onClick={() => filter(true)}>
                    <Bookmark size={16} />
                    {t("我的收藏|Saved")} ({saved.length})
                  </button>
                </div>
                {only && !saved.length ? (
                  <p className="empty">
                    {t(
                      "打开示例，点击「收藏示例」即可保存到当前浏览器。|Open an example and save it in this browser.",
                    )}
                  </p>
                ) : (
                  <Examples t={t} saved={saved} only={only} />
                )}
              </>
            ) : (
              <Sources t={t} />
            )}
          </>
        )}
      </main>
      <footer className="wrap">
        <span>
          GBD Explore <i>·</i> {t("独立学习项目|Independent learning project")}
        </span>
        <a href="#sources">
          {t("资料来源|Sources")} · IHME GBD 2023 <ArrowRight size={14} />
        </a>
      </footer>
      {(detail || searching || index >= 0) && (
        <Dialog
          key={detail?.f.key || String(searching)}
          close={close}
          label={t("关闭|Close")}
          wide={index >= 0 && !detail}
          title={
            detail
              ? t(detail.f.name) + (en ? "" : " · " + English(detail.f.name))
              : searching
                ? t("搜索变量|Search variables")
                : t(cases[index].q)
          }
        >
          {detail ? (
            <>
              {(searching || index >= 0) && (
                <Button variant="link" className="mb-4" onClick={close}>
                  <ArrowLeft size={16} />
                  {t("返回|Back")}
                </Button>
              )}
              <Detail f={detail.f} seed={detail.q} t={t} />
            </>
          ) : searching ? (
            <Dictionary compact {...{ t, open }} />
          ) : (
            <Example
              {...{ t, index, toggle, open }}
              saved={saved.includes(index)}
            />
          )}
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
