import fs from 'fs';
import crypto from 'crypto';

const [, , file, mode] = process.argv;
const content = JSON.parse(fs.readFileSync(file, 'utf8'));

function splitComment(line) {
  let inString = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') { inString = true; continue; }
    if (c === '/' && line[i + 1] === '/') return [line.slice(0, i), line.slice(i + 2).trim()];
  }
  return [line, null];
}

function typeOf(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.length ? `${typeOf(value[0]) || 'any'}[]` : 'array';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'object';
}

function valueAt(json, segments) {
  if (!segments.length) return json;
  if (json == null) return undefined;
  const [first, ...rest] = segments;
  if (first === '[]') {
    for (const item of Array.isArray(json) ? json : []) {
      const v = valueAt(item, rest);
      if (v !== undefined) return v;
    }
    return undefined;
  }
  return valueAt(json[first], rest);
}

function typeFor(name, value) {
  const t = typeOf(value);
  const last = name.split(/\.|\[\]/).filter(Boolean).pop();
  if ((t === 'array' || t === '') && /Ids$/.test(last)) return 'string[]';
  return t;
}

function requiredFrom(text) {
  let required = false;
  let t = text;
  if (/^Obligatoriskt[.,]\s*/i.test(t)) { required = true; t = t.replace(/^Obligatoriskt[.,]\s*/i, ''); }
  else if (/^Valfritt[.,]\s*/i.test(t)) { t = t.replace(/^Valfritt[.,]\s*/i, ''); }
  else if (/,\s*obligatoriskt\.?$/i.test(t)) { required = true; t = t.replace(/,\s*obligatoriskt\.?$/i, '.'); }
  else if (/\.\s*Obligatoriskt[.,]\s*/.test(t)) { required = true; t = t.replace(/\s*Obligatoriskt([.,])\s*/, (m, p) => (p === ',' ? ' ' : ' ')).replace(/\s+/g, ' ').trim(); }
  return { required, description: t.trim().replace(/[.!?:;,]\s*$/, '') };
}

function convert(body) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const codeLines = [];
  const params = [];
  const orphans = [];
  const stack = []; // segments for containers: key or '[]'
  let pending = [];
  let lastKey = null; // key seen on current line awaiting container push

  for (const raw of lines) {
    const [code, comment] = splitComment(raw);
    codeLines.push(code);
    if (!code.trim()) {
      if (comment !== null && comment !== '') pending.push(comment);
      continue;
    }
    // tokenize code
    let inString = false, start = -1, lineKeyPath = null;
    for (let i = 0; i < code.length; i++) {
      const c = code[i];
      if (inString) {
        if (c === '\\') { i++; continue; }
        if (c === '"') {
          inString = false;
          const str = code.slice(start + 1, i);
          const rest = code.slice(i + 1).trimStart();
          if (rest.startsWith(':')) {
            lastKey = str;
            const path = [...stack, str];
            if (!lineKeyPath) lineKeyPath = path;
            if (pending.length) {
              params.push({ path, comment: pending.join(' ') });
              pending = [];
            }
          } else if (pending.length) {
            orphans.push({ before: code.trim(), comment: pending.join(' ') });
            pending = [];
          }
        }
        continue;
      }
      if (c === '"') { inString = true; start = i; continue; }
      if (c === '{' || c === '[') {
        const parentIsArray = stack.length && stack[stack.length - 1].endsWith('[]');
        if (lastKey !== null) { stack.push(c === '[' ? `${lastKey}[]` : lastKey); lastKey = null; }
        else stack.push(c === '[' ? '[]' : (parentIsArray || stack.length ? '{}' : '{}'));
        continue;
      }
      if (c === '}' || c === ']') {
        if (pending.length) { orphans.push({ before: c, comment: pending.join(' ') }); pending = []; }
        stack.pop();
        continue;
      }
      if (c === ',') lastKey = null;
    }
    if (comment !== null && comment !== '') {
      if (lineKeyPath) params.push({ path: lineKeyPath, comment });
      else orphans.push({ before: code.trim(), comment });
    }
  }
  if (pending.length) orphans.push({ before: 'END', comment: pending.join(' ') });

  // Clean JSON
  const stripped = codeLines.map((l) => l.trimEnd()).filter((l) => l.trim()).join('\n').replace(/,(\s*[}\]])/g, '$1');
  let json, text;
  try { json = JSON.parse(stripped); text = JSON.stringify(json, null, 2); }
  catch (e) { return { error: e.message, stripped }; }

  // Normalize paths: stack entries like 'key[]' -> ['key','[]'], '{}' root dropped
  const out = params.map(({ path, comment }) => {
    const segments = [];
    for (const p of path) {
      if (p === '{}') continue;
      if (p === '[]') { segments.push('[]'); continue; }
      if (p.endsWith('[]')) { segments.push(p.slice(0, -2), '[]'); continue; }
      segments.push(p);
    }
    const name = segments.join('.').replace(/\.\[\]/g, '[]');
    const { required, description } = requiredFrom(comment);
    return { name, in: 'body', type: typeFor(name, valueAt(json, segments)), required, description };
  });
  return { params: out, orphans, text };
}

let changed = 0;
for (const e of content.endpoints) {
  if (!e.requestBody) continue;
  const hasComment = e.requestBody.replace(/\r\n?/g, '\n').split('\n').some((l) => splitComment(l)[1] !== null);
  if (!hasComment) continue;
  const r = convert(e.requestBody);
  console.log(`\n===== ${e.method} ${e.path}`);
  if (r.error) { console.log('PARSE ERROR', r.error); continue; }
  r.params = applyOverrides(`${e.method} ${e.path}`, r.params);
  for (const p of r.params) console.log(`  ${p.required ? '*' : ' '} ${p.name} : ${p.type || '-'}  — ${p.description}`);
  for (const o of r.orphans) console.log(`  ORPHAN [${o.before}] // ${o.comment}`);
  if (mode === 'write') {
    e.requestBody = r.text;
    e.parameters = [...(e.parameters || []), ...r.params.map((p) => ({ ...p, id: crypto.randomBytes(12).toString('hex') }))];
    changed++;
  }
}
if (mode === 'write') {
  fs.writeFileSync(file, JSON.stringify(content, null, 2) + '\n');
  console.log(`\nwrote ${changed} endpoints`);
}

function applyOverrides(endpoint, params) {
  const overrides = {
    'POST /api/users/user-messages-v1': { 'target.userIds': { description: 'Specifika användare, i stället för teamIds.' } },
    'POST /api/dial/email-v1': { to: { description: 'Mottagare. Minst en giltig e-postadress.' } },
    'POST /api/orders/after-order-work-v1': { 'toDo.http.set[].on': { description: 'När raden körs: success när anropet lyckas, error när det misslyckas.' } },
    'POST /api/orders/external-order-events-v1/<orderId>': { icon: { name: 'icon.name', type: 'string' } },
  }[endpoint] || {};
  const seen = new Set();
  return params
    .map((p) => ({ ...p, ...(overrides[p.name] || {}) }))
    .map((p) => ({ ...p, description: p.description.replace(/[.!?:;,]\s*$/, '') }))
    .filter((p) => (seen.has(p.name) ? false : seen.add(p.name)));
}
