const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium } = require("playwright-core");

(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER || "chrome",
  });
  try {
    const page = await browser.newPage({
      reducedMotion: "no-preference",
      viewport: { width: 1366, height: 850 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(
      pathToFileURL(resolve(process.argv[2] || "index.html")).href,
    );
    // Exercise real playback first so removing the animation cannot satisfy the geometry tests.
    const matrix = () =>
      page
        .locator("#focus .orbit")
        .first()
        .evaluate((g) => getComputedStyle(g).transform);
    const before = await matrix();
    await page.waitForFunction(
      (initial) =>
        getComputedStyle(document.querySelector("#focus .orbit")).transform !==
        initial,
      before,
      { timeout: 3000 },
    );
    await page.click("#settings");
    await page.selectOption("#speed", "2");
    await page.click("#close");
    await page.click("#spin");
    await page.waitForFunction(
      () =>
        document.querySelector("#focus .orbit").getAnimations()[0]
          ?.playState === "paused",
    );
    const frozen = await matrix();
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
    assert.equal(await matrix(), frozen);
    await page.click("#spin");
    await page.waitForFunction(
      (paused) =>
        getComputedStyle(document.querySelector("#focus .orbit")).transform !==
        paused,
      frozen,
      { timeout: 3000 },
    );
    assert.equal(await page.evaluate(() => speed), 2);
    for (const [width, rate] of [
      [1366, 1],
      [768, 0.5],
      [390, 2],
    ]) {
      await page.setViewportSize({ width, height: 850 });
      await page.click("#settings");
      await page.selectOption("#speed", String(rate));
      await page.click("#close");
      const result = await page.evaluate((rate) => {
        let measurements = 0,
          atoms = 0,
          ions = 0,
          maxError = 0;
        function check(svg, counts, who) {
          const core = svg.lastElementChild;
          const at = (dot, m) =>
            new DOMPoint(
              dot.cx.baseVal.value,
              dot.cy.baseVal.value,
            ).matrixTransform(m);
          const centre = at(core, core.getScreenCTM());
          const groups = [...svg.querySelectorAll(".orbit")];
          if (groups.length !== counts.length)
            throw Error(who + " shell count");
          const shells = groups.map((g, i) => {
            const ring = g.previousElementSibling,
              ctm = ring.getScreenCTM();
            const electrons = [
              ...g.querySelectorAll('circle[fill="currentColor"]'),
            ];
            if (electrons.length !== counts[i])
              throw Error(who + " electron count");
            const radius = ring.r.baseVal.value * Math.hypot(ctm.a, ctm.b);
            const pivot = at(ring, ctm);
            if (
              !(radius > 0) ||
              Math.hypot(pivot.x - centre.x, pivot.y - centre.y) > 0.01
            )
              throw Error(who + " off-centre shell");
            const anim = g.getAnimations()[0];
            if (!anim) throw Error(who + " missing animation");
            anim.pause();
            const duration = anim.effect.getTiming().duration;
            if (Math.abs(duration - ((16 + i * 9) * 1000) / rate) > 0.1)
              throw Error(who + " wrong speed");
            return { g, radius, electrons, anim, duration };
          });
          // Seek real CSS animations around the complete orbit and over a loop boundary.
          for (const phase of [
            0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 12.33,
          ]) {
            for (const s of shells) s.anim.currentTime = s.duration * phase;
            for (const { g, radius, electrons } of shells) {
              const transform = g.getScreenCTM();
              for (const el of electrons) {
                const dot = at(el, transform);
                const error = Math.abs(
                  Math.hypot(dot.x - centre.x, dot.y - centre.y) - radius,
                );
                if (!(error < 0.02))
                  throw Error(
                    who +
                      " electron off shell by " +
                      error +
                      " px at phase " +
                      phase,
                  );
                maxError = Math.max(maxError, error);
                measurements++;
              }
            }
          }
        }
        for (const e of elements) {
          preview(e);
          check(
            document.querySelector("#focus svg.atom"),
            e.shells,
            e.s + " preview",
          );
          detail(e);
          check(
            document.querySelector("dialog svg.atom"),
            e.shells,
            e.s + " detail",
          );
          atoms++;
          const select = document.querySelector("#charge");
          for (const option of select.options) {
            const q = +option.value;
            if (!q) continue;
            const state = ionState(e, q);
            if (!state) continue;
            select.value = String(q);
            select.onchange();
            check(
              document.querySelector("dialog svg.atom"),
              state.shells,
              e.s + " charge " + q,
            );
            ions++;
          }
          document.querySelector("dialog").close();
        }
        return { atoms, ions, measurements, maxError };
      }, rate);
      assert.equal(result.atoms, 118);
      console.log(width + "px at " + rate + "x", result);
    }
    await page.click("#settings");
    await page.check("#quiet");
    await page.click("#close");
    assert.equal(
      await page
        .locator("#focus .orbit")
        .first()
        .evaluate((g) => g.getAnimations().length),
      0,
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
