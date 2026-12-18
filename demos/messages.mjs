// KMP phrase matching over a fixed allowlist. It flags text for a human, nothing else.
const PHRASES = ['need help', 'emergency', 'call for help'];
class DemoError extends Error {}

export function contains(text, pattern) {
  if (!pattern) return false;
  const t = text.toLowerCase();
  const p = pattern.toLowerCase();
  const lps = new Array(p.length).fill(0);
  let j = 0;
  for (let i = 1; i < p.length; i += 1) {
    while (j && p[i] !== p[j]) j = lps[j - 1];
    if (p[i] === p[j]) j += 1;
    lps[i] = j;
  }
  j = 0;
  for (const ch of t) {
    while (j && ch !== p[j]) j = lps[j - 1];
    if (ch === p[j]) j += 1;
    if (j === p.length) return true;
  }
  return false;
}

export function evaluate(payload) {
  if (!payload || typeof payload !== 'object') throw new DemoError('Expected an object');
  if (typeof payload.text !== 'string') throw new DemoError('Provide text to review');
  if (payload.text.length > 20000) throw new DemoError('Text must be 20000 characters or fewer');
  const matched = PHRASES.filter(phrase => contains(payload.text, phrase));
  return {
    human_review_suggested: matched.length > 0,
    matched_phrases: matched,
    note: 'KMP phrase matching only. No messages are sent, no alert is raised, and this cannot assess whether someone is safe.'
  };
}
