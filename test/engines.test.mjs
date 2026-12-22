import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {DEMOS, byId} from "../demos/catalog.mjs";

const expected = async name => JSON.parse(await readFile(new URL(`../parity/${name}.json`, import.meta.url), "utf8"));

test("the catalogue is coherent", () => {
  assert.equal(DEMOS.length, 8);
  const ids = new Set(DEMOS.map(demo => demo.id));
  assert.equal(ids.size, 8);
  for (const demo of DEMOS) {
    assert.ok(demo.title && demo.blurb && demo.caveat && demo.repo, demo.id);
    assert.ok(demo.sample && typeof demo.sample === "object", demo.id);
  }
});

test("every sample runs without throwing", async () => {
  for (const demo of DEMOS) {
    const result = await demo.run(structuredClone(demo.sample));
    assert.ok(result && typeof result === "object", demo.id);
  }
});

test("traffic matches the original repo's expected output", async () => {
  const result = await byId.get("traffic").run({start: "Station", goal: "Campus", roads: [["Station", "Market", 45], ["Market", "Campus", 35], ["Station", "Campus", 120]]});
  assert.deepEqual(result, await expected("traffic"));
});

test("gpuflow matches the original repo's expected output", async () => {
  const result = await byId.get("gpuflow").run({gpus: [8, 16], jobs: [{id: "training", memory: 16, duration: 8}, {id: "evaluation", memory: 8, duration: 3}, {id: "export", memory: 8, duration: 2}]});
  assert.deepEqual(result, await expected("gpuflow"));
});

test("knowledge matches the original repo's expected output", async () => {
  const result = await byId.get("knowledge").run({entity: "Battery", depth: 2, edges: [["Battery", "powers", "Inverter", "manual-1"], ["Inverter", "drives", "Motor", "manual-2"], ["Motor", "drives", "Wheel", "manual-3"]]});
  assert.deepEqual(result, await expected("knowledge"));
});

test("usage matches the original repo's expected output", async () => {
  const result = await byId.get("usage").run({tenants: {sandbox: 100}, requests: [{id: "preview-1", tenant: "sandbox", input_tokens: 20, output_tokens: 30}, {id: "preview-2", tenant: "sandbox", input_tokens: 60, output_tokens: 10}], input_rate: 2, output_rate: 5});
  assert.deepEqual(result, await expected("usage"));
});

test("audit matches the original repo's expected hash chain", async () => {
  const result = await byId.get("audit").run({events: [{request_id: "r1", tool: "catalog.search", outcome: "ok"}], head: "0".repeat(64)});
  assert.deepEqual(result, await expected("audit"));
});

test("messages flags the phrases it knows and says what it cannot do", async () => {
  const hit = await byId.get("messages").run({text: "I need help with this order."});
  assert.equal(hit.human_review_suggested, true);
  assert.deepEqual(hit.matched_phrases, ["need help"]);
  assert.match(hit.note, /cannot assess/);
  const miss = await byId.get("messages").run({text: "The invoice is attached."});
  assert.equal(miss.human_review_suggested, false);
});

test("dab finds the peak at 90 degrees and refuses out-of-range phases", async () => {
  const result = await byId.get("dab").run({degrees: [0, 45, 90]});
  // 4x(1-x) with x = phase/pi peaks at x = 0.5, which is a 90 degree phase shift, at power 1.
  assert.equal(result.peak.degrees, 90);
  assert.equal(result.peak.power, 1);
  assert.equal(result.points[1].power, 0.75);
  await assert.rejects(async () => byId.get("dab").run({degrees: [120]}), /outside modeled range/);
});

test("pcdoctor flags a metric at or above ninety percent", async () => {
  const result = await byId.get("pcdoctor").run({cpu: 55, memory: 95, disk: 3});
  assert.equal(result.cpu.review, false);
  assert.equal(result.memory.review, true);
  assert.match(result.memory.note, /process monitor|memory use/);
  await assert.rejects(async () => byId.get("pcdoctor").run({cpu: 101, memory: 1, disk: 1}), /percentage/);
});

test("engines refuse bad input instead of guessing", async () => {
  await assert.rejects(async () => byId.get("traffic").run({start: "A", goal: "B", roads: [["A", "B", -5]]}), /Travel time/);
  await assert.rejects(async () => byId.get("gpuflow").run({gpus: [1], jobs: [{id: "a", memory: 8, duration: 1}]}), /enough memory/);
  await assert.rejects(async () => byId.get("usage").run({tenants: {a: 1}, requests: [{id: "x", tenant: "b", input_tokens: 1, output_tokens: 1}], input_rate: 1, output_rate: 1}), /Unknown tenant/);
  await assert.rejects(async () => byId.get("knowledge").run({entity: "A", depth: 9, edges: []}), /between zero and five/);
  await assert.rejects(async () => byId.get("audit").run({events: [{request_id: "r1", tool: "t", outcome: "maybe"}]}), /Unknown outcome/);
});

test("the ideal DAB curve increases from 0 to 1 over all 91 whole-degree inputs", () => {
  const degrees = Array.from({length: 91}, (_, i) => i);
  const {points, peak} = byId.get("dab").run({degrees});
  assert.equal(points.length, degrees.length);
  for (const [i, point] of points.entries()) {
    const expected = 1 - ((90 - i) / 90) ** 2;
    assert.equal(point.degrees, i);
    assert.ok(Math.abs(point.power - expected) <= 0.00000051, 'rounding at ' + i);
    if (i > 0) assert.ok(point.power > points[i - 1].power);
  }
  assert.deepEqual(peak, {degrees: 90, power: 1});
});

test("DAB rejects invalid lists and finds the highest supplied phase in unsorted input", () => {
  const run = byId.get("dab").run;
  for (const degrees of [[], [-1], [91], ["45"], [NaN], [Infinity], Array(92).fill(0)]) {
    assert.throws(() => run({degrees}));
  }
  assert.equal(run({degrees: [45, 15, 60, 0]}).peak.degrees, 60);
});
