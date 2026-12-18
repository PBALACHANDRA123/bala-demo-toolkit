"""Shortest paths over a directed network with nonnegative travel times."""
from collections import defaultdict
from heapq import heappop, heappush

def evaluate(payload):
    if not isinstance(payload, dict):
        raise ValueError("Expected an object")
    start, goal, roads = payload["start"], payload["goal"], payload["roads"]
    if not all(isinstance(node, str) and node for node in (start, goal)):
        raise ValueError("Start and goal must be named nodes")
    if not isinstance(roads, list) or len(roads) > 2000:
        raise ValueError("Provide up to 2000 roads")
    graph = defaultdict(list)
    for source, destination, seconds in roads:
        if not all(isinstance(node, str) and node for node in (source, destination)):
            raise ValueError("Roads require named endpoints")
        if type(seconds) is not int or not 0 <= seconds <= 86400:
            raise ValueError("Travel time must be an integer from 0 to 86400")
        graph[source].append((destination, seconds))
    algorithm = payload.get("algorithm", "dijkstra")
    if algorithm not in ("dijkstra", "astar"):
        raise ValueError("Choose dijkstra or astar")
    def heuristic(node):
        return 0
    if algorithm == "astar":
        from math import hypot
        points = payload.get("coordinates")
        nodes = {start, goal} | {n for a,b,_ in roads for n in (a,b)}
        if not isinstance(points, dict):
            raise ValueError("A* requires planar coordinates")
        for n in nodes:
            xy = points.get(n)
            if not isinstance(xy, list) or len(xy)!=2 or not all(type(x) is int and abs(x)<=1000000 for x in xy):
                raise ValueError("Use integer [x,y] coordinates for every node")
        def length(a,b):
            x,y = points[a]
            u,v = points[b]
            return hypot(x-u,y-v)
        # Every edge takes at least scale seconds per coordinate unit.
        scale = min((t / length(a,b) for a,b,t in roads if length(a,b)), default=0)
        def heuristic(node):
            return int(scale * length(node, goal))
    distances = {start: 0}
    parents = {}
    queue = [(0, 0, start)]
    while queue:
        _, cost, node = heappop(queue)
        if cost != distances[node]:
            continue
        if node == goal:
            path = [node]
            while path[-1] != start:
                path.append(parents[path[-1]])
            return {"seconds": cost, "route": path[::-1]}
        for neighbor, seconds in graph[node]:
            candidate = cost + seconds
            if candidate < distances.get(neighbor, float("inf")):
                parents[neighbor] = node
                distances[neighbor] = candidate
                heappush(queue, (candidate + heuristic(neighbor), candidate, neighbor))
    return {"seconds": None, "route": []}
