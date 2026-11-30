/** Pure functions shared by the application and its tests. */
export const NETWORK = Object.freeze({
  Dev: ["Review", "CI"],
  Review: ["Dev", "Release"],
  CI: ["Dev", "Deploy"],
  Release: ["Review", "Deploy"],
  Deploy: ["CI", "Release"]
});
export function shortestPath(graph, start, end) {
  if (!Object.hasOwn(graph, start) || !Object.hasOwn(graph, end)) return null;
  if (start === end) return [start];
  const queue = [[start]];
  const visited = new Set([start]);
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i];
    const last = path[path.length - 1];
    for (const node of graph[last] ?? []) {
      if (!Object.hasOwn(graph, node) || visited.has(node)) continue;
      const next = [...path, node];
      if (node === end) return next;
      visited.add(node);
      queue.push(next);
    }
  }
  return null;
}
export function assessThreat(response) {
  if (response === "verify") return { correct: true, message: "Correct. Use a known, official URL or app to verify alerts. Report suspicious messages to your security team." };
  if (response === "click") return { correct: false, message: "Opening an unexpected link can expose credentials or devices. Visit the official service independently instead." };
  if (response === "forward") return { correct: false, message: "Forwarding the suspicious link can spread the risk. Report it using your approved security channel instead." };
  return { correct: false, message: "Choose an answer before checking." };
}
export function evaluateVotes(votes, threshold = 2) {
  if (!Array.isArray(votes) || votes.some(v => !["yes", "no", "abstain"].includes(v))) throw new TypeError("Invalid votes");
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > votes.length) throw new RangeError("Invalid threshold");
  const approvals = votes.filter(v => v === "yes").length;
  const rejects = votes.filter(v => v === "no").length;
  const abstentions = votes.filter(v => v === "abstain").length;
  return { approved: approvals >= threshold, approvals, rejects, abstentions, threshold, total: votes.length };
}
export function cleanIncident(data) {
  if (!data || typeof data !== "object") throw new TypeError("Incident required");
  const clean = {};
  for (const [key, limit] of [["summary", 120], ["owner", 60], ["next", 200]]) {
    if (typeof data[key] !== "string") throw new TypeError(key + " must be text");
    const value = data[key].trim();
    if (!value || value.length > limit) throw new RangeError(key + " is empty or too long");
    clean[key] = value;
  }
  return clean;
}
export function parseIncidents(value) {
  try {
    const list = JSON.parse(value);
    if (!Array.isArray(list)) return [];
    return list.slice(0, 100).map(item => ({
      ...cleanIncident(item),
      id: typeof item.id === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(item.id) ? item.id : String(Math.random()),
      created: typeof item.created === "string" && /^\d{4}-\d\d-\d\dT/.test(item.created) ? item.created : ""
    }));
  } catch {
    return [];
  }
}
