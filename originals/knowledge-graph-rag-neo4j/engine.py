"""Retrieve directed evidence with bounded breadth-first expansion."""
from collections import defaultdict, deque

def evaluate(payload):
    if not isinstance(payload, dict):
        raise ValueError("Expected an object")
    entity, depth, edges = payload["entity"], payload["depth"], payload["edges"]
    if not isinstance(entity, str) or not 1 <= len(entity) <= 100:
        raise ValueError("Provide an entity name")
    if type(depth) is not int or not 0 <= depth <= 5:
        raise ValueError("Depth must be an integer between zero and five")
    if not isinstance(edges, list) or len(edges) > 500:
        raise ValueError("Provide up to 500 edges")
    graph = defaultdict(list)
    for row in edges:
        if not isinstance(row, list) or len(row) != 4 or any(not isinstance(item, str) or not 1 <= len(item) <= 100 for item in row):
            raise ValueError("Each edge needs a subject, relation, target and source")
        graph[row[0]].append(row[1:])
    queue = deque([(entity, 0)])
    visited = {entity}
    evidence = []
    while queue:
        subject, distance = queue.popleft()
        if distance == depth:
            continue
        for relation, target, source in graph[subject]:
            evidence.append({"subject": subject, "relation": relation, "target": target, "source": source})
            if target not in visited:
                visited.add(target)
                queue.append((target, distance + 1))
    return {"evidence": evidence}
