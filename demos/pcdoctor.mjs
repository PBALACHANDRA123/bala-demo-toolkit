// Turn three usage percentages into a plain-language report. No system access here.
class DemoError extends Error {}

const SUGGESTIONS = {
  cpu: 'Check sustained usage in the process monitor.',
  memory: 'Review memory use by application.',
  disk: 'Review storage usage and backup status.'
};

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const report = {};
  for (const [key, tip] of Object.entries(SUGGESTIONS)) {
    const value = payload[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) throw new DemoError(`${key} must be a percentage from 0 to 100`);
    report[key] = {
      percent: Number(value.toFixed(2)),
      review: value >= 90,
      note: value >= 90 ? tip : 'Below 90% at sampling time.'
    };
  }
  if (payload.temperature_c !== undefined && payload.temperature_c !== null) {
    if (typeof payload.temperature_c !== 'number' || !Number.isFinite(payload.temperature_c)) throw new DemoError('temperature_c must be a number');
    report.temperature_c = payload.temperature_c;
  }
  return report;
}
