# GBD Explore

[打开学习网站](https://shalom-lab.github.io/gbd-explore/) · [变量字典](https://shalom-lab.github.io/gbd-explore/#dictionary) · [研究示例](https://shalom-lab.github.io/gbd-explore/#examples)

供初学者认识全球疾病负担研究（Global Burden of Disease Study，GBD）数据的非官方中英双语指南。

- 通过 8 个常见筛选维度、3 个结果字段和 7 个扩展主题认识数据结构。风险因素仅适用于相关研究。
- 用 6 个研究问题练习选变量。可复制选择清单和下载空白 CSV 模板。模板只为教学设计，不含估计值，也不能直接导入 IHME。
- 变量字典支持搜索中英文和常用别名。可在本地对照 GBD CSV 的原始列名，查看前 1,000 行内筛选维度的不同取值数。仅支持 20 MB 以内的 UTF-8 CSV，不上传文件，不保存原始数据。
- 收藏存在当前浏览器的 IndexedDB，语言和主题偏好存在 localStorage。

## 资料与限制

[IHME GBD Results](https://www.healthdata.org/data-tools-practices/interactive-visuals/gbd-results) 提供首页研究范围。参考 [GBD 2023 数据与工具指南](https://www.healthdata.org/research-analysis/about-gbd/gbd-data-and-tools-guide) 的英文术语和工具对照表，原始文件链接见网站数据来源页。中文解释、搜索别名、示例及筛选建议由本项目整理。疾病、地区和风险等选项是精选例子。英文术语以 IHME 表为先，CSV 字段与界面名称可能不同。

[完整层级](https://ghdx.healthdata.org/record/gbd-2023-cause-rei-and-location-hierarchies)和[估计结果](https://vizhub.healthdata.org/gbd-results/)请访问 IHME 并遵守其使用条款。不同指标、年份和人群的可用组合以官方工具为准。对照表的空白不表示数据不存在。

## 开发与部署

使用 Node.js 24 和 npm。React + TypeScript + Vite，Tailwind CSS、Radix UI 与 shadcn/ui 风格组件、Lucide、TanStack Table、ECharts、D3 Geo 和 world-atlas（Natural Earth 地图）。

```sh
npm ci
npm run dev -- --port 5198
```

另开终端运行检查。浏览器测试使用本机 Chrome。

```sh
npm test
npm run e2e
npm run build
```

静态站点使用相对路径和 hash 路由。推送 main 触发 GitHub Actions，构建 dist 并发布到 GitHub Pages。无需 API 密钥或后端。

## 更新资料

`npm run prefetch` 使用 Node 下载公开的 IHME Excel，提取英文术语和工具标记，写入 `src/terms.json` 与 `src/coverage.json`。构建直接读取已提交的快照，不在线请求 IHME。更新后核对原表顺序、对应中文、模板和测试。没有自动下载受限的估计数据。

`src/data.ts` 存放中英释义和取值示例，`src/plans.ts` 定义研究场景与模板，`src/inspect.ts` 只保留预览所需的字段名和筛选维度取值。
