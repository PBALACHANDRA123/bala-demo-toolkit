"""Simulate exclusive GPU use on a heterogeneous memory pool."""

def schedule(gpus, jobs):
    available = [0] * len(gpus)
    timeline = []
    for identifier, memory, duration in jobs:
        feasible = [i for i, capacity in enumerate(gpus) if capacity >= memory]
        if not feasible:
            raise ValueError(f"No GPU has enough memory for {identifier}")
        gpu = min(feasible, key=lambda i: (available[i], gpus[i], i))
        start = available[gpu]
        available[gpu] += duration
        timeline.append({"job": identifier, "gpu": gpu, "start": start, "end": available[gpu]})
    return {"timeline": timeline, "makespan": max(available),
            "mean_wait": sum(row["start"] for row in timeline) / max(len(timeline), 1)}

def evaluate(payload):
    if not isinstance(payload, dict):
        raise ValueError("Expected an object")
    gpus, records = payload["gpus"], payload["jobs"]
    if not isinstance(gpus, list) or not 1 <= len(gpus) <= 64:
        raise ValueError("Provide 1–64 GPU capacities")
    if not isinstance(records, list) or len(records) > 500:
        raise ValueError("Provide at most 500 jobs")
    if any(type(memory) is not int or memory < 1 for memory in gpus):
        raise ValueError("GPU capacities must be positive integers")
    jobs = []
    seen = set()
    for record in records:
        label, memory, duration = (record[key] for key in ("id", "memory", "duration"))
        if not isinstance(label, str) or not label or label in seen:
            raise ValueError("Provide unique job IDs")
        if any(type(value) is not int or not 1 <= value <= 1000000 for value in (memory, duration)):
            raise ValueError("Memory and duration must be positive integers up to one million")
        seen.add(label)
        jobs.append((label, memory, duration))
    return {"fifo": schedule(gpus, jobs), "shortest_first": schedule(gpus, sorted(jobs, key=lambda job: job[2]))}
