# Smart Traffic Navigation

Find the least-cost route through a directed street network.

Dijkstra uses a priority queue over travel times in seconds. Update an edge cost to represent congestion and compare the resulting route. The separate [Chennai map](https://pbalachandra123.github.io/chennai/) displays real road geometry and lets you request routes between two points via OSRM. [Data and limitations](chennai/README.md).

## Run locally

Use Python 3.11 or later. The core demo uses only the Python standard library.

```sh
python app.py
```

Open http://127.0.0.1:8000 to edit the checked-in sample and run the analysis.

```sh
python -m unittest -v
python benchmark.py
docker build -t portfolio-app .
docker run --rm -p 127.0.0.1:8000:8000 -v portfolio-data:/data portfolio-app
```

## Architecture

```mermaid
flowchart LR
  Browser[Browser] --> API[HTTP JSON API]
  API --> Engine[Analysis engine]
  API --> Store[SQLite run history]
  Tests[Tests and benchmark] --> Engine
```

`POST /api/run` accepts up to 64 KiB of JSON. The example input and expected output are in `public/sample.json` and `expected.json`. SQLite retains the last 100 successful results. The demo uses one shared on-disk store, so use synthetic data. It binds to loopback by default and needs a managed ingress with authentication and request limits for private data or an exposed deployment.

Benchmarks use 100 warm-up calls and 1,000 timed calls against the sample. They exclude HTTP and SQLite overhead. The workflow builds and smoke-tests the image when GitHub Actions executes the workflow.

## Browser demo

[Run the sample engine](https://pbalachandra123.github.io/demos.html?project=Smart-Traffic-Navigation). The browser runs the Python engine via WebAssembly. Run locally or use the container for the HTTP API and persistent run history. Successful main-branch CI runs export the smoke-tested image as a GitHub Actions artifact for seven days.

## Optional A* search

Set "algorithm" to "astar" and include "coordinates" in the JSON request, for example {"Station":[0,0],"Market":[1,0],"Campus":[2,0]}. Use integer planar coordinates for every node. The minimum edge time per unit distance bounds the straight-line estimate. Zero-time edges can reduce it to zero. Run `python compare.py` to check 100 synthetic grid routes against Manhattan distance. [Measured totals](evidence/comparison.json) include setup. Dijkstra remains the default. The separate OSRM map uses its own routing algorithm.

## Local API controls and load checks

When RUN_TOKEN is set, POST /api/run requires the matching bearer token. Use an API client in this mode. The sample UI sends no credentials. STORE_RESULTS=0 skips SQLite writes for future runs. It does not erase historical results. Neither setting creates user accounts. Keep this development server on loopback with synthetic inputs. Avoid sensitive information in saved runs. Run `python load_check.py` from the repository root to replay the bundled sample against a temporary local SQLite database. See evidence/load.json for measured latency and failures by concurrency level.
