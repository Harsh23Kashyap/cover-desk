import { cost, prefixView, reviewExport, fields } from "./engine.mjs";
const $ = (id) => document.getElementById(id),
  names = {
    exact: "Exact length",
    estimate: "Estimate length",
    fixed: "Fixed order",
  },
  labels = {
    aligned: "Aligned keys",
    "disjoint-first": "Early rejection",
    "disjoint-last": "Late rejection",
    "duplicate-small": "Duplicates in T",
    "duplicate-large": "Duplicates in U",
    "sparse-range": "Sparse keys",
  };
const fmt = (n) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
let index,
  bundle,
  pattern = "disjoint-first",
  size = 32,
  seed = 0,
  policy = "estimate",
  prefix = 0,
  timer = null,
  request = 0,
  undo = null,
  cache = new Map();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
reducedMotion.addEventListener("change", (event) => {
  if (event.matches) stop();
});
const storage = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  },
};
function button(label, fn, pressed = false) {
  const b = document.createElement("button");
  b.textContent = label;
  b.setAttribute("aria-pressed", pressed);
  b.onclick = fn;
  return b;
}
function bars(target, records, key, max) {
  $(target).replaceChildren();
  for (const r of records) {
    const div = document.createElement("div");
    div.className = "metric";
    const label = document.createElement("label");
    label.textContent = names[r.policy] + "  " + fmt(r[key]);
    const bar = document.createElement("div");
    bar.className = "bar " + (r.policy === "estimate" ? "candidate" : "");
    const span = document.createElement("span");
    span.style.width = `${max ? (100 * r[key]) / max : 0}%`;
    bar.append(span);
    div.append(label, bar);
    $(target).append(div);
  }
}
function overview() {
  const rows = Object.keys(names).map((policy) => ({
    policy,
    ...index.summary[policy],
  }));
  bars(
    "overview-chart",
    rows,
    "index_rows",
    Math.max(...rows.map((r) => r.index_rows)),
  );
  const p = document.createElement("p");
  p.className = "legend";
  p.textContent = "Indexed input rows across all 96 cases";
  $("overview-chart").prepend(p);
}
function controls() {
  for (const p of Object.keys(labels))
    $("patterns").append(
      button(
        labels[p],
        () => {
          pattern = p;
          load();
        },
        p === pattern,
      ),
    );
  for (const n of [16, 32, 64, 128])
    $("sizes").append(
      button(
        String(n),
        () => {
          size = n;
          load();
        },
        n === size,
      ),
    );
  for (const p of Object.keys(names))
    $("policies").append(
      button(
        names[p],
        () => {
          stop();
          policy = p;
          render();
        },
        p === policy,
      ),
    );
}
function pressed(id, value) {
  [...$(id).children].forEach((b, i) => {
    const list =
      id === "patterns"
        ? Object.keys(labels)
        : id === "sizes"
          ? [16, 32, 64, 128]
          : Object.keys(names);
    b.setAttribute("aria-pressed", list[i] === value);
  });
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Play 8 prefixes";
}
async function load(retrying = false) {
  const retry = $("retry");
  if (retry.getAttribute("aria-disabled") === "true") return;
  if (retrying) retry.setAttribute("aria-disabled", "true");
  stop();
  prefix = 0;
  const id = ++request;
  bundle = null;
  $("case-view").hidden = true;
  if (!retrying) retry.hidden = true;
  $("load-status").textContent = "Loading saved input…";
  $("export").disabled = true;
  pressed("patterns", pattern);
  pressed("sizes", size);
  updateCost();
  try {
    const meta = index.cases.find(
      (c) => c.pattern === pattern && c.size === size && c.seed === seed,
    );
    let data = cache.get(meta.id);
    if (!data) {
      const r = await fetch(`data/${meta.id}.json`);
      if (!r.ok) throw Error("HTTP " + r.status);
      const bytes = await r.arrayBuffer();
      const hash = [
        ...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      ]
        .map((n) => n.toString(16).padStart(2, "0"))
        .join("");
      if (hash !== meta.sha256)
        throw Error("Saved input integrity check failed");
      data = JSON.parse(new TextDecoder().decode(bytes));
      cache.set(meta.id, data);
    }
    if (id !== request) return;
    bundle = data;
    $("load-status").textContent = "Saved input verified";
    $("case-view").hidden = false;
    $("export").disabled = false;
    render();
    if (document.activeElement === retry) $("seed").focus({ preventScroll: true });
    retry.hidden = true;
  } catch (e) {
    if (id !== request) return;
    $("load-status").textContent =
      "Could not load this saved case. Check the connection and retry. " +
      e.message;
    retry.hidden = false;
  } finally {
    if (retrying) retry.removeAttribute("aria-disabled");
  }
}
function render() {
  if (!bundle) return;
  pressed("policies", policy);
  $("case-title").textContent = labels[pattern] + ", size " + size;
  $("case-output").textContent =
    fmt(bundle.records[0].output.length) + " output rows";
  $("prefix").value = prefix;
  $("prefix").setAttribute("aria-valuetext", `Prefix x = ${prefix}, ${prefix + 1} of 8`);
  $("prefix-value").value = prefix;
  const view = prefixView(bundle.case, prefix, policy),
    host = $("drawing");
  host.replaceChildren();
  ["S", "T", "U"].forEach((name, i) => {
    const lane = document.createElement("div");
    lane.className = "lane prefix-pulse";
    const h = document.createElement("div");
    h.className = "lane-heading";
    h.textContent =
      `${name} · ${view.rows[i].length} rows · ${view.keys[i].length} distinct z keys` +
      (i === view.selected ? " · chosen cover" : "");
    const cells = document.createElement("div");
    cells.className = "cells";
    for (const z of view.keys[i].slice(0, 12)) {
      const cell = document.createElement("span");
      cell.textContent = z;
      cell.className = view.common.includes(z) ? "shared" : "";
      cells.append(cell);
    }
    if (view.keys[i].length > 12) {
      const more = document.createElement("span");
      more.textContent = "+" + (view.keys[i].length - 12) + " more";
      cells.append(more);
    }
    lane.append(h, cells);
    host.append(lane);
  });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 360 65");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    '<path class="track" d="M40 3C40 35 180 10 180 45M180 3V45M320 3C320 35 180 10 180 45" stroke-width="2"/><circle cx="180" cy="45" r="7" class="cover"/>';
  host.append(svg);
  const result = document.createElement("p");
  result.className = "intersection";
  result.textContent = view.common.length + " shared z keys at x = " + prefix;
  host.append(result);
  $("drawing-caption").textContent =
    `${names[policy]} chooses ${["S", "T", "U"][view.selected]} using ${policy === "exact" ? "distinct key counts" : policy === "estimate" ? "unexpanded row counts" : "relation order"}. Drawing shows key membership, not duplicate payload combinations.`;
  $("case-table").replaceChildren();
  for (const r of bundle.records) {
    const tr = document.createElement("tr");
    for (const value of [
      names[r.policy],
      r.index_rows,
      r.probes,
      r.iterated,
      r.output.length,
    ]) {
      const td = document.createElement("td");
      td.textContent = typeof value === "number" ? fmt(value) : value;
      tr.append(td);
    }
    $("case-table").append(tr);
  }
  const out = bundle.records.find((r) => r.policy === policy).output;
  $("output-count").textContent = out.length
    ? `${fmt(out.length)} saved rows; first ${Math.min(20, out.length)} shown.`
    : "The saved bag output is empty for this case.";
  $("output-table").replaceChildren();
  for (const row of out.slice(0, 20)) {
    const tr = document.createElement("tr");
    for (const value of row) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.append(td);
    }
    $("output-table").append(tr);
  }
  updateCost();
}
function weights() {
  return Object.fromEntries(
    fields.map((k) => {
      const raw = $(k + "-weight").value;
      return [k, raw.trim() === "" ? NaN : Number(raw)];
    }),
  );
}
function scopeRecords() {
  return $("scope").value === "case"
    ? bundle?.records || []
    : index.cases.flatMap((c) => c.metrics);
}
function updateCost() {
  if (!index) return;
  try {
    if ($("scope").value === "case" && !bundle)
      throw Error("Load a case to compare its work.");
    const result = cost(scopeRecords(), weights());
    $("cost-error").textContent = "";
    $("cost-delta").textContent =
      (result.delta > 0 ? "+" : "") + fmt(result.delta) + " weighted units";
    $("cost-explanation").textContent =
      result.delta === 0
        ? "The two policies tie under these weights."
        : result.delta < 0
          ? "Estimate costs less under these assumptions. This is not measured time."
          : "Estimate costs more under these assumptions. This is not measured time.";
    bars(
      "cost-chart",
      Object.keys(names).map((policy) => ({
        policy,
        score: result.scores[policy],
      })),
      "score",
      Math.max(...Object.values(result.scores)),
    );
    $("export").disabled = !bundle;
  } catch (e) {
    $("cost-error").textContent = e.message;
    $("cost-delta").textContent = "No valid comparison";
    $("cost-explanation").textContent = "";
    $("cost-chart").replaceChildren();
    $("export").disabled = true;
  }
}
function open() {
  $("workspace").hidden = false;
  $("open-desk").setAttribute("aria-expanded", "true");
  if (location.hash !== "#workspace") {
    history.replaceState(history.state, "", "#workspace");
  }
  $("workspace").scrollIntoView();
  $("workspace").focus();
}
$("open-desk").onclick = open;
function followWorkspaceLink() {
  if (location.hash === "#workspace" && $("workspace").hidden) open();
}
window.addEventListener("hashchange", followWorkspaceLink);
followWorkspaceLink();
$("close-desk").onclick = () => {
  stop();
  $("workspace").hidden = true;
  $("open-desk").setAttribute("aria-expanded", "false");
  if (location.hash === "#workspace") {
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  const returnTarget = $("open-desk").disabled ? document.querySelector(".skip") : $("open-desk");
  returnTarget.focus();
};
$("seed").onchange = () => {
  seed = Number($("seed").value);
  load();
};
$("retry").onclick = () => load(true);
$("prefix").oninput = () => {
  stop();
  prefix = Number($("prefix").value);
  render();
};
$("next").onclick = () => {
  stop();
  prefix = (prefix + 1) % 8;
  render();
};
$("reset").onclick = () => {
  stop();
  prefix = 0;
  render();
};
$("play").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  if (reducedMotion.matches) {
    $("load-status").textContent =
      "Reduced motion: use Next prefix for static steps.";
    return;
  }
  prefix = 0;
  render();
  $("play").textContent = "Pause";
  timer = setInterval(() => {
    if (prefix >= 7) {
      stop();
      return;
    }
    prefix++;
    render();
  }, 700);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((entries) => {
  if (entries.some((e) => !e.isIntersecting)) stop();
}).observe($("drawing"));
for (const k of fields) $(k + "-weight").oninput = updateCost;
$("scope").onchange = updateCost;
$("note").value = storage.get("cover-desk-note") || "";
function noteStatus(t) {
  $("note-status").textContent = t;
}
function saveNote() {
  noteStatus(
    storage.set("cover-desk-note", $("note").value)
      ? "Note saved in this browser."
      : "Browser storage is unavailable. Export your review to keep the note.",
  );
}
$("save-note").onclick = saveNote;
$("clear-note").onclick = () => {
  undo = $("note").value;
  $("undo-note").disabled = false;
  $("note").value = "";
  saveNote();
};
$("undo-note").onclick = () => {
  if (undo === null) return;
  $("note").value = undo;
  undo = null;
  $("undo-note").disabled = true;
  saveNote();
};
const dialog = $("ui-editor-modal");
$("edit-note").onclick = () => {
  stop();
  $("editor-note").value = $("note").value;
  dialog.showModal();
};
$("apply-note").onclick = () => {
  undo = $("note").value;
  $("undo-note").disabled = false;
  $("note").value = $("editor-note").value;
  saveNote();
};
$("export").onclick = () => {
  try {
    const payload = reviewExport(
      bundle,
      weights(),
      $("scope").value,
      scopeRecords(),
      $("note").value,
      policy,
      prefix,
    );
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2) + "\n"], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover-review-" + bundle.case.id + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    noteStatus("Review JSON exported.");
  } catch (e) {
    noteStatus(e.message);
  }
};
$("text-size").onclick = () => {
  const bigger =
    document.documentElement.style.getPropertyValue("--font-scale") !== "1.2";
  document.documentElement.style.setProperty(
    "--font-scale",
    bigger ? "1.2" : "1",
  );
  $("text-size").textContent = bigger ? "Reset text" : "Larger text";
  $("text-size").setAttribute(
    "aria-label",
    bigger ? "Reset text" : "Larger text",
  );
};
$("theme").onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme").setAttribute("aria-pressed", dark);
  $("theme").textContent = dark ? "Light view" : "Dark view";
};
try {
  const r = await fetch("data/index.json");
  if (!r.ok) throw Error("HTTP " + r.status);
  index = await r.json();
  controls();
  overview();
  await load();
} catch (e) {
  $("load-status").textContent =
    "The study index could not load. Reload the page to retry. " + e.message;
  $("open-desk").disabled = false;
}

document.querySelector(".skip").onclick = (event) => {
  event.preventDefault();
  open();
};
