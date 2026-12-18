// Shortest paths over a directed network with nonnegative travel times. Port of the Python engine.
class DemoError extends Error {}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const {start, goal, roads} = payload;
  if (typeof start !== 'string' || typeof goal !== 'string' || !start || !goal) throw new DemoError('Start and goal must be named nodes');
  if (!Array.isArray(roads) || roads.length > 2000) throw new DemoError('Provide up to 2000 roads');
  const graph = new Map();
  for (const road of roads) {
    if (!Array.isArray(road) || road.length !== 3) throw new DemoError('Each road needs a source, destination and travel time');
    const [source, destination, seconds] = road;
    if (typeof source !== 'string' || typeof destination !== 'string' || !source || !destination) throw new DemoError('Roads require named endpoints');
    if (!Number.isInteger(seconds) || seconds < 0 || seconds > 86400) throw new DemoError('Travel time must be an integer from 0 to 86400');
    if (!graph.has(source)) graph.set(source, []);
    graph.get(source).push([destination, seconds]);
  }
  const algorithm = payload.algorithm ?? 'dijkstra';
  if (!['dijkstra', 'astar'].includes(algorithm)) throw new DemoError('Choose dijkstra or astar');
  let heuristic = () => 0;
  if (algorithm === 'astar') {
    const points = payload.coordinates;
    if (!points || typeof points !== 'object') throw new DemoError('A* requires planar coordinates');
    const nodes = new Set([start, goal]);
    for (const [a, b] of roads) { nodes.add(a); nodes.add(b); }
    for (const node of nodes) {
      const xy = points[node];
      if (!Array.isArray(xy) || xy.length !== 2 || !xy.every(x => Number.isInteger(x) && Math.abs(x) <= 1000000)) throw new DemoError('Use integer [x,y] coordinates for every node');
    }
    const length = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
    const scales = roads.map(([a, b, t]) => { const l = length(a, b); return l ? t / l : null; }).filter(x => x !== null);
    const scale = scales.length ? Math.min(...scales) : 0;
    heuristic = node => Math.trunc(scale * length(node, goal));
  }
  const distances = new Map([[start, 0]]);
  const parents = new Map();
  const queue = [[0, 0, start]];
  const push = item => {
    queue.push(item);
    queue.sort((x, y) => x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0));
  };
  while (queue.length) {
    const [, cost, node] = queue.shift();
    if (cost !== distances.get(node)) continue;
    if (node === goal) {
      const path = [node];
      while (path[path.length - 1] !== start) path.push(parents.get(path[path.length - 1]));
      return {seconds: cost, route: path.reverse()};
    }
    for (const [neighbor, seconds] of graph.get(node) ?? []) {
      const candidate = cost + seconds;
      if (candidate < (distances.has(neighbor) ? distances.get(neighbor) : Infinity)) {
        parents.set(neighbor, node);
        distances.set(neighbor, candidate);
        push([candidate + heuristic(neighbor), candidate, neighbor]);
      }
    }
  }
  return {seconds: null, route: []};
}
