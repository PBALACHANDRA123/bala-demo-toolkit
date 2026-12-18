// Project hypothetical model usage and charges per tenant.
class DemoError extends Error {}

function integer(value, label) {
  if (!Number.isInteger(value) || value < 0 || value > 1000000000) throw new DemoError(`${label} must be an integer between 0 and one billion`);
  return value;
}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const {tenants, requests} = payload;
  if (!tenants || typeof tenants !== 'object' || Array.isArray(tenants) || Object.keys(tenants).length < 1 || Object.keys(tenants).length > 100) throw new DemoError('Provide 1 to 100 tenant quotas');
  if (!Array.isArray(requests) || requests.length > 500) throw new DemoError('Provide up to 500 usage records');
  const remaining = {};
  for (const [name, limit] of Object.entries(tenants)) remaining[name] = integer(limit, 'Quota');
  const inputRate = integer(payload.input_rate, 'Input rate');
  const outputRate = integer(payload.output_rate, 'Output rate');
  const outcomes = [];
  const seen = new Set();
  for (const request of requests) {
    const identifier = request?.id;
    const tenant = request?.tenant;
    if (typeof identifier !== 'string' || identifier.length < 1 || identifier.length > 100 || seen.has(identifier)) throw new DemoError('Provide unique request IDs');
    if (typeof tenant !== 'string' || !(tenant in remaining)) throw new DemoError('Unknown tenant');
    seen.add(identifier);
    const inputs = integer(request.input_tokens, 'Input tokens');
    const outputs = integer(request.output_tokens, 'Output tokens');
    const tokens = inputs + outputs;
    const accepted = tokens <= remaining[tenant];
    let charge = 0;
    if (accepted) {
      remaining[tenant] -= tokens;
      charge = inputs * inputRate + outputs * outputRate;
    }
    outcomes.push({id: identifier, accepted, charge_microunits: charge});
  }
  return {requests: outcomes, remaining_tokens: remaining};
}
