import test from "node:test";
import assert from "node:assert/strict";
import {build} from "esbuild";
import {mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

const ORIGIN = "https://toolkit.example";

async function loadWorker() {
  const dir = mkdtempSync(join(tmpdir(), "toolkit-"));
  const outfile = join(dir, "worker.mjs");
  await build({entryPoints: ["hosting/worker.mjs"], bundle: true, format: "esm", platform: "neutral", outfile,
    loader: {".html": "text", ".css": "text", ".client": "text"}, logLevel: "silent"});
  const {default: worker} = await import(`file://${outfile}?t=${Date.now()}`);
  return {worker, cleanup: () => rmSync(dir, {recursive: true, force: true})};
}

test("health, shell and the demo catalogue are served", async () => {
  const {worker, cleanup} = await loadWorker();
  try {
    const health = await (await worker.fetch(new Request(`${ORIGIN}/health`), {})).json();
    assert.equal(health.demos, 8);
    const page = await worker.fetch(new Request(`${ORIGIN}/`), {});
    assert.equal(page.status, 200);
    assert.match(await page.text(), /demo toolkit/i);
    assert.equal((await worker.fetch(new Request(`${ORIGIN}/app.js`), {})).status, 200);
    assert.equal((await worker.fetch(new Request(`${ORIGIN}/style.css`), {})).status, 200);
    const {demos} = await (await worker.fetch(new Request(`${ORIGIN}/api/demos`), {})).json();
    assert.equal(demos.length, 8);
    assert.ok(demos.every(demo => demo.sample && demo.caveat));
    assert.equal(demos[0].run, undefined, "the catalogue must not ship functions to the client");
  } finally { cleanup(); }
});

test("each demo runs over HTTP and unknown demos 404", async () => {
  const {worker, cleanup} = await loadWorker();
  try {
    const post = (path, body) => worker.fetch(new Request(`${ORIGIN}${path}`, {
      method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify(body)
    }), {});
    const traffic = await (await post("/api/traffic/run", {start: "Station", goal: "Campus", roads: [["Station", "Market", 45], ["Market", "Campus", 35], ["Station", "Campus", 120]]})).json();
    assert.equal(traffic.seconds, 80);
    const audit = await (await post("/api/audit/run", {events: [{request_id: "r1", tool: "catalog.search", outcome: "ok"}]})).json();
    assert.equal(audit.head.length, 64);
    assert.equal((await post("/api/nope/run", {})).status, 404);
    assert.equal((await worker.fetch(new Request(`${ORIGIN}/api/unknown`), {})).status, 404);
  } finally { cleanup(); }
});

test("bad input comes back as a 400 with a reason, not a crash", async () => {
  const {worker, cleanup} = await loadWorker();
  try {
    const response = await worker.fetch(new Request(`${ORIGIN}/api/traffic/run`, {
      method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({start: "A", goal: "B", roads: [["A", "B", -1]]})
    }), {});
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /Travel time/);
    const wrongType = await worker.fetch(new Request(`${ORIGIN}/api/traffic/run`, {
      method: "POST", headers: {"content-type": "text/plain"}, body: "{}"
    }), {});
    assert.equal(wrongType.status, 415);
  } finally { cleanup(); }
});
