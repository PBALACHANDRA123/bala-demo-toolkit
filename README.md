# Balu's demo toolkit

[Live app](https://bala-demo-toolkit.pbalachandra002.workers.dev/) · [Code](https://github.com/PBALACHANDRA123/bala-demo-toolkit)

![The front page: eight engines, each with a one-line statement of what it does](docs/screenshots/home.png)

![Smart Traffic Navigation running: a least-cost route over the sample graph](docs/screenshots/traffic.png)

[Compare routes](https://bala-demo-toolkit.pbalachandra002.workers.dev/#traffic) · [Check the phase-shift curve](docs/phase-shift.md) · [Inspect the tests](test/engines.test.mjs)

Choose an example, change the input and run it in the shared Worker. Each result links to its implementation and the corresponding Python reference.

## What is in it

| Demo | What it actually does | What it cannot do |
| --- | --- | --- |
| Smart Traffic Navigation | Dijkstra and A* over a directed graph you supply | No maps, no live traffic, synthetic graphs only |
| Message Review | KMP phrase matching over a three-phrase allowlist | Cannot assess safety, sends nothing, raises no alert |
| DAB Phase Shift | Ideal normalised power of a dual active bridge | Lossless model, no hardware, no switching losses |
| PC Doctor | Turns three usage percentages into a review report | It reads the numbers you give it, it does not sample your machine |
| GPUFlow Scheduler | FIFO vs shortest-job-first packing on a simulated pool | No GPUs are allocated, no cluster is touched |
| MCP Audit Logs | SHA-256 hash chain over allowlisted tool events | A trusted reference digest is needed to detect a changed sequence |
| Knowledge Graph Retrieval | Bounded breadth-first expansion with sources | A local edge list, not a graph database |
| AI SaaS Usage Planner | Per-tenant quotas and charges from your own rates | A projection, no billing system connected |

The traffic and GPU examples use supplied inputs. The separate [Chennai map](https://pbalachandra123.github.io/chennai/) uses OSRM for road geometry.

## The original repositories

`originals/` holds the tracked files of the seven repositories these demos came from, unchanged:
Python engines, their tests, benchmarks, evidence, design docs, Dockerfiles and CI. The toolkit runs
JavaScript ports; the originals are kept so that nothing is lost if those repositories are ever
removed. See `originals/README.md` for what lives only there.

## Consolidation without changing answers

`parity/` holds the `expected.json` from each original repository, unchanged. The test suite runs the
JavaScript ports on the same inputs and asserts byte-identical output, so the merge did not quietly
change anyone's results. Two things surfaced while doing it:

- The DAB model peaks at a 90 degree phase shift (power 1.0), not 45 degrees as a casual reading
  suggests; the test now states the peak and the 0.75 value at 45 degrees.
- Several tests were written with `assert.rejects(() => ...)` over a synchronous throw, which does not
  catch. They now use async callbacks, so a regression really does fail the build.

## Structure

```
demos/         one module per engine, each exporting evaluate(payload)
demos/catalog.mjs   the catalogue the page and the API both read
hosting/       the Worker, the shell page and the client
parity/        the original repos' expected outputs
test/          engine parity tests and HTTP tests against the bundled Worker
```

## Local

```sh
npm install
npm test
npm run build
```

## Notes

- Public on purpose: these are demos, so there is no sign-in. Requests are rate limited per IP.
- The four products (DocuExtract, FraudScape, LocalMind, Relay) and the two newer builds
  (text-to-SQL analyst, ChurnGuard) are deliberately not in here; they have their own repositories and
  their own deployments.
- Seven sets of earlier project files are available under [originals](originals). PC Doctor has its own [repository](https://github.com/PBALACHANDRA123/PCDoctor-AI-Diagnostics).
