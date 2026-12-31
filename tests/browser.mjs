import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.setDefaultTimeout(15000);
  await p.goto(process.argv[2] || "http://localhost:5198", {
    waitUntil: "networkidle",
  });
  const snap = async (name) => {
    if (process.env.SCREENSHOTS)
      await p.screenshot({
        animations: "disabled",
        path: "test-results/" + name + ".png",
      });
  };
  const click = async (text) =>
    p.getByText(text, { exact: true }).first().click();
  const btn = async (label) =>
    p.getByRole("button", { name: label, exact: true }).first().click();
  const esc = async () => p.keyboard.press("Escape");
  await expect(p.locator(".variable")).toHaveCount(8);
  await p.locator(".variable").nth(6).click();
  await snap("measure");
  await esc();
  await p.locator(".example").first().click();
  await p.locator(".plan").waitFor();
  await snap("case");
  await click("收藏示例");
  await p.locator(".plan button").first().click();
  await click("返回");
  await expect(p.locator(".plan button")).toHaveCount(7);
  let dl = p.waitForEvent("download");
  await click("空白 CSV 模板");
  const path = await (await dl).path();
  await esc();
  await p.locator("nav a").nth(1).click();
  await p.locator("summary").click();
  await p.locator("input[type=file]").setInputFiles(path);
  await expect(p.locator(".csvrow")).toHaveCount(10);
  await snap("inspect");
  await click("清除");
  await p.locator(".dict input").fill("中风");
  await p.locator(".fieldrow").first().click();
  await expect(p.locator(".values")).toContainText("Stroke");
  await esc();
  await p.locator("nav a").nth(3).click();
  await expect(p.locator("tbody tr")).toHaveCount(18);
  await click("所有项目");
  await expect(p.locator("tbody tr")).toHaveCount(36);
  await btn("搜索");
  await p.locator(".dialog input").fill("BMI");
  await p.locator(".dialog .fieldrow").first().click();
  await expect(p.locator(".values")).toContainText("High body-mass index");
  await esc();
  await esc();
  await p.locator("nav a").nth(2).click();
  await p.reload({ waitUntil: "networkidle" });
  await expect(p.locator(".filters")).toContainText("(1)");
  await p.locator(".brand").click();
  await btn("English");
  await btn("Dark mode");
  await p.locator("html.dark").waitFor();
  await snap("english");
  for (const width of [1440, 1100, 1024, 920, 768, 430, 375, 320]) {
    await p.setViewportSize({ width, height: 900 });
    for (const i of [0, 1, 2, 3]) {
      await p.locator("nav a").nth(i).click();
      await expect(p.locator("nav a").nth(i)).toHaveAttribute(
        "aria-current",
        "page",
      );
      if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
        throw Error("Layout overflow " + width + " " + i);
    }
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
