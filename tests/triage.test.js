import { test } from "node:test";
import assert from "node:assert";
import { structureHandoff, handoffText } from "../triage.js";

test("red flag chest pain is urgent", () => {
  const h = structureHandoff("I have chest pain for 2 hours, 8 out of 10");
  assert.equal(h.redFlags.includes("chest pain"), true);
  assert.match(h.urgency, /URGENT/);
  assert.equal(h.duration, "2 hours");
  assert.equal(h.severity, "8/10");
});
test("routine symptom", () => {
  const h = structureHandoff("I have a sore throat and cough");
  assert.match(h.urgency, /Routine/);
  assert.ok(h.symptoms.includes("cough"));
});
test("empty is unstructured, no invented symptoms", () => {
  const h = structureHandoff("hello");
  assert.equal(h.symptoms.length, 0);
  assert.match(handoffText(h), /not a diagnosis/);
});
test("body area detected", () => {
  assert.ok(structureHandoff("my knee hurts").bodyAreas.includes("knee"));
});
