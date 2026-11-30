// Every number on the page comes from here. Measured November 2026 on an M4 Max MacBook Pro,
// macOS 26.6, Chrome 158.

// Brand icons are each product's own site icon, shown so the rows are recognisable at a glance.
const icons = {
  Powder: "icon.png",
  "Hyperliquid web": "logos/hyperliquid.png",
  Jupiter: "logos/jupiter.png",
  "DEX Screener": "logos/dexscreener.png",
  GMGN: "logos/gmgn.png",
  Axiom: "logos/axiom.png",
  "Banana Gun": "logos/bananagun.png",
  Trojan: "logos/trojan.png",
  Based: "logos/based.png",
  "pvp.trade": "logos/pvp.png",
  Phantom: "logos/phantom.png",
};

// One product in a comparison: icon, name, a bar to scale, and the value written out.
const barRow = (name, tone, width, value, note = "") =>
  `<div class="barrow ${tone}" title="${name}: ${value}">
    <img src="${icons[name]}" width="22" height="22" alt="" loading="lazy">
    <span class="name">${name}${note ? `<i>${note}</i>` : ""}</span>
    <span class="track"><span style="width:${width}"></span></span>
    <span class="value">${value}</span>
  </div>`;

const products = ["Powder", "Hyperliquid web", "Jupiter", "DEX Screener", "GMGN"];

// value: what the bar shows, the average of the runs. text: the same, as written beside the bar.
// figure: Powder's own value and unit, set large at the top of the tile.
const charts = [
  {
    title: "Time to first chart",
    unit: "Milliseconds, first visit",
    figure: ["696", "ms"],
    rows: [[696, "696 ms"], [2055, "2,055 ms"], [2253, "2,253 ms"], [3213, "3,213 ms"], [2798, "2,798 ms"]],
  },
  {
    title: "Memory in use",
    unit: "MB, whole app or whole browser",
    figure: ["341", "MB"],
    rows: [[341, "341 MB"], [2091, "2,091 MB"], [1486, "1,486 MB"], [1974, "1,974 MB"], [1714, "1,714 MB"]],
  },
  {
    title: "Processor while idle",
    unit: "% of one core per live market, streaming, hands off",
    figure: ["2.7", "%"],
    rows: [[2.7, "2.7%"], [14.0, "14%"], [35.7, "36%"], [3.3, "3%"], [11.6, "12%"]],
  },
];

// Stages of one order, in milliseconds. "ours" is time spent in Powder's own code.
const paths = [
  {
    title: "Hyperliquid market order",
    seen: "Shown on screen at 0 ms",
    stages: [
      { name: "Sign", ms: 0.08, text: "0.08 ms", ours: true },
      { name: "Network and exchange", ms: 780, text: "780 ms" },
    ],
  },
  {
    title: "Solana swap",
    seen: "Shown on screen at 0 ms",
    stages: [
      { name: "Sign", ms: 0.05, text: "0.05 ms", ours: true },
      { name: "Send", ms: 82, text: "82 ms" },
      { name: "Land in a block", ms: 626, text: "626 ms" },
    ],
  },
];

const fees = {
  "fees-solana": [["Powder", 0], ["Banana Gun", 0.5], ["Trojan", 0.9], ["Axiom", 0.95], ["GMGN", 1]],
  "fees-perps": [["Powder", 0], ["Axiom", 0.01], ["Based", 0.025], ["pvp.trade", 0.038], ["Phantom", 0.05]],
};

// ---- Benchmarks: one tile per measure, Powder's figure set large and picked out in the bars.

document.getElementById("charts").innerHTML = charts
  .map((chart, position) => {
    const max = Math.max(...chart.rows.map(([value]) => value));
    const rows = chart.rows
      .map(([value, text], index) =>
        barRow(products[index], index === 0 ? "us" : "them", `${Math.max((value / max) * 100, 0.6)}%`, text),
      )
      .join("");
    const head = `<h3>${chart.title}</h3>
      <p class="fig">${chart.figure[0]}<small> ${chart.figure[1]}</small></p>
      <p class="unit">${chart.unit}</p>`;
    return position === 0
      ? `<article class="tile chart lead"><div>${head}</div><div>${rows}</div></article>`
      : `<article class="tile chart">${head}${rows}</article>`;
  })
  .join("");

// ---- Order path: stages to scale, with Powder's own (sub-millisecond) part marked rather than drawn to scale.

document.getElementById("paths").innerHTML = paths
  .map((path) => {
    const total = path.stages.reduce((sum, stage) => sum + stage.ms, 0);
    const ours = path.stages.find((stage) => stage.ours);
    const [figure, unit] = ours.text.split(" ");
    const bar = path.stages
      .map((stage) =>
        stage.ours
          ? `<span class="tick" title="${stage.name}: ${stage.text}"></span>`
          : `<span class="seg" style="flex:${stage.ms}" title="${stage.name}: ${stage.text}"></span>`,
      )
      .join("");
    const legend = path.stages
      .map((stage) => `<li class="${stage.ours ? "ours" : ""}">${stage.name} <b>${stage.text}</b></li>`)
      .join("");
    return `<article class="tile path">
      <h3>${path.title}</h3>
      <p class="sub">${Math.round(total).toLocaleString("en-US")} ms to confirmed</p>
      <p class="fig">${figure}<small> ${unit}</small></p>
      <p class="cap">Powder's part: signing</p>
      <div class="pathbar">${bar}</div>
      <ol class="legend">${legend}</ol>
      <p class="seen">${path.seen}</p>
    </article>`;
  })
  .join("");

// ---- Commission slider: logarithmic, $1,000 at the left to $10,000,000 at the right.

const slider = document.getElementById("volume");
const output = document.getElementById("volume-value");
const dollars = (value, digits) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits });

function volume() {
  const raw = 10 ** (3 + (Number(slider.value) / 100) * 4);
  const unit = 10 ** (Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / unit) * unit;
}

function renderFees() {
  const amount = volume();
  output.textContent = dollars(amount, 0);
  slider.style.setProperty("--p", `${slider.value}%`);
  for (const [id, rows] of Object.entries(fees)) {
    const highest = Math.max(...rows.map(([, rate]) => rate));
    document.getElementById(id).innerHTML = rows
      .map(([name, rate]) => {
        const cost = (amount * rate) / 100;
        return barRow(
          name,
          rate === 0 ? "us" : "cost",
          rate === 0 ? "3px" : `${(rate / highest) * 100}%`,
          dollars(cost, cost < 100 && cost > 0 ? 2 : 0),
          `${rate}%`,
        );
      })
      .join("");
  }
}

slider.addEventListener("input", renderFees);
renderFees();

// ---- The version shown comes from the release the site was built with.

fetch("downloads/version.txt")
  .then((reply) => (reply.ok ? reply.text() : ""))
  .then((text) => {
    const version = text.trim().replace(/^v/, "");
    if (version) for (const element of document.querySelectorAll(".version")) element.textContent = version;
  })
  .catch(() => {});
