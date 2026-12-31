import { ExternalLink } from "lucide-react";
import { sources, type T } from "./data";

const topics: [string, string[][]][] = [
  [
    "死亡与寿命|Mortality and longevity",
    [
      ["死因|Causes of death", "cause"],
      ["死亡数|Deaths", "measure", "Deaths"],
      ["死亡概率|Probability of death", "life", "Probability of death"],
      ["生命表|Life table", "life", "Life table"],
      ["预期寿命|Life expectancy", "life", "Life expectancy"],
      ["健康预期寿命 HALE|Healthy life expectancy (HALE)", "life", "HALE"],
    ],
  ],
  [
    "疾病与伤害|Diseases and injuries",
    [
      ["发病 Incidence|Incidence", "measure", "Incidence"],
      ["患病 Prevalence|Prevalence", "measure", "Prevalence"],
      ["病因构成|Etiology", "etiology"],
      ["功能损害|Impairments", "impairment"],
      ["损伤性质|Injuries by nature", "injury"],
    ],
  ],
  [
    "健康寿命损失|Health loss",
    [
      ["早死损失寿命年 YLLs|Years of life lost (YLLs)", "measure", "YLLs"],
      ["伤残生存年 YLDs|Years lived with disability (YLDs)", "measure", "YLDs"],
      [
        "伤残调整寿命年 DALYs|Disability-adjusted life years (DALYs)",
        "measure",
        "DALYs",
      ],
    ],
  ],
  [
    "暴露与归因|Exposure and attribution",
    [
      ["风险因素|Risk factors", "risk"],
      ["综合暴露值 SEV|Summary exposure value (SEV)", "attribution", "SEV"],
      [
        "人群归因分值 PAF|Population attributable fraction (PAF)",
        "attribution",
        "PAF",
      ],
      ["归因负担|Attributable burden", "attribution"],
    ],
  ],
  [
    "人口与发展|Population and development",
    [
      ["人口|Population", "population", "Population"],
      ["生育|Fertility", "population", "Fertility"],
      ["迁移|Migration", "population", "Migration"],
      ["孕产妇死亡比 MMR|Maternal mortality ratio (MMR)", "measure", "MMR"],
      ["社会人口学指数 SDI|Socio-demographic Index (SDI)", "sdi"],
    ],
  ],
];
export function Topics({
  t,
  open,
}: {
  t: T;
  open: (key: string, q?: string) => void;
}) {
  return (
    <section>
      <div className="row-title">
        <h2>{t("GBD 有哪些数据？|What does GBD cover?")}</h2>
        <a
          className="link"
          target="_blank"
          rel="noreferrer"
          href={sources.results}
        >
          {t("查看 IHME 原文|View IHME overview")}
          <ExternalLink size={15} />
        </a>
      </div>
      <div className="box topics">
        {topics.map(([name, values]) => (
          <div key={name}>
            <b>{t(name)}</b>
            <div>
              {values.map(([label, key, q]) => (
                <button key={label} onClick={() => open(key, q)}>
                  {t(label)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
