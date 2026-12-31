import { original } from "./labels";
import { fields, translate } from "./data";
export const cases = [
  {
    tag: "时间趋势|Time trend",
    q: "中国卒中死亡率如何变化？|How has stroke mortality changed in China?",
    why: "逐年比较同一地区的年龄标准化死亡率，减少人口年龄结构变化的影响。|Compare age-standardized death rates over time to reduce the effect of changing age structure.",
    cause: "Stroke",
    measure: "Deaths",
    years: [1990, 2023],
  },
  {
    tag: "地区对比|Place comparison",
    q: "中日两国糖尿病负担有何差异？|How does diabetes burden differ in China and Japan?",
    why: "选同一年、同一性别口径和年龄标准化的 DALY 率，减少人口规模和年龄结构对比较的影响。|Use age-standardized DALY rates with the same year and sex selection to account for population size and age structure.",
    cause: "Diabetes mellitus",
    measure: "DALYs",
    locations: ["China", "Japan"],
  },
  {
    tag: "风险归因|Risk attribution",
    q: "吸烟造成多少肺癌死亡？|How many lung cancer deaths are attributable to smoking?",
    why: "选择风险归因结果。用全年龄和数量看规模，病因沿用 GBD 的气管、支气管和肺癌合并分类。|Use the risk context, all ages and number for attributable deaths. GBD groups tracheal, bronchus and lung cancer together.",
    cause: "Tracheal, bronchus, and lung cancer",
    measure: "Deaths",
    risk: "Smoking",
    count: true,
  },
  {
    tag: "性别比较|Sex comparison",
    q: "男女抑郁障碍患病率有何差异？|How does depression prevalence differ by sex?",
    why: "同一年、同一地区分别选男性和女性。患病涵盖现有病例，发病只看新增病例。|Compare males and females separately. Prevalence includes existing cases, while incidence captures new cases.",
    cause: "Depressive disorders",
    measure: "Prevalence",
    sexes: ["Male", "Female"],
  },
  {
    tag: "年龄分布|Age profile",
    q: "不同年龄组跌倒发病率有何差异？|How does the incidence of falls vary by age?",
    why: "选互不重叠的年龄组和发病率。每组的分母是该年龄组的人口。|Choose non-overlapping age groups. Each rate uses its own age-group population.",
    cause: "Falls",
    measure: "Incidence",
    ages: ["60-64 years", "65-69 years", "70-74 years", "75-79 years"],
  },
  {
    tag: "负担构成|Burden components",
    q: "缺血性心脏病的健康损失如何构成？|What makes up health loss from ischemic heart disease?",
    why: "保持其他条件一致，分别取 YLLs 和 YLDs。两者的点估计之和构成 DALYs，不能再把 DALYs 加一次。|Compare YLLs and YLDs for the same population. Together they make up DALYs. Do not add DALYs again.",
    cause: "Ischemic heart disease",
    measure: "YLLs",
    second: "YLDs",
    count: true,
  },
];
export function plan(index: number) {
  const c = cases[index];
  const selections: Record<string, string[]> = {
    location: c.locations || ["China"],
    year: c.years
      ? Array.from({ length: 34 }, (_, i) => String(i + 1990))
      : ["2023"],
    age: c.ages || [c.count ? "All ages" : "Age-standardized"],
    sex: c.sexes || ["Both"],
    cause: [c.cause],
    ...(c.risk ? { risk: [c.risk] } : {}),
    measure: c.second ? [c.measure, c.second] : [c.measure],
    metric: [c.count ? "Number" : "Rate"],
  };
  return fields
    .filter((f) => selections[f.key])
    .map((f) => ({
      ...f,
      choices: selections[f.key].map((s) =>
        f.values.find((v) => translate(true)(v) === s)!,
      ),
    }));
}
export function exportTemplate(index: number) {
  const options = plan(index);
  let rows: string[][] = [[]];
  for (const f of options)
    rows = rows.flatMap((r) =>
      f.choices.map((c) => [...r, translate(true)(original(c))]),
    );
  return [
    [...options.map((f) => f.columns[0]), "val", "lower", "upper"],
    ...rows.map((r) => [...r, "", "", ""]),
  ]
    .map((r) => r.map((c) => '"' + c.replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
}
