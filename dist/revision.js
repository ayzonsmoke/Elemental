"use strict";
const mastery = readLocal("mastery", {}),
  topics = [
    "Electrons",
    "Trends",
    "Trends",
    "Isotopes",
    "Electrons",
    "Bonding",
    "Bonding",
    "Bonding",
    "Bonding",
    "Trends",
    "Trends",
    "Electrons",
    "Electrons",
    "Trends",
    "Isotopes",
  ];
const rubrics = [
  [
    "Trends",
    "Explain the drop in first ionisation energy from Mg to Al.",
    [
      "Mg loses a 3s electron. Al loses a 3p electron.",
      "The 3p electron is higher in energy and more shielded.",
      "It is less strongly attracted to the nucleus, so less energy is needed.",
    ],
  ],
  [
    "Trends",
    "Why is the first ionisation energy of S lower than that of P?",
    [
      "S has a pair in one 3p orbital. P has three singly occupied 3p orbitals.",
      "Repulsion between paired electrons in S makes one easier to remove.",
    ],
  ],
  [
    "Bonding",
    "Explain why CO₂ has polar bonds but no overall dipole.",
    [
      "O is more electronegative than C, so the shared pairs are pulled towards O.",
      "CO₂ is linear with two identical C=O bonds.",
      "The equal bond dipoles oppose and cancel.",
    ],
  ],
  [
    "Isotopes",
    "Explain how a time-of-flight instrument separates and detects positive ions of equal charge.",
    [
      "Ions are accelerated to the same kinetic energy.",
      "From Eₖ = ½mv², lighter ions travel faster through the drift region.",
      "Lighter ions therefore reach the detector sooner.",
      "Ions gain electrons at the detector. Current relates to abundance.",
    ],
  ],
  [
    "Electrons",
    "Explain the large jump between the second and third ionisation energies of Mg.",
    [
      "Mg loses two 3s electrons first.",
      "The third electron is removed from the inner 2p subshell.",
      "It experiences stronger nuclear attraction due to reduced distance and shielding.",
    ],
  ],
  [
    "Bonding",
    "Why does solid MgO have a high melting point?",
    [
      "MgO has a giant ionic lattice.",
      "There is strong electrostatic attraction between Mg²⁺ and O²⁻ ions.",
      "A large amount of energy is required to overcome these attractions.",
    ],
  ],
];
const fields = {
  s: "Symbol",
  name: "Name",
  ar: "Mass on table",
  z: "Proton number",
};
let practiceType = "choice",
  field = "s",
  challenge = false,
  focusTopic = "All topics";
function flashcards() {
  let cards = bank.map(([q, a, , , , why]) => [q, a + " · " + why]);
  cards.push(...rubrics.map(([, q, steps]) => [q, steps.join(" ")]));
  for (const e of elements) {
    cards.push(
      ["What is the symbol for " + e.name + "?", e.s],
      ["Which element has atomic number " + e.z + "?", e.name],
    );
    if (notes[e.z]) cards.push(["My notes on " + e.name, notes[e.z]]);
  }
  const clean = (s) => s.replace(/[\t\r\n]+/g, " ").trim();
  download(
    "Elemental-Anki.txt",
    new Blob(
      [
        "#separator:tab\n#html:false\n" +
          cards.map((row) => row.map(clean).join("\t")).join("\n"),
      ],
      { type: "text/plain;charset=utf-8" },
    ),
  );
}
function quiz() {
  if (stopLive) stopLive();
  const mode = practiceType,
    recall = mode === "recall",
    written = mode === "written";
  main.innerHTML = `<div class="study test">${heading("Practice", "Up to five questions at a time. Missed questions come back more often.")}<div class="rail">${dropdown(
    "practiceType",
    "Practice mode",
    [
      ["choice", "Quick quiz"],
      ["recall", "Hide a property"],
      ["written", "Mark by mark"],
    ],
    mode,
  )}${
    recall
      ? dropdown("field", "Hidden property", Object.entries(fields), field)
      : dropdown(
          "topicPick",
          "Focus",
          ["All topics", ...new Set(topics)].map((s) => [s, s]),
          focusTopic,
        )
  }<button id="timed" aria-pressed="${challenge}" class="btn">Timed · 60 s</button></div><article id="question"></article><article><h3>Progress on this device</h3><div id="stats"></div><button class="btn" id="anki">Export Anki cards</button><p class="hint">Import as two tab-separated fields in Anki. Includes your element notes. Written answers use original AQA-style marking points for self-assessment.</p></article></div>`;
  $("#anki").onclick = flashcards;
  for (const [id, set] of [
    ["practiceType", (v) => (practiceType = v)],
    ["field", (v) => (field = v)],
    ["topicPick", (v) => (focusTopic = v)],
  ])
    if ($("#" + id))
      $("#" + id).onchange = (ev) => {
        set(ev.target.value);
        quiz();
      };
  $("#timed").onclick = () => {
    challenge = !challenge;
    quiz();
  };
  function stats() {
    let counts = {};
    for (const v of Object.values(mastery)) {
      let c = (counts[v.topic] ??= [0, 0]);
      c[0] += v.correct;
      c[1] += v.attempts;
    }
    $("#stats").innerHTML =
      Object.entries(counts)
        .map(([name, [correct, total]]) =>
          row(
            esc(name),
            correct +
              " / " +
              total +
              " · " +
              Math.round((correct * 100) / total) +
              "%",
          ),
        )
        .join("") || "<p>Complete a question to start tracking accuracy.</p>";
  }
  stats();
  let deck = (recall ? elements : written ? rubrics : bank)
    .map((item, i) => {
      let id = mode + "-" + (recall ? field : "") + i,
        last = mastery[id];
      return {
        item,
        id,
        area: recall ? "Recall" : written ? item[0] : topics[i],
        rank: Math.random() * (last?.missed ? 5 : last ? 1 : 2),
      };
    })
    .filter(
      (q) => recall || focusTopic === "All topics" || q.area === focusTopic,
    )
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 5);
  let i = 0,
    score = 0,
    timer,
    remaining = 60,
    box = $("#question"),
    end = Date.now() + 60000;
  stopLive = () => {
    clearInterval(timer);
    stopLive = null;
  };
  function finish() {
    clearInterval(timer);
    box.innerHTML = `<h2>${score} out of ${deck.length}${remaining <= 0 ? " · Time up" : ""}</h2><p>${score === deck.length ? "All correct. Try another topic." : "Review these questions before your next round."}</p>${deck
      .filter((q) => !q.ok)
      .map(
        ({ item }) =>
          `<details class="fold"><summary>${recall ? item.name : written ? item[1] : item[0]}</summary><p>${recall ? fields[field] + " · " + item[field] : written ? item[2].join(" ") : item[1] + " · " + item[5]}</p></details>`,
      )
      .join("")}<button class="btn primary" id="fresh">New round</button>`;
    $("#fresh").onclick = quiz;
  }
  function display() {
    if (i >= deck.length) return finish();
    const q = deck[i],
      item = q.item;
    box.innerHTML = `<div class="eyebrow">${q.area} · ${i + 1} / ${deck.length} <span id="timer">${challenge ? " · " + remaining + " s" : ""}</span></div><progress value="${i}" max="${deck.length}"></progress><h2>${recall ? "Which " + fields[field].toLowerCase() + " is hidden?" : written ? item[1] : item[0]}</h2><div id="responses"></div><div role="status" id="feedback"></div>`;
    const area = $("#responses");
    function record(ok, msg) {
      if (q.ok != null) return;
      q.ok = ok;
      score += Number(ok);
      const m = (mastery[q.id] ??= { attempts: 0, correct: 0, topic: q.area });
      m.attempts++;
      m.correct += Number(ok);
      m.missed = !ok;
      saveLocal("mastery", mastery);
      stats();
      $("#feedback").innerHTML =
        `<h3>${ok ? "Correct" : "Review this one"}</h3><p>${msg}</p><button class="btn primary" id="next">${i === deck.length - 1 ? "See results" : "Next question →"}</button>`;
      $("#next").onclick = () => {
        i++;
        display();
      };
      $("#next").focus({ preventScroll: true });
    }
    if (recall) {
      area.innerHTML = `<div class="recallTile" style="color:${colour(item)}">${["ar", "s", "name", "z"].map((k) => `<div>${field === k ? "?" : item[k]}</div>`).join("")}</div><form class="rail"><input class="textinput" autocomplete="off" aria-label="Your answer" required><button class="btn primary">Check</button></form>`;
      area.querySelector("form").onsubmit = (ev) => {
        ev.preventDefault();
        let input = area.querySelector("input"),
          a = input.value.trim(),
          target = String(item[field]);
        let ok =
          field === "ar" || field === "z"
            ? a === target || +a === +target.replace(/[\[\]]/g, "")
            : field === "s"
              ? a === target
              : a.toLowerCase() === target.toLowerCase();
        input.disabled = true;
        area.querySelector("button").disabled = true;
        record(
          ok,
          fields[field] +
            " · " +
            target +
            (field === "s" ? " · Symbols are case sensitive." : ""),
        );
      };
    } else if (written) {
      area.innerHTML = `<textarea placeholder="Write your answer, or work on paper" aria-label="Your response"></textarea><button class="btn" id="reveal">Reveal ${item[2].length} marking points</button>`;
      $("#reveal").onclick = () => {
        $("#reveal").remove();
        area.insertAdjacentHTML(
          "beforeend",
          "<p>Tick each point you covered.</p>" +
            item[2]
              .map(
                (s) =>
                  `<label class="check"><input type="checkbox">${s}</label>`,
              )
              .join("") +
            '<button class="btn" id="mark">Record marks</button>',
        );
        $("#mark").onclick = () => {
          let n = $$("#responses :checked").length;
          $$("#responses input,#mark").forEach((b) => (b.disabled = true));
          record(
            n === item[2].length,
            n +
              " / " +
              item[2].length +
              " marks. A full answer counts as correct.",
          );
        };
      };
    } else {
      area.innerHTML = shuffle([1, 2, 3, 4])
        .map(
          (n, j) =>
            `<button class="answer" data-answer="${n}"><span>${"ABCD"[j]}</span>${item[n]}</button>`,
        )
        .join("");
      $$(".answer").forEach(
        (b) =>
          (b.onclick = () => {
            const ok = b.dataset.answer === "1";
            $$(".answer").forEach((a) => (a.disabled = true));
            $('[data-answer="1"]').classList.add("right");
            if (!ok) b.classList.add("wrong");
            record(ok, item[5]);
          }),
      );
    }
  }
  display();
  if (challenge)
    timer = setInterval(() => {
      remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (!remaining) finish();
      else if ($("#timer")) $("#timer").textContent = " · " + remaining + " s";
    }, 250);
}
