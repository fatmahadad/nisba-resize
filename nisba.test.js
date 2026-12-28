'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { computeTarget, formatBytes, outputName, clampQuality, totalBytes, savedPercent } = require('./nisba');

test('width mode keeps the shape', () => {
  assert.deepStrictEqual(computeTarget(4000, 3000, { mode: 'width', value: 1000 }),
    { width: 1000, height: 750, scaled: true, capped: false });
  assert.deepStrictEqual(computeTarget(1920, 1080, { mode: 'width', value: 640 }),
    { width: 640, height: 360, scaled: true, capped: false });
});

test('height mode keeps the shape', () => {
  assert.deepStrictEqual(computeTarget(4000, 3000, { mode: 'height', value: 600 }),
    { width: 800, height: 600, scaled: true, capped: false });
});

test('percent mode scales both sides', () => {
  assert.deepStrictEqual(computeTarget(800, 600, { mode: 'percent', value: 50 }),
    { width: 400, height: 300, scaled: true, capped: false });
  assert.deepStrictEqual(computeTarget(1000, 333, { mode: 'percent', value: 33 }),
    { width: 330, height: 110, scaled: true, capped: false });
});

test('max mode fits the longest side', () => {
  assert.deepStrictEqual(computeTarget(3000, 2000, { mode: 'max', value: 1200 }),
    { width: 1200, height: 800, scaled: true, capped: false });
  assert.deepStrictEqual(computeTarget(2000, 3000, { mode: 'max', value: 1200 }),
    { width: 800, height: 1200, scaled: true, capped: false });
});

test('small pictures are left alone unless upscaling is asked for', () => {
  const kept = computeTarget(400, 300, { mode: 'width', value: 1200 });
  assert.deepStrictEqual(kept, { width: 400, height: 300, scaled: false, capped: true });
  const grown = computeTarget(400, 300, { mode: 'width', value: 1200, upscale: true });
  assert.deepStrictEqual(grown, { width: 1200, height: 900, scaled: true, capped: false });
});

test('a missing or silly value changes nothing', () => {
  assert.deepStrictEqual(computeTarget(800, 600, { mode: 'width', value: 0 }),
    { width: 800, height: 600, scaled: false, capped: false });
  assert.deepStrictEqual(computeTarget(800, 600, { mode: 'width', value: 'abc' }),
    { width: 800, height: 600, scaled: false, capped: false });
});

test('tiny results never round down to zero', () => {
  const out = computeTarget(1000, 10, { mode: 'width', value: 1 });
  assert.strictEqual(out.width, 1);
  assert.ok(out.height >= 1);
});

test('bytes read the way a person reads them', () => {
  assert.strictEqual(formatBytes(512), '512 بايت');
  assert.strictEqual(formatBytes(2048), '2 ك.ب');
  assert.strictEqual(formatBytes(1536), '1.5 ك.ب');
  assert.strictEqual(formatBytes(5 * 1024 * 1024), '5 م.ب');
});

test('the output name follows the new format', () => {
  assert.strictEqual(outputName('holiday.jpg', 'image/png'), 'holiday.png');
  assert.strictEqual(outputName('holiday.JPEG', 'image/webp'), 'holiday.webp');
  assert.strictEqual(outputName('no-extension', 'image/jpeg'), 'no-extension.jpg');
  assert.strictEqual(outputName('a.b.png', 'image/jpeg'), 'a.b.jpg');
});

test('quality stays inside a range a browser accepts', () => {
  assert.strictEqual(clampQuality(85), 0.85);
  assert.strictEqual(clampQuality(0.7), 0.7);
  assert.strictEqual(clampQuality(150), 1);
  assert.strictEqual(clampQuality(2), 0.3);
  assert.strictEqual(clampQuality('x'), 0.85);
});

test('totals and savings', () => {
  assert.strictEqual(totalBytes([{ size: 100 }, { size: 250 }, {}]), 350);
  assert.strictEqual(savedPercent(1000, 250), 75);
  assert.strictEqual(savedPercent(0, 0), 0);
});
