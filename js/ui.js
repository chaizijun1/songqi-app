import { icon } from './icons.js';
import { TONE_NAMES } from './data.js';

export function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function toneName(tone) {
  return TONE_NAMES[tone] || '';
}

export function toneGlyph(tone) {
  return { 1: 'ˉ', 2: 'ˊ', 3: 'ˇ', 4: 'ˋ' }[tone] || '';
}

export function pinyinMarkup(pinyin, initial) {
  const safe = escapeHTML(pinyin);
  if (initial && safe.startsWith(initial)) {
    return '<span class="py-initial">' + initial + '</span><span class="py-rest">' + safe.slice(initial.length) + '</span>';
  }
  return safe;
}

export function scoreToneClass(score) {
  if (score === null || score === undefined) return 'muted';
  if (score >= 85) return 'great';
  if (score >= 70) return 'good';
  if (score >= 50) return 'warn';
  return 'low';
}

export function scoreWord(score) {
  if (score === null || score === undefined) return '待测';
  if (score >= 85) return '很清楚';
  if (score >= 70) return '不错';
  if (score >= 50) return '还要加油';
  return '再试试';
}

export function scaleScore(score) {
  return Math.max(0, Math.min(100, Math.round(score || 0)));
}

export function starsMarkup(count, max = 3, className = '') {
  let out = '<span class="stars ' + className + '" aria-label="' + count + ' 颗星">';
  for (let i = 0; i < max; i++) {
    out += '<span class="star ' + (i < count ? 'is-on' : '') + '">' + icon('star', 17) + '</span>';
  }
  return out + '</span>';
}

export function ringGauge(score, options = {}) {
  const size = options.size || 180;
  const stroke = options.stroke || 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = scaleScore(score);
  const color = value >= 85 ? '#0C6B63' : value >= 70 ? '#C78A22' : value >= 50 ? '#D9703E' : '#C34F42';
  return '<div class="score-gauge" style="--gauge-size:' + size + 'px">' +
    '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
    '<circle class="gauge-track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + radius + '" fill="none" stroke="currentColor" stroke-width="' + stroke + '"/>' +
    '<circle class="gauge-value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + radius + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + (circumference * (1 - value / 100)) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
    '</svg>' +
    '<div class="gauge-center"><strong>' + value + '</strong><span>' + (options.label || '分') + '</span></div>' +
    '</div>';
}

export function initialDot(initial) {
  const warm = ['p', 't', 'k', 'c', 'ch', 'q'].includes(initial);
  return '<span class="initial-dot ' + (warm ? 'warm' : 'cool') + '">' + initial + '</span>';
}

export function scorePill(score, label) {
  const value = score === null || score === undefined ? null : Math.round(score);
  return '<span class="score-pill ' + scoreToneClass(value) + '">' +
    (label ? '<em>' + label + '</em>' : '') +
    '<strong>' + (value === null ? '--' : value) + '</strong></span>';
}

export function metricRow(label, value, suffix = '') {
  return '<div class="metric-row"><span>' + label + '</span><strong>' + value + (suffix ? ' ' + suffix : '') + '</strong></div>';
}

export function mascotSvg() {
  return '<svg class="mascot" viewBox="0 0 420 420" role="img" aria-label="小风精灵拿着纸条">' +
    '<defs>' +
    '<radialGradient id="mascotGlow" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#F9E9C9"/><stop offset="100%" stop-color="#F4DDB6"/></radialGradient>' +
    '<linearGradient id="mascotBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#177871"/><stop offset="100%" stop-color="#0A514D"/></linearGradient>' +
    '<linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFDF6"/><stop offset="100%" stop-color="#F6E6C5"/></linearGradient>' +
    '</defs>' +
    '<circle cx="210" cy="210" r="174" fill="url(#mascotGlow)"/>' +
    '<circle cx="210" cy="210" r="150" fill="none" stroke="#E8C995" stroke-dasharray="3 10" opacity=".55"/>' +
    '<ellipse cx="205" cy="356" rx="112" ry="19" fill="#0A514D" opacity=".12"/>' +
    '<path d="M62 145c-20 18-30 40-27 65" fill="none" stroke="#E5B971" stroke-width="6" stroke-linecap="round" opacity=".65"/>' +
    '<path d="M76 126c-14 12-23 27-27 44" fill="none" stroke="#E5B971" stroke-width="4" stroke-linecap="round" opacity=".45"/>' +
    '<g class="mascot-float">' +
    '<path d="M122 211c-4-54 34-93 88-93s92 39 88 93c-3 55-37 87-88 87s-85-32-88-87Z" fill="url(#mascotBody)"/>' +
    '<path d="M148 235c8 35 33 53 61 53s53-18 61-53c-12 28-33 41-61 41s-49-13-61-41Z" fill="#06504B" opacity=".4"/>' +
    '<path d="M172 111c-14-15-9-34 8-40 14-5 30 3 34 18 11-9 28-5 33 8 5 14-5 27-20 28-7 17-22 22-37 14-13-7-18-20-18-28Z" fill="#F3B74B"/>' +
    '<path d="M190 100c5-13 18-17 28-9" fill="none" stroke="#FFF3DA" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="174" cy="188" rx="15" ry="18" fill="#FFFDF6"/><ellipse cx="246" cy="188" rx="15" ry="18" fill="#FFFDF6"/>' +
    '<circle cx="177" cy="191" r="7.5" fill="#0A2927"/><circle cx="243" cy="191" r="7.5" fill="#0A2927"/>' +
    '<circle cx="180" cy="188" r="2.5" fill="#FFF"/><circle cx="246" cy="188" r="2.5" fill="#FFF"/>' +
    '<ellipse cx="152" cy="215" rx="18" ry="9" fill="#F1856B" opacity=".45"/><ellipse cx="268" cy="215" rx="18" ry="9" fill="#F1856B" opacity=".45"/>' +
    '<path d="M196 222c8 9 20 9 28 0" fill="none" stroke="#FCE9C8" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M147 269c-18 2-28 9-34 20" fill="none" stroke="#0A514D" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M273 269c18 2 28 9 33 20" fill="none" stroke="#0A514D" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M139 293c8 7 18 9 28 7" fill="none" stroke="#0A514D" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M281 293c-8 7-18 9-28 7" fill="none" stroke="#0A514D" stroke-width="8" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="paper-strip">' +
    '<rect x="292" y="216" width="60" height="115" rx="11" fill="url(#paperGrad)" transform="rotate(9 322 273)"/>' +
    '<path d="M305 244l30 4M305 262l35 4M305 280l24 4" stroke="#D8B77F" stroke-width="3" stroke-linecap="round" transform="rotate(9 322 273)"/>' +
    '<circle cx="340" cy="226" r="7" fill="#F3B74B"/>' +
    '</g>' +
    '<circle cx="93" cy="224" r="7" fill="#F3B74B"/><circle cx="326" cy="154" r="5" fill="#E58366"/>' +
    '<path d="M83 286c13 7 24 8 36 4" fill="none" stroke="#0A514D" stroke-width="4" stroke-linecap="round" opacity=".35"/>' +
    '</svg>';
}

export function logoLockup() {
  return '<span class="brand-lockup"><span class="brand-icon">' + icon('wind', 24) + '</span><span><strong>风声小站</strong><small>送气音练习室</small></span></span>';
}

export function emptyCard(title, text, href, action) {
  return '<div class="empty-state"><div class="empty-orbit">' + icon('wind', 30) + '</div><h3>' + title + '</h3><p>' + text + '</p>' + (href ? '<a class="btn btn-small btn-primary" href="' + href + '">' + action + '</a>' : '') + '</div>';
}

export function drawWaveform(canvas, recording, measurement, options = {}) {
  if (!canvas || !recording) return;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(280, rect.width || 560);
  const height = options.height || 96;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  const radius = 14;
  const bg = options.background || '#F8F2E5';
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, width - 1, height - 1, radius);
    ctx.fillStyle = bg;
    ctx.fill();
  } else {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }

  const samples = recording.samples;
  const sampleRate = recording.sampleRate;
  const totalMs = (samples.length / sampleRate) * 1000;
  const onset = measurement?.onsetMs ?? 0;
  const vowel = measurement?.vowelOnsetMs ?? totalMs;
  const end = measurement?.endMs ?? totalMs;
  const viewStart = Math.max(0, onset - 90);
  const viewEnd = Math.min(totalMs, Math.max(end + 140, vowel + 160));
  const span = Math.max(80, viewEnd - viewStart);
  const xFor = (ms) => ((ms - viewStart) / span) * width;
  const center = height / 2 + 4;

  const noiseStartX = clamp(xFor(onset), 0, width);
  const noiseEndX = clamp(xFor(vowel), 0, width);
  if (measurement?.noiseMs > 10) {
    ctx.fillStyle = 'rgba(239, 106, 76, .16)';
    ctx.fillRect(noiseStartX, 0, Math.max(2, noiseEndX - noiseStartX), height);
  }
  ctx.strokeStyle = 'rgba(12, 91, 86, .12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, center);
  ctx.lineTo(width, center);
  ctx.stroke();

  const step = Math.max(1, Math.floor((samples.length / sampleRate) * (span / width) * sampleRate));
  const startSample = Math.floor((viewStart / 1000) * sampleRate);
  const endSample = Math.min(samples.length, Math.ceil((viewEnd / 1000) * sampleRate));
  const samplesPerPixel = Math.max(1, (endSample - startSample) / width);
  const amp = height * 0.38;
  ctx.strokeStyle = '#0C5B56';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let x = 0; x < width; x++) {
    const a = Math.floor(startSample + x * samplesPerPixel);
    const b = Math.min(endSample, Math.floor(startSample + (x + 1) * samplesPerPixel));
    let min = 0;
    let max = 0;
    for (let i = a; i < b; i += 2) {
      const value = samples[i] || 0;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    const y1 = center + min * amp;
    const y2 = center + max * amp;
    if (x === 0) ctx.moveTo(x + 0.5, y1);
    else ctx.lineTo(x + 0.5, y1);
    ctx.lineTo(x + 0.5, Math.max(y2, y1 + 0.4));
  }
  ctx.stroke();

  if (measurement?.noiseMs > 10 && noiseEndX - noiseStartX > 30) {
    ctx.strokeStyle = 'rgba(239, 106, 76, .7)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(noiseStartX, 8);
    ctx.lineTo(noiseStartX, height - 8);
    ctx.moveTo(noiseEndX, 8);
    ctx.lineTo(noiseEndX, height - 8);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#B9533A';
    ctx.font = '600 10px -apple-system, "PingFang SC", sans-serif';
    const label = measurement.noiseMs + 'ms 气流';
    const labelX = clamp((noiseStartX + noiseEndX) / 2 - 22, 8, width - 64);
    ctx.fillText(label, labelX, 13);
  }
  if (options.showEnd !== false) {
    ctx.fillStyle = 'rgba(19, 49, 59, .42)';
    ctx.font = '500 10px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('时间 →', width - 50, height - 7);
  }
}

export function drawToneContour(canvas, tone, options = {}) {
  if (!canvas || !tone?.contour?.length) return;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(220, rect.width || 320);
  const height = options.height || 86;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, width - 1, height - 1, 12);
    ctx.fillStyle = '#F8F2E5';
    ctx.fill();
  } else {
    ctx.fillStyle = '#F8F2E5';
    ctx.fillRect(0, 0, width, height);
  }
  const values = tone.contour.map((point) => point.st);
  const min = Math.min(-3, ...values) - 0.5;
  const max = Math.max(3, ...values) + 0.5;
  const pad = 12;
  const xFor = (t) => pad + t * (width - pad * 2);
  const yFor = (value) => pad + ((max - value) / (max - min)) * (height - pad * 2);
  ctx.strokeStyle = 'rgba(12, 91, 86, .12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const y = pad + ((height - pad * 2) / 2) * i;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
  }
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(12, 107, 99, .26)');
  gradient.addColorStop(1, 'rgba(12, 107, 99, 0)');
  ctx.beginPath();
  tone.contour.forEach((point, index) => {
    const x = xFor(point.t);
    const y = yFor(point.st);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  const last = tone.contour[tone.contour.length - 1];
  ctx.lineTo(xFor(last.t), height - pad);
  ctx.lineTo(xFor(0), height - pad);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.beginPath();
  tone.contour.forEach((point, index) => {
    const x = xFor(point.t);
    const y = yFor(point.st);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#0C6B63';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.fillStyle = '#0C6B63';
  const lastPoint = tone.contour[tone.contour.length - 1];
  ctx.beginPath();
  ctx.arc(xFor(lastPoint.t), yFor(lastPoint.st), 3.2, 0, Math.PI * 2);
  ctx.fill();
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function formatMs(value) {
  return Math.max(0, Math.round(value || 0)) + ' ms';
}

export function formatScore(value) {
  return value === null || value === undefined ? '--' : Math.round(value);
}

export function renderChips(initials, current, hrefBuilder, className = '') {
  return '<div class="chip-row ' + className + '">' + initials.map((initial) => {
    const active = initial === current;
    return '<a class="filter-chip ' + (active ? 'is-active' : '') + '" href="' + hrefBuilder(initial) + '" aria-current="' + (active ? 'page' : 'false') + '">' + initial + '</a>';
  }).join('') + '</div>';
}

export function statusIcon(ok) {
  return ok ? icon('check', 16) : icon('x', 16);
}

export function toast(message, options = {}) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const node = document.createElement('div');
  node.className = 'toast ' + (options.type || 'info');
  node.innerHTML = '<span class="toast-dot"></span><span>' + message + '</span>';
  while (region.children.length >= 3) region.firstElementChild?.remove();
  region.appendChild(node);
  requestAnimationFrame(() => node.classList.add('is-show'));
  window.setTimeout(() => {
    node.classList.remove('is-show');
    window.setTimeout(() => node.remove(), 260);
  }, options.duration || 2600);
}

export function confirmDanger(options = {}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    overlay.innerHTML = '<div class="confirm-card" role="dialog" aria-modal="true" aria-labelledby="confirm-title">' +
      '<div class="confirm-mark">' + icon('trash', 24) + '</div>' +
      '<span class="kicker">危险操作</span>' +
      '<h2 id="confirm-title">' + escapeHTML(options.title || '确定要删除吗？') + '</h2>' +
      '<p class="confirm-message">' + escapeHTML(options.message || '这个操作无法撤销。') + '</p>' +
      (options.detail ? '<p class="confirm-detail">' + escapeHTML(options.detail) + '</p>' : '') +
      (options.requireCheckbox ? '<label class="confirm-check"><input type="checkbox" data-confirm-check> <span>' + escapeHTML(options.requireCheckbox) + '</span></label>' : '') +
      (options.requireText ? '<label class="confirm-type"><span>请输入“' + escapeHTML(options.requireText) + '”确认</span><input type="text" data-confirm-text autocomplete="off" spellcheck="false" placeholder="' + escapeHTML(options.requireText) + '"></label>' : '') +
      '<div class="confirm-actions"><button class="btn btn-ghost" data-confirm-cancel>' + escapeHTML(options.cancelLabel || '取消') + '</button><button class="btn btn-danger" data-confirm-ok disabled>' + escapeHTML(options.confirmLabel || '确认删除') + '</button></div>' +
      '</div>';
    document.body.appendChild(overlay);
    const check = overlay.querySelector('[data-confirm-check]');
    const text = overlay.querySelector('[data-confirm-text]');
    const ok = overlay.querySelector('[data-confirm-ok]');
    const cancel = overlay.querySelector('[data-confirm-cancel]');
    const update = () => {
      const checkOk = !check || check.checked;
      const textOk = !text || text.value.trim() === options.requireText;
      ok.disabled = !(checkOk && textOk);
    };
    check?.addEventListener('change', update);
    text?.addEventListener('input', update);
    const close = (result) => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close(false);
    };
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) close(false);
    });
    cancel.addEventListener('click', () => close(false));
    ok.addEventListener('click', () => close(true));
    update();
    window.setTimeout(() => (text || cancel).focus(), 20);
  });
}


export function floatingNext(label, onClick) {
  const wrap = document.createElement('div');
  wrap.className = 'floating-next-mobile';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary floating-next-button';
  button.setAttribute('aria-label', label);
  button.innerHTML = icon('arrow', 18) + '<span>' + escapeHTML(label) + '</span>';
  button.addEventListener('click', () => {
    wrap.remove();
    onClick();
  });
  wrap.appendChild(button);
  document.body.appendChild(wrap);
  return () => wrap.remove();
}

