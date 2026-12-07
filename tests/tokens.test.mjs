import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const csv = readFileSync(new URL('../src/tokens.css', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

function parse(block) {
  const entries = [...block.matchAll(/(--wds-[\w-]+):\s*([^;]+);/g)].map(([,key,value]) => [key,value.trim()]);
  const result = Object.fromEntries(entries);
  assert.equal(entries.length, Object.keys(result).length);
  return result;
}

const base = parse(csv.split(':root {')[1].split('}')[0]);
const light = {...base, ...parse(csv.split('[data-wds-theme="light"] {')[1].split('}')[0])};
const dark = {...base, ...parse(csv.split('[data-wds-theme="dark"] {')[1].split('}')[0])};

function resolve(tokens, name, seen = new Set()) {
  assert.ok(Object.hasOwn(tokens, name), `Missing token ${name}`);
  assert.ok(!seen.has(name), `Circular token ${name}`);
  return tokens[name].replace(/var\((--wds-[\w-]+)\)/g, (_, token) => resolve(tokens, token, new Set([...seen, name])));
}

function luminance(hex) {
  assert.match(hex, /^#[\da-f]{3}(?:[\da-f]{3})?$/i);
  const channels = hex.length === 4 ? [...hex.slice(1)].map(n => n.repeat(2)) : hex.slice(1).match(/../g);
  const rgb = channels.map(x => parseInt(x, 16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  return .2126*rgb[0] + .7152*rgb[1] + .0722*rgb[2];
}

test('light and dark define the same semantic tokens and all aliases resolve', () => {
  assert.deepEqual(Object.keys(light).sort(), Object.keys(dark).sort());
  for (const tokens of [light,dark]) for (const name of Object.keys(tokens)) resolve(tokens,name);
  const locals = new Set([...styles.matchAll(/(--wds-[\w-]+):/g)].map(match => match[1]));
  const extensionPoints = new Set(['--wds-grid-min']);
  for (const [,name] of styles.matchAll(/var\((--wds-[\w-]+)/g)) {
    assert.ok(name in light || locals.has(name) || extensionPoints.has(name), `Unhandled style token ${name}`);
  }
});

test('text, button and feedback color pairs have contrast in both themes', () => {
  const pairs = [
    ['text','canvas'], ['text','surface'], ['text-secondary','surface'], ['text-muted','surface'],
    ['on-accent','accent-bg'], ['on-accent','accent-hover'], ['on-danger','danger-solid'],
    ['info-text','info-bg'], ['success-text','success-bg'], ['warning-text','warning-bg'], ['danger-text','danger-bg'],
  ];
  for (const tokens of [light,dark]) for (const [text,bg] of pairs) {
    const [a,b] = [text,bg].map(name => luminance(resolve(tokens,'--wds-'+name)));
    assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05) >= 4.5, `${text} / ${bg}`);
  }
});
