const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER || "chrome",
    headless: true,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(3000);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (s) => p.click(s),
      get = (s) => p.innerText(s),
      select = (s, v) => p.selectOption(s, v),
      fill = (s, v) => p.fill(s, v);
    await p.goto(
      require("node:url").pathToFileURL(
        require("node:path").resolve(process.argv[2] || "dist/index.html"),
      ).href,
    );
    assert.equal(await p.locator(".tile").count(), 118);
    assert.deepEqual(
      await p.evaluate(() =>
        [...document.querySelectorAll(".tile,.axis")]
          .filter((t) => {
            let r = t.getBoundingClientRect();
            return !t.contains(
              document.elementFromPoint(
                r.left + r.width / 2,
                r.top + r.height / 2,
              ),
            );
          })
          .map((t) => t.ariaLabel),
      ),
      [],
    );
    await click("#theme");
    await p.reload();
    assert.equal(await p.getAttribute("html", "data-mode"), "light");
    for (let term of ["mg", "Magnesium", "12", "24.3"]) {
      await fill("#find", term);
      assert.equal(await p.getAttribute(".picked", "data-z"), "12");
      await p.press("#find", "Enter");
    }
    await fill("#find", "40");
    await click("[data-mode=a]");
    assert.equal(await p.locator("[data-hit]").count(), 3);
    await click('[data-hit="2"]');
    assert.equal(await get("#modalTitle"), "Calcium");
    await click("#close");
    await fill("#find", "Mg-25");
    await p.press("#find", "Enter");
    await select("#charge", "2");
    assert.match(await get("#nucleons"), /25 − 12 = 13/);
    assert.match(await get("#nucleons"), /12 − 2 = 10/);
    await click("#close");
    await click('[aria-label="Group 7"]');
    assert.equal(await p.locator(".tile:not(.dim)").count(), 6);
    await click('[aria-label="Period 3"]');
    assert.equal(await p.getAttribute(".tile:not(.dim)", "data-z"), "17");
    await click("#reset");
    await click('[aria-label="Group (5)"]');
    assert.equal(await p.locator(".tile:not(.dim)").count(), 4);
    await click("#filters");
    await click("#wipe");
    await select("#selblock", "p");
    await select("#selperiod", "2");
    await click("#filterForm .primary");
    assert.equal(await p.locator(".tile:not(.dim)").count(), 6);
    await click("#reset");
    await select("#layer", "en");
    assert.equal(await get('[data-z="12"] .mass'), "1.31");
    await click('.tile[data-z="12"]');
    await click("dialog [data-compare]");
    assert.match(await get(".bond"), /MgCl₂/);
    await click('[data-side="1"]');
    await fill("#pick", "oxygen");
    await p.press("#pick", "Enter");
    assert.match(await get(".bond"), /MgO/);
    await click("#swap");
    await click('[data-pair="Al Cl"]');
    assert.match(await get(".bond"), /Structure depends on phase/);
    await click("[data-go=trends]");
    await select("#metric", "mp");
    await select("#topic", "g7");
    await click(".bars button");
    await click("#close");
    await click("[data-go=quiz]");
    for (let i = 0; i < 5; i++) {
      await click(".answer");
      await click("#next");
    }
    assert.match(await get(".test"), /out of 5/);
    await click("#fresh");
    await click("#guide");
    await click("#close");
    await click("nav [data-go=table]");
    await click("#scheme");
    await click('[aria-label="Group 17"]');
    assert.equal(await p.locator(".tile:not(.dim)").count(), 6);
    await click("#reset");
    for (let width of [320, 390, 768, 912, 1024, 1280, 1536]) {
      await p.setViewportSize({ width, height: 850 });
      for (let view of ["compare", "trends", "quiz", "table"]) {
        await click("nav [data-go=" + view + "]");
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          width + " " + view,
        );
      }
      await fill("#find", "Og");
      await p.press("#find", "Enter");
      await click('.tile[data-z="118"]');
      assert.equal(await get("#modalTitle"), "Oganesson");
      await click("#close");
    }
    await p.setViewportSize({ width: 390, height: 844 });
    for (const [q, value, charge] of [
      ["Fe3+", "23", "3"],
      ["³⁷Cl⁻", "18", "-1"],
      ["25Mg2+", "10", "2"],
    ]) {
      await fill("#find", q);
      await p.press("#find", "Enter");
      assert.equal(await p.inputValue("#charge"), charge, q);
      assert.equal(await get(".chips div:last-child b"), value);
      assert.equal(
        await p.locator('.diagram [fill="currentColor"]').count(),
        +value,
      );
      await select("#charge", "-4");
      assert.equal(await p.locator(".diagram .atom").count(), 0);
      await select("#charge", "0");
      assert.equal(await p.locator(".diagram .atom").count(), 1);
      await click("#close");
    }
    await click("#toggleList");
    assert.equal(await p.locator(".resultRow").count(), 118);
    await click("#filters");
    assert.equal(await p.inputValue("#selfamily"), "");
    await select("#selperiod", "3");
    await click("#filterForm .primary");
    assert.equal(await p.locator(".resultRow").count(), 8);
    await click('[data-list="12"]');
    assert.equal(await get("#modalTitle"), "Magnesium");
    await click("#close");
    await click("#reset");
    await click("#toggleList");
    await fill("#find", "MgCl2");
    await p.press("#find", "Enter");
    assert.match(await get(".bond"), /MgCl₂/);
    await click("nav [data-go=table]");
    await fill("#find", "Mg + Cl");
    await p.press("#find", "Enter");
    assert.match(await get(".math"), /1.85/);
    await click("nav [data-go=table]");
    await p.setViewportSize({ width: 1366, height: 850 });
    await click('[aria-label="Period 3"]');
    await click("#isolate");
    assert.equal(await p.locator(".resultRow").count(), 8);
    await click("#isolate");
    await click("#reset");
    await click('[aria-label="Period 1"]');
    await click('[aria-label="Group 2"]');
    assert.match(await get(".empty"), /No elements/);
    await click("#emptyReset");
    await p.focus('.tile[data-z="12"]');
    await p.keyboard.press("ArrowRight");
    assert.equal(
      await p.evaluate(() => document.activeElement.dataset.z),
      "13",
    );
    await p.keyboard.press("ArrowUp");
    assert.equal(await p.evaluate(() => document.activeElement.dataset.z), "5");
    // Exercise every element's detail panel and the isotope and charge selectors.
    await p.evaluate(() => {
      for (const el of document.querySelectorAll(".tile")) {
        el.click();
        if (
          document.querySelector("#modalTitle").textContent !==
          el.querySelector(".elname").textContent
        )
          throw new Error("Wrong detail");
        if (!document.querySelector("#isotope").options.length)
          throw new Error("Missing isotope");
        if (document.querySelector("dialog").innerText.includes("undefined"))
          throw new Error("Missing data");
        document.querySelector("#close").click();
      }
    });
    assert.deepEqual(errors, []);
    console.log("Chrome passed at seven widths, both themes, all views.");
  } finally {
    await browser.close();
  }
})();
