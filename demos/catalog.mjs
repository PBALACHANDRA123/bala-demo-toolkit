import * as traffic from './traffic.mjs';
import * as messages from './messages.mjs';
import * as dab from './dab.mjs';
import * as pcdoctor from './pcdoctor.mjs';
import * as gpuflow from './gpuflow.mjs';
import * as audit from './audit.mjs';
import * as knowledge from './knowledge.mjs';
import * as usage from './usage.mjs';

export const DEMOS = [
  {
    id: 'traffic',
    title: 'Smart Traffic Navigation',
    blurb: 'Least-cost route through a directed street network, with Dijkstra or A* using real edge-derived scaling.',
    caveat: 'Synthetic road graphs only. Not a routing service, no live traffic, no maps.',
    repo: 'Smart-Traffic-Navigation',
    sample: {start: 'Station', goal: 'Campus', roads: [['Station', 'Market', 45], ['Market', 'Campus', 35], ['Station', 'Campus', 120]]},
    run: traffic.evaluate
  },
  {
    id: 'messages',
    title: 'Message Review',
    blurb: 'KMP phrase matching over a three-phrase allowlist, flagging text for a human to read.',
    caveat: 'It cannot assess safety, sends nothing and raises no alert.',
    repo: 'Distress-Detection-SOS-Engine',
    sample: {text: 'I need help with this order.'},
    run: messages.evaluate
  },
  {
    id: 'dab',
    title: 'DAB Phase Shift',
    blurb: 'Ideal normalised power of a dual active bridge across phase shift, with the peak found.',
    caveat: 'Lossless model only. No hardware, no switching losses, no simulation.',
    repo: 'Dual-Active-Bridge-EV-Charger',
    sample: {degrees: [0, 15, 30, 45, 60, 75, 90]},
    run: dab.evaluate
  },
  {
    id: 'pcdoctor',
    title: 'PC Doctor',
    blurb: 'Turn three usage percentages into a plain-language report with a review flag at 90%.',
    caveat: 'It reads the numbers you give it. The downloadable tool is what samples your machine.',
    repo: 'PCDoctor-AI-Diagnostics',
    sample: {cpu: 55, memory: 60, disk: 3},
    run: pcdoctor.evaluate
  },
  {
    id: 'gpuflow',
    title: 'GPUFlow Scheduler',
    blurb: 'Compare FIFO and shortest-job-first packing on a simulated pool of GPUs.',
    caveat: 'Simulation only. No GPUs are allocated and no cluster is touched.',
    repo: 'GPUFlow-Intelligent-Scheduler',
    sample: {gpus: [8, 16], jobs: [{id: 'training', memory: 16, duration: 8}, {id: 'evaluation', memory: 8, duration: 3}, {id: 'export', memory: 8, duration: 2}]},
    run: gpuflow.evaluate
  },
  {
    id: 'audit',
    title: 'MCP Assistant Audit Logs',
    blurb: 'Build a SHA-256 hash chain over allowlisted tool-call events and verify a claimed head.',
    caveat: 'The chain proves ordering and tampering, not that a tool call was legitimate.',
    repo: 'mcp-ai-assistant-audit-logs',
    sample: {events: [{request_id: 'r1', tool: 'catalog.search', outcome: 'ok'}], head: '0'.repeat(64)},
    run: audit.evaluate
  },
  {
    id: 'knowledge',
    title: 'Knowledge Graph Retrieval',
    blurb: 'Bounded breadth-first expansion that returns each edge with the document it came from.',
    caveat: 'A local edge list, not a graph database. Every claim carries its source string.',
    repo: 'knowledge-graph-rag-neo4j',
    sample: {entity: 'Battery', depth: 2, edges: [['Battery', 'powers', 'Inverter', 'manual-1'], ['Inverter', 'drives', 'Motor', 'manual-2'], ['Motor', 'drives', 'Wheel', 'manual-3']]},
    run: knowledge.evaluate
  },
  {
    id: 'usage',
    title: 'AI SaaS Usage Planner',
    blurb: 'Apply per-tenant token quotas and price accepted requests at your own rates.',
    caveat: 'A projection from the numbers you enter. No billing system is connected.',
    repo: 'fullstack-ai-saas-starter',
    sample: {tenants: {sandbox: 100}, requests: [{id: 'preview-1', tenant: 'sandbox', input_tokens: 20, output_tokens: 30}, {id: 'preview-2', tenant: 'sandbox', input_tokens: 60, output_tokens: 10}], input_rate: 2, output_rate: 5},
    run: usage.evaluate
  }
];

export const byId = new Map(DEMOS.map(demo => [demo.id, demo]));
export const cards = () => DEMOS.map(({id, title, blurb, caveat, repo, sample}) => ({id, title, blurb, caveat, repo, sample}));
