// Ideal normalised power of a dual active bridge against phase shift.
class DemoError extends Error {}

export function normalizedPower(phase) {
  if (!(phase >= 0 && phase <= Math.PI / 2)) throw new DemoError('Phase outside modeled range (0 to pi/2)');
  return 4 * (phase / Math.PI) * (1 - phase / Math.PI);
}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const degrees = payload.degrees;
  if (!Array.isArray(degrees) || degrees.length === 0 || degrees.length > 91) throw new DemoError('Provide 1 to 91 phase shifts in degrees');
  const points = degrees.map(value => {
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new DemoError('Phase shifts must be numbers');
    const phase = value * Math.PI / 180;
    if (phase < 0 || phase > Math.PI / 2) throw new DemoError('Phase outside modeled range (0 to 90 degrees)');
    return {degrees: value, power: Number(normalizedPower(phase).toFixed(6))};
  });
  const peak = points.reduce((best, point) => (point.power > best.power ? point : best), points[0]);
  return {
    points,
    peak,
    note: 'Ideal normalised power from the lossless model only. No hardware, no switching losses, no Simulink validation.'
  };
}
