// Build and verify an allowlisted audit hash chain.
class DemoError extends Error {}
const FIELD = /^[a-zA-Z0-9_.-]{1,80}$/;

async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export async function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  const events = payload.events;
  if (!Array.isArray(events) || events.length > 500) throw new DemoError('Provide up to 500 events');
  const claimed = payload.head;
  if (claimed !== undefined && claimed !== null && !/^[a-f0-9]{64}$/.test(claimed)) throw new DemoError('Head must be a lowercase hexadecimal SHA-256 digest');
  let digest = '0'.repeat(64);
  const projected = [];
  for (const record of events) {
    const event = {request_id: record?.request_id, tool: record?.tool, outcome: record?.outcome};
    if (Object.values(event).some(value => typeof value !== 'string' || !FIELD.test(value))) throw new DemoError('Invalid audit field');
    if (!['ok', 'error', 'denied'].includes(event.outcome)) throw new DemoError('Unknown outcome');
    const canonical = JSON.stringify({outcome: event.outcome, request_id: event.request_id, tool: event.tool});
    const encoder = new TextEncoder();
    const previous = hexToBytes(digest);
    const joined = new Uint8Array(previous.length + encoder.encode(canonical).length);
    joined.set(previous, 0);
    joined.set(encoder.encode(canonical), previous.length);
    digest = await sha256Hex(joined);
    projected.push({...event, sha256: digest});
  }
  return {events: projected, head: digest, verified: claimed === undefined || claimed === null ? null : claimed === digest};
}
