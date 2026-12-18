// Simulate exclusive GPU use on a heterogeneous memory pool.
class DemoError extends Error {}

function schedule(gpus, jobs) {
  const available = new Array(gpus.length).fill(0);
  const timeline = [];
  for (const [identifier, memory, duration] of jobs) {
    const feasible = gpus.map((capacity, index) => ({capacity, index})).filter(item => item.capacity >= memory);
    if (!feasible.length) throw new DemoError(`No GPU has enough memory for ${identifier}`);
    feasible.sort((a, b) => available[a.index] - available[b.index] || a.capacity - b.capacity || a.index - b.index);
    const chosen = feasible[0].index;
    const start = available[chosen];
    available[chosen] += duration;
    timeline.push({job: identifier, gpu: chosen, start, end: available[chosen]});
  }
  return {
    timeline,
    makespan: Math.max(...available),
    mean_wait: timeline.reduce((sum, row) => sum + row.start, 0) / Math.max(timeline.length, 1)
  };
}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const {gpus, jobs: records} = payload;
  if (!Array.isArray(gpus) || gpus.length < 1 || gpus.length > 64) throw new DemoError('Provide 1 to 64 GPU capacities');
  if (!Array.isArray(records) || records.length > 500) throw new DemoError('Provide at most 500 jobs');
  if (!gpus.every(memory => Number.isInteger(memory) && memory >= 1)) throw new DemoError('GPU capacities must be positive integers');
  const seen = new Set();
  const jobs = records.map(record => {
    if (!record || typeof record !== 'object') throw new DemoError('Each job needs an id, memory and duration');
    const {id, memory, duration} = record;
    if (typeof id !== 'string' || !id || seen.has(id)) throw new DemoError('Provide unique job IDs');
    if (![memory, duration].every(value => Number.isInteger(value) && value >= 1 && value <= 1000000)) throw new DemoError('Memory and duration must be positive integers up to one million');
    seen.add(id);
    return [id, memory, duration];
  });
  return {
    fifo: schedule(gpus, jobs),
    shortest_first: schedule(gpus, [...jobs].sort((a, b) => a[2] - b[2]))
  };
}
