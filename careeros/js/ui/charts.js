// Crisp SVG Data Visualizations — Area/Line Trends, Bar Charts, Donut/Pie, Radial Rings, and GitHub-style Heatmap
import { isoDateOffset } from '../data/seeds.js';

export function renderAreaChart(series, { key = 'hours', height = 190, color = '#6366f1', unit = 'h' } = {}) {
  const w = 560;
  const h = height;
  const padL = 32, padR = 14, padT = 16, padB = 28;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const vals = series.map((s) => Number(s[key] || 0));
  const maxVal = Math.max(1, ...vals) * 1.15;

  const pts = series.map((s, i) => {
    const x = padL + (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
    const y = padT + innerH - (Number(s[key] || 0) / maxVal) * innerH;
    return { x, y, label: s.label, val: s[key] || 0 };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${padT + innerH} L${pts[0].x.toFixed(1)},${padT + innerH} Z`;
  const gradId = `grad-${key}-${Math.random().toString(36).slice(2, 7)}`;

  const gridLines = [0, 0.5, 1].map((f) => {
    const y = padT + innerH - f * innerH;
    const v = Math.round(maxVal * f * 10) / 10;
    return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border-subtle)" stroke-dasharray="3 3" />
      <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--text-faint)" font-family="var(--font-mono)">${v}${unit}</text>`;
  }).join('');

  const xLabels = pts
    .filter((_, i) => series.length <= 8 || i % 2 === 0 || i === series.length - 1)
    .map((p) => `<text x="${p.x}" y="${h - 8}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${p.label}</text>`)
    .join('');

  const dots = pts
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.4" fill="var(--surface)" stroke="${color}" stroke-width="2"><title>${p.label}: ${p.val}${unit}</title></circle>`)
    .join('');

  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${height}px;display:block;" role="img" aria-label="Trend chart">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity="0.32" />
        <stop offset="100%" stop-color="${color}" stop-opacity="0" />
      </linearGradient>
    </defs>
    ${gridLines}
    <path d="${areaPath}" fill="url(#${gradId})" />
    <path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    ${dots}
    ${xLabels}
  </svg>`;
}

export function renderBarChart(items, { height = 190, color = '#10b981', unit = '' } = {}) {
  const w = 520;
  const h = height;
  const padL = 28, padR = 12, padT = 14, padB = 30;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const maxVal = Math.max(1, ...items.map((x) => x.value)) * 1.15;
  const slot = innerW / Math.max(1, items.length);
  const bw = Math.min(34, slot * 0.56);

  const bars = items
    .map((it, i) => {
      const barH = Math.max(2, (it.value / maxVal) * innerH);
      const x = padL + i * slot + (slot - bw) / 2;
      const y = padT + innerH - barH;
      const c = it.color || color;
      return `<g>
        <rect x="${x}" y="${y}" width="${bw}" height="${barH}" rx="4" fill="${c}" opacity="0.9">
          <title>${it.label}: ${it.value}${unit}</title>
        </rect>
        <text x="${x + bw / 2}" y="${h - 9}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${it.label}</text>
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${height}px;display:block;" role="img" aria-label="Bar chart">
    <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--border)" />
    ${bars}
  </svg>`;
}

export function renderDonutChart(segments, { size = 156, centerLabel = '', centerSub = '' } = {}) {
  const r = 56;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const total = Math.max(0.001, segments.reduce((s, seg) => s + seg.value, 0));
  let offset = 0;

  const slices = segments
    .filter((s) => s.value > 0)
    .map((seg) => {
      const len = (seg.value / total) * circ;
      const dash = `${Math.max(1, len - 2)} ${circ}`;
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="15" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${seg.label}: ${seg.value}</title></circle>`;
      offset += len;
      return el;
    })
    .join('');

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex-shrink:0;" role="img" aria-label="Distribution chart">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-active)" stroke-width="15" />
    ${slices}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="19" font-weight="600" fill="var(--text)" font-family="var(--font-mono)">${centerLabel}</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${centerSub}</text>
  </svg>`;
}

export function renderRadialGauge(pct, { size = 104, color = '#6366f1', label = '' } = {}) {
  const r = size / 2 - 9;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  const dash = `${(clamped / 100) * circ} ${circ}`;
  return `<div class="flex-col items-center gap-1">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-active)" stroke-width="8" />
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dasharray .45s ease;" />
      <text x="${size / 2}" y="${size / 2 + 5}" text-anchor="middle" font-size="18" font-weight="600" fill="var(--text)" font-family="var(--font-mono)">${clamped}%</text>
    </svg>
    ${label ? `<span style="font-size:11.5px;color:var(--text-secondary);font-weight:500;">${label}</span>` : ''}
  </div>`;
}

export function renderHeatmap(studyHistory, days = 160) {
  const cells = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = isoDateOffset(-i);
    const entry = studyHistory[d];
    const hrs = entry?.hours || 0;
    const lvl = hrs === 0 ? 0 : hrs < 1.2 ? 1 : hrs < 2.5 ? 2 : hrs < 4.2 ? 3 : 4;
    const title = `${d}: ${hrs}h study · ${entry?.dsa || 0} DSA · ${entry?.gym ? 'Gym ✓' : 'No gym'}`;
    cells.push(`<div class="heat-cell" data-level="${lvl}" title="${title}" data-date="${d}"></div>`);
  }
  return `<div class="heatmap-wrap">
    <div class="heatmap-grid">${cells.join('')}</div>
    <div class="flex items-center justify-end gap-2 mt-2" style="font-size:11px;color:var(--text-faint);">
      <span>Less</span>
      <span class="heat-cell" data-level="0" style="cursor:default"></span>
      <span class="heat-cell" data-level="1" style="cursor:default"></span>
      <span class="heat-cell" data-level="2" style="cursor:default"></span>
      <span class="heat-cell" data-level="3" style="cursor:default"></span>
      <span class="heat-cell" data-level="4" style="cursor:default"></span>
      <span>More</span>
    </div>
  </div>`;
}
