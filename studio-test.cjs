const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  http = require("node:http");
const server = http.createServer((req, res) => {
  const name =
    req.url.split("?")[0].slice("/Elemental/".length) || "index.html";
  if (
    !req.url.startsWith("/Elemental/") ||
    !/^((dist\/)?[a-zA-Z0-9-]+\.(js|html|css|png|webp|webmanifest))$/.test(name) ||
    !fs.existsSync(name)
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      js: "text/javascript",
      css: "text/css",
      html: "text/html",
      png: "image/png",
      webp: "image/webp",
      webmanifest: "application/manifest+json",
    }[name.split(".").pop()],
  );
  res.end(fs.readFileSync(name));
});
(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER || "chrome" });
  try {
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const base = "http://127.0.0.1:" + server.address().port + "/Elemental/";
    const p = await b.newPage({
      viewport: { width: 1180, height: 840 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (err) => {
      errors.push(err.message);
      console.error(err.message);
    });
    const click = (s) => p.click(s),
      get = (s) => p.innerText(s),
      select = (s, v) => p.selectOption(s, String(v));
    await p.goto(base);
    await p.waitForFunction(
      () => offlineReady && navigator.serviceWorker.controller,
    );
    await click('[aria-label="Period 3"]');
    await click("#plotSelection");
    assert.equal(await p.locator(".bars button").count(), 8);
    await click("nav [data-go=table]");
    await click("#reset");
    await click('[aria-label="Period 4"]');
    await click("#plotSelection");
    await click("#none");
    await click("[data-subset]");
    await click("#graphNow");
    assert.equal(await p.locator("#plot g").count(), 1);
    await click("nav [data-go=table]");
    await click("#reset");
    await click("#examBtn");
    assert.equal(await p.locator(".paper .cell").count(), 111);
    assert.equal(
      await p.evaluate(
        () => new Set($$(".paper .cell").map((c) => c.style.gridArea)).size,
      ),
      111,
    );
    await click("#close");
    await click("#tempBtn");
    await p.evaluate(() => {
      temperature = 1000;
      setTemp();
    });
    assert.equal(await p.evaluate(() => phase(bySymbol("Mg"))), "Liquid");
    await click("#room");
    await click("#tempBtn");
    await click('.tile[data-z="12"]');
    await click("#save");
    await click("#removeElectron");
    await click("#removeElectron");
    assert.match(await get("#ionLabel"), /10 e/);
    await click(".elementCard .fold:has(textarea) summary");
    await p.fill("textarea", "<Practice>");
    await click("#close");
    await p.reload();
    await click("#marks");
    assert.match(await get("dialog"), /<Practice>/);
    await click("#close");
    await click("nav [data-go=compare]");
    await click("#transfer");
    assert.equal(await p.inputValue("#step"), "100");
    await click("#build");
    await click("[data-drop=O]");
    await click("[data-drop=H]");
    assert.match(await get(".visuals"), /2 BP · 2 LP/);
    await click("#dots");
    assert.match(await get("#drawing"), /electrons/);
    for (const fmt of ["png", "svg"]) {
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        click(
          ".export button:" +
            (fmt === "png" ? "first-of-type" : "last-of-type"),
        ),
      ]);
      assert(fs.statSync(await d.path()).size > 700);
    }
    await p.evaluate(() => {
      for (const [f, [, m, n]] of Object.entries(shapes)) {
        pair = [bySymbol(m), bySymbol(n)];
        compare();
        if (!$("#dots") || /undefined|NaN/.test($(".visuals").innerHTML))
          throw Error(f);
        $("#dots").click();
      }
    });
    await click("#multi");
    await select("#addGraph", 12);
    await select("#metric", "density");
    assert.match(p.url(), /custom\/density/);
    await click("#plot g");
    await click("#close");
    await click("nav [data-go=lab]");
    for (let i = 0; i < 9; i++) await select("#modelType", i);
    await click("[data-lab=lattice]");
    for (let i = 0; i < 3; i++) await select("#modelType", i);
    await click("[data-lab=energy]");
    await select("#labEl", 12);
    await click('button[data-energy="0"]');
    await click('button[data-energy="2"]');
    assert.match(await get("#explain"), /inner shell/);
    await click("[data-lab=spectra]");
    await select("#labEl", 17);
    await click("#double");
    assert.match(await get(".peakList"), /m\/z 72/);
    assert.match(await get("#mean"), /35\.45/);
    await p.locator(".sample input").nth(1).fill("88");
    assert.match(await get("#mean"), /100%/);
    await click("#restoreIso");
    const checks = await p.evaluate(() => {
      const fails = [];
      for (const e of elements) {
        for (const f of [isotopeLab, ionGraph, oxLab]) {
          f(e);
          if (/undefined|NaN|Infinity/.test($("#work").innerHTML))
            fails.push(f.name + " " + e.s);
        }
      }
      return fails;
    });
    assert.deepEqual(checks, []);
    await click("nav [data-go=quiz]");
    await select("#practiceType", "written");
    await click("#reveal");
    await click("#mark");
    await click("#next");
    await select("#practiceType", "recall");
    await p.fill(".textinput", "Mg");
    await click("form .btn");
    await click("#next");
    await click("#timed");
    assert.match(await get("#timer"), /60 s/);
    await click("nav [data-go=table]");
    for (const width of [320, 390, 768, 1024, 1366]) {
      await p.setViewportSize({ width, height: 820 });
      const problems = await p.evaluate(() => {
        const flaws = [];
        for (const tab of Object.keys(labs)) {
          labTab = tab;
          go("lab");
          if (document.body.scrollWidth > innerWidth + 1)
            flaws.push(tab + " " + document.body.scrollWidth);
        }
        topic = "custom";
        go("trends");
        if (document.body.scrollWidth > innerWidth + 1) flaws.push("custom");
        for (const t of ["choice", "written", "recall"]) {
          practiceType = t;
          go("quiz");
          if (document.body.scrollWidth > innerWidth + 1)
            flaws.push("quiz " + t);
        }
        go("table");
        return flaws;
      });
      assert.deepEqual(problems, [], width + " " + problems.join(", "));
    }
    await p.context().setOffline(true);
    await p.reload();
    assert.equal(await p.locator(".tile").count(), 118);
    await p.goto(base + "#element/Mg/25/2");
    await p.waitForSelector("#ionLabel");
    assert.match(await get("#ionLabel"), /10 e/);
    await click("#close");
    await p.goto(base + "#compare/Na/Cl");
    await p.waitForSelector(".bond");
    assert.match(await get(".bond"), /NaCl/);
    await p.goto(base + "#trends/custom/en/N,O,F");
    await p.waitForSelector("#plot");
    assert.equal(await p.locator("[data-cut]").count(), 3);
    assert.deepEqual(errors, []);
    console.log(
      "Studio, responsive layouts, offline reload, data, diagrams, downloads and routes passed.",
    );
  } finally {
    server.close();
    await b.close();
  }
})();
