# Original repositories, kept intact

These are the tracked files of the seven repositories whose demos now run in the toolkit, copied
here unchanged so that deleting the original repositories loses nothing.

The toolkit ports the *engines* to JavaScript and runs them in one Worker. What lives here and nowhere
else:

- the Python implementations (`engine.py`, `app.py`, `main.py`) and their Python tests
- each repository's own README and design notes (`docs/design.md`)
- benchmark scripts and results (`benchmark.py`, `benchmark-result.json`)
- evidence files (`evidence/`), and the Chennai road-network demo under
  `Smart-Traffic-Navigation/chennai/`
- the Dockerfiles, CI workflows and requirements files
- the MATLAB reference `Dual-Active-Bridge-EV-Charger/normalized_power.m`
- the original `public/` pages, superseded by the toolkit's own pages

The parity fixtures in `../parity/` prove the JavaScript ports return the same values as the Python
engines on the same inputs.

Repository | Demo in the toolkit
--- | ---
Smart-Traffic-Navigation | traffic
Distress-Detection-SOS-Engine | messages
Dual-Active-Bridge-EV-Charger | dab
GPUFlow-Intelligent-Scheduler | gpuflow
mcp-ai-assistant-audit-logs | audit
knowledge-graph-rag-neo4j | knowledge
fullstack-ai-saas-starter | usage
