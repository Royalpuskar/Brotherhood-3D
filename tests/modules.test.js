import test from "node:test";
import assert from "node:assert/strict";
import { NETWORK, shortestPath, assessThreat, evaluateVotes, cleanIncident, parseIncidents } from "../modules.js";

test("shortest path explores connected network", () => {
  assert.deepEqual(shortestPath(NETWORK, "Dev", "Deploy"), ["Dev", "CI", "Deploy"]);
  assert.deepEqual(shortestPath(NETWORK, "Review", "Review"), ["Review"]);
});
test("shortest path safely handles unknown and disconnected nodes", () => {
  assert.equal(shortestPath(NETWORK, "Missing", "Deploy"), null);
  assert.equal(shortestPath({ A: [], B: [] }, "A", "B"), null);
});
test("threat exercise recommends independent verification", () => {
  assert.equal(assessThreat("verify").correct, true);
  assert.equal(assessThreat("click").correct, false);
  assert.equal(assessThreat("forward").correct, false);
  assert.equal(assessThreat(undefined).correct, false);
});
test("approvals are compared with a visible threshold", () => {
  assert.deepEqual(evaluateVotes(["yes", "yes", "abstain"], 2), {
    approved: true, approvals: 2, rejects: 0, abstentions: 1, threshold: 2, total: 3
  });
  assert.equal(evaluateVotes(["yes", "yes", "abstain"], 3).approved, false);
  assert.equal(evaluateVotes(["yes", "no", "no"], 2).approved, false);
});
test("invalid votes and thresholds are rejected", () => {
  assert.throws(() => evaluateVotes(["maybe"], 1), TypeError);
  assert.throws(() => evaluateVotes(["yes"], 2), RangeError);
});
test("incident validation trims and enforces limits", () => {
  assert.deepEqual(cleanIncident({ summary: " A ", owner: " Ops ", next: " Investigate " }), {
    summary: "A", owner: "Ops", next: "Investigate"
  });
  assert.throws(() => cleanIncident({ summary: "", owner: "Ops", next: "Now" }), RangeError);
  assert.throws(() => cleanIncident({ summary: "X".repeat(121), owner: "Ops", next: "Now" }), RangeError);
});
test("stored incidents cannot import arbitrary fields", () => {
  const entries = parseIncidents(JSON.stringify([{ summary: "X", owner: "Ops", next: "Now", html: "<script>alert(1)</script>" }]));
  assert.equal(entries.length, 1);
  assert.equal(Object.hasOwn(entries[0], "html"), false);
  assert.deepEqual(parseIncidents("invalid"), []);
  assert.deepEqual(parseIncidents("{}"), []);
});
