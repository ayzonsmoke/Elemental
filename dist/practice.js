const courses = {
  p3: [
    "Period 3",
    "Na Mg Al Si P S Cl Ar",
    {
      ie: "More protons attract electrons in the same main shell more strongly, with little extra shielding. Al dips because a higher-energy 3p electron is easier to remove than a 3s electron. At S, repulsion in a paired 3p orbital makes removal easier than in P.",
      en: "Nuclear charge increases with similar shielding. Smaller atoms attract a shared pair more strongly. Argon has no Pauling value in this source.",
      radius:
        "Nuclear charge rises while shielding changes little. The outer electrons are pulled closer. Argon rarely forms covalent bonds, so its quoted covalent radius is less directly comparable.",
      mp: "Metallic bonding strengthens from Na to Al. Silicon has a giant covalent network. White phosphorus (P₄), sulfur (S₈) and chlorine (Cl₂) are molecular. S₈ has more electrons and stronger London forces than P₄. Argon consists of single atoms.",
      bp: "Boiling separates particles. A giant covalent network demands far more energy to disrupt than the London forces between small molecules. The quoted values use white phosphorus and common elemental forms.",
    },
  ],
  p2: [
    "Period 2",
    "Li Be B C N O F Ne",
    {
      ie: "The general rise reflects increasing nuclear charge with similar shielding. B loses a higher-energy 2p electron. O loses a paired 2p electron, where repulsion makes removal easier.",
      mp: "Boron forms a giant network. Carbon sublimes at atmospheric pressure. N₂, O₂ and F₂ are small molecules held together by weak London forces.",
      bp: "Carbon sublimes at atmospheric pressure. Weak London forces between the small molecules at the right of the period are easily overcome.",
      radius:
        "Increasing nuclear charge pulls the second shell closer. Neon rarely forms bonds, so treat its covalent radius with caution.",
      en: "Increasing nuclear charge and similar shielding make the shared pair more strongly attracted across the period. Fluorine has the highest Pauling value.",
    },
  ],
  g2: [
    "Group 2",
    "Be Mg Ca Sr Ba",
    {
      ie: "Down Group 2 the outer s electron is further from the nucleus. Extra shells increase shielding. These effects outweigh the increased nuclear charge, so less energy is needed to remove the electron.",
      en: "The shared pair is further from the positive nucleus and more shielded. Electronegativity generally decreases.",
      radius:
        "Each step down adds an occupied electron shell. Increased distance and shielding outweigh the larger nuclear charge.",
      mp: "All have metallic bonding. Cation size and changes in crystal packing affect the melting point. Magnesium is an exception to the overall decrease.",
      bp: "Boiling disrupts metallic bonding. The measured values are irregular, so avoid assuming a smooth trend from atomic radius alone.",
    },
  ],
  g7: [
    "Group 7 · Halogens",
    "F Cl Br I",
    {
      mp: "F₂, Cl₂, Br₂ and I₂ are simple molecular. More electrons make larger molecules more polarisable. Stronger London forces need more energy to overcome.",
      bp: "Larger electron clouds are more easily distorted. Stronger London forces between molecules increase boiling points. The covalent X–X bonds remain intact.",
      radius:
        "Each successive element has another occupied electron shell, increasing the distance to the outer electrons.",
      en: "More occupied shells increase the distance and shielding between the nucleus and a shared pair. The attraction decreases down Group 7.",
      ie: "Outer electrons are more distant and more shielded down the group. Less energy is needed to remove one despite the higher nuclear charge.",
    },
  ],
  g1: [
    "Group 1 · Alkali metals",
    "Li Na K Rb Cs",
    {
      ie: "An extra occupied shell increases distance and shielding. The outer s electron is easier to remove, which helps explain the increase in reactivity.",
      radius:
        "The outer electron occupies a higher main energy level at each step. Increased shielding contributes to the increase in radius.",
      en: "The attraction for a shared pair weakens overall as distance and shielding increase.",
      mp: "Each atom contributes one delocalised electron. Larger positive ions have lower charge density and attract the electrons less strongly.",
      bp: "Larger positive ions attract the delocalised electrons less strongly. Less energy is needed to separate the atoms.",
    },
  ],
};
let topic = "p3",
  metric = "ie";
function trends() {
  let [name, syms, notes] = courses[topic],
    list = syms.split(" ").map(bySymbol);
  let vals = list.map((e) => e[metric]).filter((n) => n !== null),
    min = Math.min(...vals, 0),
    max = Math.max(...vals, 0),
    ratio = (x) => (100 * (x - min)) / (max - min),
    zero = ratio(0);
  main.innerHTML = `<div class="study">${heading("Periodic trends", "Explore the data, then connect the pattern to atomic structure and bonding.")}
 <div class="controls">${dropdown(
   "topic",
   "Select group or period",
   Object.entries(courses).map(([k, c]) => [k, c[0]]),
   topic,
 )}${dropdown("metric", "Property", Object.entries(props), metric, "trends")}</div>
 <article class="graph"><h2>${props[metric]} <span class="dimtext">· ${units[metric]}</span></h2>
 <div class="bars" style="--zero:${zero}%">${list
   .map((e) => {
     let v = e[metric],
       bottom = Math.min(zero, ratio(v)),
       height = Math.abs(ratio(v) - zero);
     return `<button data-detail="${e.z}" title="${e.name} · ${format(e, metric)} ${units[metric]}" style="--t:${colour(e)}"><span style="bottom:${bottom}%;height:${height}%"><b class="${v < 0 ? "negative" : ""}">${format(e, metric)}</b></span><strong>${e.s}</strong></button>`;
   })
   .join(
     "",
   )}</div><p class="hint">Select a bar for element details. ${vals.length < list.length ? "A dash means no value is plotted." : ""}</p></article>
 <article><div class="eyebrow">${name}</div><h2>Explain the trend</h2><p>${notes[metric]}</p></article></div>`;
  $("#topic").onchange = (ev) => {
    topic = ev.target.value;
    trends();
  };
  $("#metric").onchange = (ev) => {
    metric = ev.target.value;
    trends();
  };
}
const bank = [
  [
    "Which element has the configuration [Ne] 3s²?",
    "Mg",
    "Na",
    "Ca",
    "Al",
    "Neon accounts for ten electrons. Two more give atomic number 12.",
  ],
  [
    "Which atom has the lowest first ionisation energy?",
    "Na",
    "Mg",
    "Al",
    "Si",
    "Sodium has the least nuclear charge in this set. Its last electron is in the third shell, with similar inner shielding to the others.",
  ],
  [
    "Why does first ionisation energy fall from Mg to Al?",
    "Al loses a higher-energy 3p electron",
    "Al has fewer protons",
    "Al loses a 2p electron",
    "Mg has an extra shell",
    "The 3p electron is more shielded and further from the nucleus on average than a 3s electron.",
  ],
  [
    "How many neutrons are in ³⁷Cl⁻?",
    "20",
    "17",
    "18",
    "19",
    "The atomic number is 17. Subtract 17 from 37. The negative charge changes only the number of electrons.",
  ],
  [
    "Which species has 10 electrons?",
    "Mg²⁺",
    "Cl⁻",
    "O⁻",
    "Na",
    "Magnesium has 12 protons. Its 2+ ion has lost two electrons.",
  ],
  [
    "Which pure element is giant covalent?",
    "Silicon",
    "Magnesium",
    "Chlorine",
    "Argon",
    "Silicon forms an extended network. Magnesium is metallic, chlorine is molecular and argon is monatomic.",
  ],
  [
    "What is overcome when iodine melts?",
    "London forces between I₂ molecules",
    "I–I covalent bonds",
    "Ionic bonds",
    "Metallic bonds",
    "The molecules stay intact as the solid melts.",
  ],
  [
    "Which formula balances magnesium and chloride ions?",
    "MgCl₂",
    "Mg₂Cl",
    "MgCl",
    "Mg₂Cl₃",
    "One Mg²⁺ needs two Cl⁻ ions to balance its charge.",
  ],
  [
    "Why is CO₂ non-polar overall?",
    "Equal bond dipoles cancel in a linear molecule",
    "The C=O bonds are non-polar",
    "Carbon and oxygen have equal electronegativities",
    "It has no shared electrons",
    "Each C=O bond is polar. The identical dipoles act in opposite directions.",
  ],
  [
    "Which halogen has the highest boiling point?",
    "I₂",
    "Br₂",
    "Cl₂",
    "F₂",
    "I₂ has the most electrons and the most polarisable electron cloud, so it has the strongest London forces.",
  ],
  [
    "Which element has the greatest electronegativity?",
    "F",
    "Cl",
    "O",
    "N",
    "Fluorine attracts a shared pair most strongly. It has a small radius and high effective nuclear charge.",
  ],
  [
    "Which is the ground-state configuration of Cr?",
    "[Ar] 3d⁵ 4s¹",
    "[Ar] 3d⁴ 4s²",
    "[Ar] 3d⁶",
    "[Ar] 3d³ 4s²",
    "Chromium has a half-filled 3d subshell and one electron in 4s.",
  ],
  [
    "Which subshell loses an electron first when Fe forms Fe²⁺?",
    "4s",
    "3d",
    "3p",
    "4p",
    "Both 4s electrons are lost. Fe²⁺ is [Ar] 3d⁶.",
  ],
  [
    "Why does first ionisation energy fall from P to S?",
    "Repulsion between paired 3p electrons",
    "Sulfur has a new shell",
    "Phosphorus has more protons",
    "Sulfur loses a 3s electron",
    "Sulfur is 3p⁴. The first pair in a 3p orbital repels, making it easier to remove one electron.",
  ],
  [
    "Why is the relative atomic mass of chlorine about 35.5?",
    "It is a weighted mean of isotopic masses",
    "Each atom has half a neutron",
    "Its mass number is 35.5",
    "Its two main isotopes are equally abundant",
    "Chlorine-35 is more abundant than chlorine-37. Each individual mass number is an integer.",
  ],
];
function shuffle(items) {
  let a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let questions = [],
  at = 0,
  answers = [],
  choices = [];
function start(items) {
  questions = items;
  at = 0;
  answers = [];
  choices = items.map((q) => shuffle(q.slice(1, 5)));
  quiz();
}
function quiz() {
  if (!questions.length) return start(shuffle(bank).slice(0, 5));
  let wrong = questions.filter((q, i) => answers[i] && answers[i] !== q[1]),
    score = answers.length - wrong.length,
    q = questions[at],
    answer = answers[at];
  main.innerHTML = `<div class="study test">${heading("Quick practice", "AQA A-level Chemistry · Atomic structure, bonding and periodicity")}
 <article>${
   !q
     ? `<h2>${score} out of ${questions.length} correct</h2><p>${wrong.length ? "Try the missed questions again to check your understanding." : "You answered every question correctly."}</p><div class="actions"><button class="btn primary" id="fresh">New questions</button>${wrong.length ? '<button class="btn" id="retry">Retry missed questions</button>' : ""}</div>`
     : `
 <div class="row"><span>Question ${at + 1} of ${questions.length}</span><b>${score} correct</b></div><progress value="${answers.length}" max="${questions.length}"></progress><h2>${q[0]}</h2>
 ${choices[at].map((v, i) => `<button class="answer ${answer ? (v === q[1] ? "right" : answer === v ? "wrong" : "") : ""}" ${answer ? "disabled" : ""}><span>${"ABCD"[i]}</span>${v}</button>`).join("")}
 ${answer ? `<div role="status"><h3>${answer === q[1] ? "Correct" : "Correct answer · " + q[1]}</h3><p>${q[5]}</p></div><button class="btn primary" id="next">${at + 1 === questions.length ? "See results" : "Next question"}</button>` : ""}`
 }</article></div>`;
  $$(".answer").forEach(
    (b, i) =>
      (b.onclick = () => {
        answers[at] = choices[at][i];
        quiz();
        $("#next").focus();
      }),
  );
  if ($("#next"))
    $("#next").onclick = () => {
      at++;
      quiz();
    };
  if ($("#fresh")) $("#fresh").onclick = () => start(shuffle(bank).slice(0, 5));
  if ($("#retry")) $("#retry").onclick = () => start(shuffle(wrong));
}
go("table");
