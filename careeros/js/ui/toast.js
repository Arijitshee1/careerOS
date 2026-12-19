import { icon } from './icons.js';

export function toast(message, kind = 'info', title = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  const iconName = kind === 'success' ? 'check' : kind === 'warn' ? 'alert' : kind === 'error' ? 'x' : 'sparkles';
  const color = kind === 'success' ? 'var(--green)' : kind === 'warn' ? 'var(--amber)' : kind === 'error' ? 'var(--red)' : 'var(--accent)';
  el.innerHTML = `<span style="color:${color};margin-top:1px;flex-shrink:0;">${icon(iconName, 15)}</span>
    <div class="min-w-0 flex-1">
      ${title ? `<div style="font-weight:600;margin-bottom:2px;color:var(--text);">${title}</div>` : ''}
      <div style="color:var(--text-secondary);">${message}</div>
    </div>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all .2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3400);
}
