import { NETWORK, shortestPath, assessThreat, evaluateVotes, cleanIncident, parseIncidents } from "./modules.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const tabs = $$(".tool-tab");
const panels = $$(".panel");
function activateTab(name, moveFocus = false) {
  const tab = $("#tab-" + name);
  if (!tab) return;
  for (const item of tabs) {
    const active = item === tab;
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  }
  for (const panel of panels) panel.hidden = panel.id !== "panel-" + name;
  if (moveFocus) tab.focus();
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  tab.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    activateTab(tabs[next].dataset.tab, true);
  });
}
$$(".world-card[data-tool]").forEach(card => card.addEventListener("click", () => activateTab(card.dataset.tool)));

const safeMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (safeMotion && finePointer) {
  $$(".world-card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 7;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -7;
      card.style.transform = `rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    card.addEventListener("blur", () => { card.style.transform = ""; });
  });
}

let referenceDigest = null;
async function sha256(text) {
  if (!globalThis.crypto?.subtle) throw new Error("Digest unavailable on this origin. Use localhost or HTTPS.");
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}
$("#hash-generate").addEventListener("click", async () => {
  const output = $("#hash-result");
  try {
    referenceDigest = await sha256($("#release-text").value);
    output.textContent = "Saved reference digest (SHA-256): " + referenceDigest;
  } catch (error) { output.textContent = error.message; }
});
$("#hash-verify").addEventListener("click", async () => {
  const output = $("#hash-result");
  if (!referenceDigest) { output.textContent = "Generate a reference digest first."; return; }
  try {
    const current = await sha256($("#release-text").value);
    output.textContent = current === referenceDigest
      ? "MATCH — the current text has the same SHA-256 digest as your saved reference."
      : "MISMATCH — the text has changed since the reference digest was saved. Current: " + current;
  } catch (error) { output.textContent = error.message; }
});

$("#threat-check").addEventListener("click", () => {
  const response = $('input[name="threat"]:checked')?.value;
  const result = assessThreat(response);
  $("#threat-result").textContent = (result.correct ? "SAFE RESPONSE — " : "REVIEW — ") + result.message;
});
$("#graph-find").addEventListener("click", () => {
  const path = shortestPath(NETWORK, $("#graph-from").value, $("#graph-to").value);
  $("#graph-result").textContent = path ? `Shortest path: ${path.join(" → ")} (${path.length - 1} connection${path.length === 2 ? "" : "s"})` : "There is no route between the selected nodes.";
});

const STORAGE_KEY = "brotherhood-handoffs-v1";
let incidents = [];
try { incidents = parseIncidents(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { /* Private browsing may block storage. */ }
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents)); }
  catch { $("#incident-list").dataset.storageError = "Local storage unavailable."; }
}
function renderIncidents() {
  const list = $("#incident-list");
  list.replaceChildren();
  if (!incidents.length) { const p = document.createElement("p"); p.className = "incident-empty"; p.textContent = "No handoffs yet. Add an example above."; list.append(p); return; }
  for (const item of incidents) {
    const article = document.createElement("article");
    article.className = "incident-item";
    const title = document.createElement("strong"); title.textContent = item.summary;
    const owner = document.createElement("p"); owner.textContent = "Owner: " + item.owner;
    const next = document.createElement("p"); next.textContent = "Next: " + item.next;
    const date = document.createElement("p"); date.textContent = item.created ? "Created: " + item.created : "";
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Remove handoff";
    remove.setAttribute("aria-label", "Remove " + item.summary);
    remove.addEventListener("click", () => { incidents = incidents.filter(i => i.id !== item.id); persist(); renderIncidents(); });
    article.append(title, owner, next, date, remove);
    list.append(article);
  }
}
$("#incident-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  try {
    const entry = cleanIncident(data);
    incidents.unshift({ ...entry, id: crypto.randomUUID?.() ?? String(Date.now()), created: new Date().toISOString() });
    incidents = incidents.slice(0, 100);
    persist();
    renderIncidents();
    form.reset();
    form.querySelector("input").focus();
  } catch (error) { $("#incident-list").textContent = error.message; }
});
$("#incident-export").addEventListener("click", () => {
  const payload = new Blob([JSON.stringify(incidents, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(payload);
  const a = document.createElement("a");
  a.href = url; a.download = "brotherhood-handoffs.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("#incident-clear").addEventListener("click", () => {
  if (!incidents.length) return;
  if (window.confirm("Delete all locally stored handoffs?")) { incidents = []; persist(); renderIncidents(); }
});
renderIncidents();

$("#vote-evaluate").addEventListener("click", () => {
  const votes = ["a","b","c"].map(id => $("#vote-" + id).value);
  const result = evaluateVotes(votes, Number($("#vote-threshold").value));
  $("#vote-result").textContent = `${result.approved ? "APPROVED" : "NOT APPROVED"} — ${result.approvals} approve, ${result.rejects} reject, ${result.abstentions} abstain. Required: ${result.threshold} approvals out of ${result.total} votes.`;
});
