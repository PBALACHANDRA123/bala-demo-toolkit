// Retrieve directed evidence with bounded breadth-first expansion.
class DemoError extends Error {}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const {entity, depth, edges} = payload;
  if (typeof entity !== 'string' || entity.length < 1 || entity.length > 100) throw new DemoError('Provide an entity name');
  if (!Number.isInteger(depth) || depth < 0 || depth > 5) throw new DemoError('Depth must be an integer between zero and five');
  if (!Array.isArray(edges) || edges.length > 500) throw new DemoError('Provide up to 500 edges');
  const graph = new Map();
  for (const row of edges) {
    if (!Array.isArray(row) || row.length !== 4 || !row.every(item => typeof item === 'string' && item.length >= 1 && item.length <= 100)) throw new DemoError('Each edge needs a subject, relation, target and source');
    if (!graph.has(row[0])) graph.set(row[0], []);
    graph.get(row[0]).push(row.slice(1));
  }
  const queue = [[entity, 0]];
  const visited = new Set([entity]);
  const evidence = [];
  while (queue.length) {
    const [subject, distance] = queue.shift();
    if (distance === depth) continue;
    for (const [relation, target, source] of graph.get(subject) ?? []) {
      evidence.push({subject, relation, target, source});
      if (!visited.has(target)) {
        visited.add(target);
        queue.push([target, distance + 1]);
      }
    }
  }
  return {evidence};
}
