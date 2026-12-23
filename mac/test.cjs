const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright-core");
const base = "http://127.0.0.1:18974";
(async () => {
  const { server, messages } = require("./smtp-local.cjs");
  await new Promise((resolve) => server.listen(18977, "127.0.0.1", resolve));
  server.unref();
  const imap = require("./imap-local.cjs");
  await new Promise((resolve) =>
    imap.server.listen(18978, "127.0.0.1", resolve),
  );
  imap.server.unref();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1460, height: 912 },
      locale: "zh-CN",
      colorScheme: "light",
      serviceWorkers: "block",
    });
    p.setDefaultTimeout(3400);
    let errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log("ERROR", e.stack.slice(0, 300));
    });
    p.on("response", (r) => {
      if (r.status() >= 400)
        console.log("HTTP", r.status(), r.url().split("?")[0].slice(-65));
    });
    const q = (s) => p.locator(s).first(),
      click = (s) => q(s).click(),
      sleep = () => p.waitForTimeout(370),
      snap = async (id) => {
        await sleep();
        await p.screenshot({ path: "build/" + id + ".png" });
      };
    const go = async (path) => {
      await p.goto(base + path);
      await sleep();
      console.log(path, p.url(), await p.title());
      if (await q("#llm_key_modal button").isVisible())
        await click("#llm_key_modal button");
    };
    const action = (a) => click('[data-action="' + a + '"]');
    const mode = async (m) => {
      await p.emulateMedia({ colorScheme: m });
      await p.waitForFunction(
        (m) => document.documentElement.dataset.mode === m,
        m,
      );
    };
    try {
      await go("/login");
      let f = (await q("#setup_username").isVisible()) ? "setup" : "login";
      await q("#" + f + "_username").fill("testmail");
      await q("#" + f + "_password").fill("Test-local-0000");
      await click("#form_" + f + " button[type=submit]");
      await p.waitForURL(base + "/");
      await sleep();
      if (await q("#llm_key_modal button").isVisible())
        await click("#llm_key_modal button");
      await snap("initial");
      const accounts = (
        await (await p.request.get(base + "/api/accounts")).json()
      ).accounts;
      if (!accounts.length) {
        const a = await p.request.post(base + "/api/accounts", {
          data: {
            label: "Offline",
            settings: {
              sender_email: "test@example.com",
              sender_password: "dummy-local-only",
              receiver_email: "test@example.com",
              imap_host: "127.0.0.1",
              imap_port: 18978,
              imap_use_ssl: false,
              imap_send_id: false,
              smtp_host: "127.0.0.1",
              smtp_use_ssl: false,
              smtp_port: 18977,
            },
          },
        });
        assert.equal(a.status(), 200);
        await go("/");
      } else
        assert(
          accounts.length === 1 &&
            accounts[0].settings.smtp_host === "127.0.0.1" &&
            accounts[0].settings.smtp_port === 18977 &&
            accounts[0].settings.imap_host === "127.0.0.1" &&
            accounts[0].settings.imap_port === 18978,
        );

      await action("compose");
      await q("#send_to").fill("offline@example.com");
      await q("#send_subject").fill("Local draft");
      await q("#send_body").fill("Local-only test");
      await click("#btn_draft");
      await sleep();
      const drafts = await (await p.request.get(base + "/api/drafts")).json();
      assert(drafts.some((d) => d.subject === "Local draft"));
      console.log("Draft stored");
      const response = p.waitForResponse(
        (r) => r.url() === base + "/api/send",
        { timeout: 6800 },
      );
      await click("#btn_send");
      console.log("local SMTP", (await response).status(), messages.length);
      assert(
        messages.length === 1 && messages[0].includes("offline@example.com"),
      );
      await sleep();
      const received = await p.request.post(base + "/api/receive", {
        timeout: 9000,
      });
      const receipt = await received.json();
      console.log(
        "local IMAP",
        received.status(),
        receipt.status,
        receipt.stored,
      );
      assert.equal(receipt.stored, 1);
      await go("/");
      await p
        .locator(".mail-item")
        .filter({ hasText: imap.subject })
        .first()
        .click();
      await q("#detail .attach-chip").waitFor();
      assert(
        (await q("#detail").innerText()).includes("Offline receipt verified."),
      );
      assert(
        (await q("#detail .attach-chip").innerText()).includes("test.txt"),
      );
      await snap("receipt");
      await mode("dark");
      for (const path of ["/contacts", "/admin", "/settings"]) await go(path);
      await snap("settings");
      const layout = q('select[data-appearance="xe.layout"]');
      await layout.selectOption("classic");
      await go("/");
      assert.equal(await p.locator(".appleBar").count(), 0);
      await go("/settings");
      await layout.selectOption("mail");
      await mode("light");
      const demo = require("./mail-fixture.cjs");
      await p.route("**/api/**", (route) => {
        const k = new URL(route.request().url()).pathname.slice(5);
        return Object.hasOwn(demo, k)
          ? route.fulfill({ json: demo[k] })
          : route.continue();
      });
      await go("/");
      await click(".mail-item[data-id=lin]");
      await snap("light");
      await mode("dark");
      await snap("dark");
      await action("move");
      assert(await q("#move_menu_list").isVisible());
      await action("move");
      await action("more");
      console.log("more", await q(".detail-header-actions").isVisible());
      await action("tools");
      await snap("tools");
      await action("tools");
      await action("classify");
      console.log("classify", await q("#prompts_panel").isVisible());
      await action("classify");
      await action("sidebar");
      await snap("compact");
      await action("sidebar");
      await q(".appleBar input").fill("摄影展");
      await sleep();
      assert.equal(await p.locator(".mail-item").count(), 1);
      await q(".appleBar input").fill("");
      await click("[data-key=__important__]");
      await sleep();
      assert.equal(await p.locator(".mail-item").count(), 3);
      await click("[data-key=__all__]");
      await action("compose");
      await snap("compose");
      assert.equal(errors.length, 0);
      console.log("OK");
    } catch (e) {
      await snap("error");
      throw e;
    }
  } finally {
    await browser.close();
  }
})();
