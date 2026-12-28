(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Nisba = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MODES = ['width', 'height', 'percent', 'max'];
  var EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  // The new size for one picture. Modes: width, height, percent, max (longest side).
  // With upscale off, a picture is never made bigger than it started.
  function computeTarget(width, height, options) {
    var opts = options || {};
    var mode = MODES.indexOf(opts.mode) >= 0 ? opts.mode : 'width';
    var value = toNumber(opts.value, 0);
    var upscale = !!opts.upscale;
    if (!(width > 0) || !(height > 0) || !value) {
      return { width: width, height: height, scaled: false, capped: false };
    }
    var w, h;
    if (mode === 'percent') {
      w = Math.round(width * value / 100);
      h = Math.round(height * value / 100);
    } else if (mode === 'max') {
      var longest = Math.max(width, height);
      var factor = value / longest;
      w = Math.round(width * factor);
      h = Math.round(height * factor);
    } else if (mode === 'height') {
      h = Math.round(value);
      w = Math.round(width * (h / height));
    } else {
      w = Math.round(value);
      h = Math.round(height * (w / width));
    }
    w = Math.max(1, w);
    h = Math.max(1, h);
    if (!upscale && (w > width || h > height)) {
      return { width: width, height: height, scaled: false, capped: true };
    }
    return { width: w, height: h, scaled: w !== width || h !== height, capped: false };
  }

  function round1(n) {
    return (Math.round(n * 10) / 10).toString().replace(/\.0$/, '');
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '—';
    if (bytes < 1024) return Math.round(bytes) + ' بايت';
    var kb = bytes / 1024;
    if (kb < 1024) return round1(kb) + ' ك.ب';
    return round1(kb / 1024) + ' م.ب';
  }

  function extensionFor(mime) {
    return EXTENSIONS[mime] || '';
  }

  // Same base name, new extension, so a JPEG turned into PNG does not keep .jpg.
  function outputName(name, mime) {
    var base = String(name || 'image').replace(/\.[^.\\/]+$/, '');
    var ext = extensionFor(mime);
    return ext ? base + ext : base;
  }

  function clampQuality(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return 0.85;
    if (n > 1) n = n / 100;
    return Math.min(1, Math.max(0.3, n));
  }

  function totalBytes(items) {
    return (items || []).reduce(function (sum, item) {
      return sum + (Number(item && item.size) || 0);
    }, 0);
  }

  function savedPercent(before, after) {
    if (!(before > 0)) return 0;
    return Math.round((1 - after / before) * 100);
  }

  return {
    MODES: MODES,
    computeTarget: computeTarget,
    formatBytes: formatBytes,
    extensionFor: extensionFor,
    outputName: outputName,
    clampQuality: clampQuality,
    totalBytes: totalBytes,
    savedPercent: savedPercent
  };
});
