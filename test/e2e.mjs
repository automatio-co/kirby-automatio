// Works the plugin in a real Kirby with a real browser. See .github/workflows/tests.yml.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkDesk } from "../automatio-php/testing/desk-check.mjs";

const base = "http://127.0.0.1:8080";
const browser = await chromium.launch();

async function signIn(email) {
  const page = await (await browser.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
  page.on("console", (message) => ["error", "warning"].includes(message.type()) && console.log("console:", message.text().slice(0, 300)));
  await page.goto(`${base}/panel/login`);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill("Test-password-1");
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.includes("login"));
  return page;
}

const read = (page) =>
  page.evaluate(async () => {
    const response = await fetch("/api/automatio/desk", {
      method: "POST",
      headers: { "content-type": "application/json", "x-csrf": window.panel.system.csrf },
      body: JSON.stringify({ do: "read", text: "https://example.com" }),
    });
    return [response.status, await response.text()];
  });

let page;
try {
  page = await signIn("boss@example.com");
  await page.goto(`${base}/panel/automatio`);
  await page.locator(".automatio-desk__text").waitFor();
  const saved = await checkDesk(page, { shot: "shots/panel.png" });
  assert.match(saved.message, /Saved as a draft/);
  await page.goto(saved.url);
  await page.getByText("Heat pumps in short").first().waitFor();
  await page.waitForTimeout(1500);
  assert.match(await page.content(), /moves heat instead/);
  assert.equal(await page.locator(".k-block-type-heading").count(), 2, "The headings are blocks of their own");
  assert.equal(await page.locator(".k-block-type-list").count(), 2);
  assert.ok(!(await page.content()).includes("**heat**"), "Markdown signs in a blocks field");
  await page.screenshot({ path: "shots/draft.png" });
  const slug = saved.url.match(/heat-pumps-in-short-\d+/)[0];
  assert.equal((await (await browser.newContext()).request.get(`${base}/notes/${slug}`)).status(), 404, "The draft is public");

  // A role whose permission is switched off has no menu entry, no page and no access to the address.
  const reader = await signIn("reader@example.com");
  await reader.waitForTimeout(1500);
  assert.equal(await reader.getByRole("link", { name: "Research" }).count(), 0);
  const [status, text] = await read(reader);
  assert.ok(status >= 400 && !text.includes("for examples"), `${status} ${text}`);
  assert.ok((await read(page))[1].includes("for examples"));
  console.log("The plugin works in Kirby.");
} catch (error) {
  await page?.screenshot({ path: "shots/error.png" });
  throw error;
} finally {
  await browser.close();
}
