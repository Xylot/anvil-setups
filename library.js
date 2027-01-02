"use strict";

const $ = selector => document.querySelector(selector);
const grid = $("#grid");
const details = $("#details");
const counts = $("#counts");
const query = $("#query");
const display = $("#display");
let catalog = [];
let slots = 0;

function gridColumns(width, height, n) {
  const ideal = Math.sqrt(n * width / (1.5 * height));
  const score = c => Math.min(width / (1.5 * c), height / Math.ceil(n / c));
  let best = 1;
  for (let c = 2; c <= n; c++) {
    const delta = score(c) - score(best);
    if (delta > 0 || (delta === 0 && Math.abs(c - ideal) <= Math.abs(best - ideal))) best = c;
  }
  return best;
}

function shape(setup) {
  const pattern = setup.Pattern;
  if (!pattern) return "Adaptive";
  if (pattern.height > pattern.width) return "Portrait";
  return pattern.width / pattern.height >= 2 ? "Ultrawide" : "Landscape";
}

// Adaptive layouts have no fixed coordinates. Use a representative 16:9 screen.
function adaptive(setup) {
  const n = setup.Capacity;
  const width = 1920, height = 1080;
  const slots = [];
  function rows(x, w, count, columns) {
    const bands = Math.ceil(count / columns);
    for (let row = 0; row < bands; row++) {
      const size = Math.min(columns, count - row * columns);
      for (let i = 0; i < size; i++) {
        slots.push({ X: x + w * i / size, Y: height * row / bands, Width: w / size, Height: height / bands });
      }
    }
  }
  if (n > 1 && ["MainLeft", "MainRight"].includes(setup.Layout)) {
    const main = width * setup.Split / 100;
    const left = setup.Layout === "MainLeft";
    rows(left ? 0 : width - main, main, 1, 1);
    const bands = Math.min(Math.floor(n / 2), Math.max(3, gridColumns(width - main, height, n - 1)));
    const w = (width - main) / bands;
    for (let i = 0; i < bands; i++) {
      rows((left ? main : 0) + w * i, w, Math.ceil((n - slots.length) / (bands - i)), 1);
    }
  } else {
    const columns = { Rows: 1, Columns: n, Grid: gridColumns(width, height, n) };
    rows(0, width, n, n === 1 ? 1 : columns[setup.Layout]);
  }
  return { width, height, slots };
}

function svgElement(name, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function preview(setup) {
  // Keep the gallery responsive even for extremely large saved counts.
  if (setup.Capacity > 256) {
    const summary = document.createElement("span");
    summary.textContent = slotText(setup);
    return summary;
  }
  const pattern = setup.Pattern || adaptive(setup);
  const scale = Math.min(320 / pattern.width, 144 / pattern.height);
  const svg = svgElement("svg", {
    class: "drawing", viewBox: "0 0 320 144", role: "img",
    "aria-label": shape(setup) + " layout with " + slotText(setup) + ". The main window is gold."
  });
  pattern.slots.forEach((slot, i) => {
    const x = (320 - pattern.width * scale) / 2 + slot.X * scale;
    const y = (144 - pattern.height * scale) / 2 + slot.Y * scale;
    const w = slot.Width * scale, h = slot.Height * scale;
    const inset = Math.min(2.5, w / 5, h / 5);
    svg.append(svgElement("rect", {
      x: x + inset, y: y + inset, width: w - inset * 2, height: h - inset * 2,
      rx: 4, class: i ? "alt" : "main"
    }));
    if (w < 22 || h < 24) return;
    const label = svgElement("text", {
      x: x + w / 2, y: y + h / 2, "text-anchor": "middle",
      "dominant-baseline": "central", class: i ? "" : "main-label"
    });
    label.textContent = i ? i + 1 : w > 48 ? "Main" : "1";
    svg.append(label);
  });
  return svg;
}

function slotText(setup) {
  return setup.Capacity + (setup.Capacity === 1 ? " slot" : " slots");
}

function scaleText({ Launch }) {
  if (!Launch) return "Quick launch off";
  if (!Launch.Alt) return "Launch at " + Launch.Main + "%";
  return "Main " + Launch.Main + "% · Alts " + Launch.Alt + "%";
}

function download({ Title, Setup }) {
  const name = Title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const blob = new Blob([JSON.stringify(Setup, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Anvil-" + (name || "setup") + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function populate(root, entry) {
  root.querySelector(".author").textContent = "By " + entry.Author;
  root.querySelector(".description").textContent = entry.Description;
  root.querySelector(".scale").textContent = scaleText(entry.Setup);
  const save = root.querySelector(".save");
  save.setAttribute("aria-label", "Download " + entry.Title);
  save.onclick = () => download(entry);
}

function card(entry) {
  const node = $("#card").content.cloneNode(true);
  populate(node, entry);
  node.querySelector(".board").append(preview(entry.Setup));
  node.querySelector(".slot-count").textContent = slotText(entry.Setup);
  const title = node.querySelector(".title");
  title.textContent = entry.Title;
  title.onclick = () => {
    history.replaceState(null, "", "#setup=" + encodeURIComponent(entry.Title));
    openSetup();
  };
  return node;
}

function openSetup() {
  $("#missing").hidden = true;
  if (!location.hash.startsWith("#setup=")) {
    details.close();
    return;
  }
  let title;
  try { title = decodeURIComponent(location.hash.slice(7)); } catch { /* malformed link */ }
  const entry = catalog.find(item => item.Title === title);
  if (!entry) {
    details.close();
    $("#missing").hidden = false;
    return;
  }
  const setup = entry.Setup;
  const toggle = value => value ? "on" : "off";
  populate(details, entry);
  $("#name").textContent = entry.Title;
  $("#details .board").replaceChildren(preview(setup));
  const size = setup.Pattern ? setup.Pattern.width + " × " + setup.Pattern.height : "16:9 example";
  $("#layout").textContent = [slotText(setup), shape(setup), size].join(" · ");
  $("#play").textContent = [
    setup.Vertical ? "Right dock" : "Bottom dock",
    "Auto-hide " + toggle(setup.AutoHide),
    "Focus border " + toggle(setup.Border)
  ].join(" · ");
  $("#copy span").textContent = "Copy link";
  if (!details.open) details.showModal();
}

details.addEventListener("close", () => {
  if (location.hash.startsWith("#setup=")) history.replaceState(null, "", location.pathname + location.search);
});
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $("#copy span").textContent = "Link copied";
  } catch {
    window.prompt("Copy this setup link", location.href);
  }
};
$("#help").onclick = () => $("#guide").showModal();
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.onclick = event => {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) {
      if (event.target === dialog) dialog.close();
    }
  };
}

function render() {
  const text = query.value.trim().toLowerCase();
  const matches = catalog.filter(({ Title, Author, Description, Setup }) =>
    (!slots || Setup.Capacity === slots) &&
    (!display.value || shape(Setup) === display.value || !Setup.Pattern) &&
    [Title, Author, Description].some(value => value.toLowerCase().includes(text))
  );
  grid.replaceChildren(...matches.map(card));
  $("#total").textContent = matches.length + (matches.length === 1 ? " setup" : " setups");
  $("#reset").hidden = !text && !slots && !display.value;
  $("#empty").hidden = !catalog.length || matches.length > 0;
  for (const button of counts.querySelectorAll("button")) button.setAttribute("aria-pressed", Number(button.value) === slots);
  const select = counts.querySelector("select");
  if (select) select.value = String(slots);
}

function buildCounts() {
  const sizes = [...new Set(catalog.map(entry => entry.Setup.Capacity))].sort((a, b) => a - b);
  if (!sizes.includes(slots)) slots = 0;
  counts.replaceChildren();
  const compact = sizes.length > 7 || sizes.at(-1) >= 100;
  const list = compact ? document.createElement("select") : counts;
  if (compact) {
    list.setAttribute("aria-label", "Filter by number of slots");
    list.onchange = () => {
      slots = Number(list.value);
      render();
    };
    counts.append(list);
  }
  for (const i of [0, ...sizes]) {
    const item = document.createElement(compact ? "option" : "button");
    item.value = i;
    const label = i ? i + (i === 1 ? " slot" : " slots") : "All slots";
    item.textContent = compact ? label : i || "All";
    item.setAttribute("aria-label", label);
    list.append(item);
  }
}
counts.onclick = event => {
  if (event.target.tagName !== "BUTTON") return;
  slots = Number(event.target.value);
  render();
};
query.oninput = display.onchange = render;
$("#reset").onclick = $("#reset-all").onclick = () => {
  query.value = display.value = "";
  slots = 0;
  render();
  query.focus();
};

function validEntry({ Title, Author, Description, Setup: s }) {
  const p = s?.Pattern;
  return [Title, Author, Description].every(value => typeof value === "string" && value.trim()) &&
    s?.Format === "Anvil.Setup" && s.Version === 1 &&
    Number.isInteger(s.Capacity) && s.Capacity >= 1 && s.Capacity <= 0x7fffffff &&
    ["Columns", "Rows", "Grid", "MainLeft", "MainRight"].includes(s.Layout) &&
    Number.isInteger(s.Split) && s.Split >= 20 && s.Split <= 80 &&
    (!p || (Number.isInteger(p.width) && p.width > 0 && Number.isInteger(p.height) && p.height > 0 &&
      Array.isArray(p.slots) && p.slots.length === s.Capacity && p.slots.every(({ X, Y, Width, Height }) =>
        [X, Y, Width, Height].every(Number.isInteger) && X >= 0 && Y >= 0 && Width > 0 && Height > 0 &&
        X + Width <= p.width && Y + Height <= p.height)));
}

async function load() {
  $("#error").hidden = true;
  $("#total").textContent = "Loading setups…";
  try {
    const response = await fetch("./catalog.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Request failed");
    const data = await response.json();
    if (data.Format !== "Anvil.Community" || data.Version !== 1 || !Array.isArray(data.Setups) ||
        !data.Setups.length || data.Setups.length > 256 || !data.Setups.every(validEntry)) {
      throw new Error("Invalid catalog");
    }
    catalog = data.Setups;
    buildCounts();
    render();
    openSetup();
  } catch {
    $("#total").textContent = "Catalog unavailable";
    $("#error").hidden = false;
  }
}
window.addEventListener("hashchange", openSetup);
$("#retry").onclick = load;
load();
