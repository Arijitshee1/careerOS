import { icon } from '../ui/icons.js';
import { DAY_MODES, generateRoutine } from '../engine/routine.js';
import { toast } from '../ui/toast.js';

let previewMode = null;

export function renderRoutine(container, { store, state }) {
  const mode = previewMode || state.dayMode || 'weekday';
  const routine = generateRoutine(state, mode);
  const meta = DAY_MODES.find((m) => m.id === mode);
  const isActiveMode = mode === state.dayMode;

  const loadColor = routine.loadPct > 82 ? 'amber' : routine.loadPct < 55 ? 'green' : 'accent';

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Adaptive Daily Routine</h1>
        <p class="page-subtitle">Built around College <strong class="mono" style="color:var(--text);">${state.profile.collegeStart}–${state.profile.collegeEnd}</strong>, Academic Study <strong class="mono" style="color:var(--sky);">${state.profile.academicStart || '20:30'}–${state.profile.academicEnd || '21:30'} (${state.profile.academicHours ?? 1}h)</strong>, Gym <strong class="mono" style="color:var(--text);">${state.profile.gymHours}h</strong>, and Sleep <strong class="mono" style="color:var(--text);">${state.profile.sleepHours}h</strong>.</p>
      </div>
      <div class="flex items-center gap-2">
        ${!isActiveMode
          ? `<button class="btn btn-accent btn-sm" id="rt-set-active">${icon('check', 14)} Set as Today's Active Mode</button>`
          : `<span class="badge badge-green"><span class="badge-dot"></span>Active Mode Today</span>`}
      </div>
    </div>

    <!-- Mode Switcher Grid -->
    <div class="grid grid-3 mb-4">
      ${DAY_MODES.map(
        (m) => `<button class="card card-compact card-hover" data-rt-mode="${m.id}" style="text-align:left;border-color:${m.id === mode ? 'var(--accent)' : 'var(--border)'};background:${m.id === mode ? 'var(--accent-soft)' : 'var(--surface)'};">
        <div class="flex items-center justify-between mb-1">
          <strong style="font-size:13.5px;">${m.label}</strong>
          <span class="badge ${m.id === state.dayMode ? 'badge-green' : ''}" style="font-size:10px;">${m.id === state.dayMode ? 'Active' : m.badge}</span>
        </div>
        <div style="font-size:12px;color:var(--text-secondary);">${m.desc}</div>
      </button>`
      ).join('')}
    </div>

    <!-- Summary + 24h Allocation -->
    <div class="card mb-4">
      <div class="grid grid-2 gap-4 items-center">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="badge badge-accent">${meta.label} Protocol</span>
            <span class="badge">${routine.deepWorkHours}h Deep Work</span>
          </div>
          <p style="margin:0;font-size:13px;color:var(--text-secondary);line-height:1.55;">${routine.summary}</p>
        </div>
        <div>
          <div class="flex justify-between mb-2" style="font-size:12px;">
            <span style="color:var(--text-muted);">Cognitive Load Guard (never overload)</span>
            <strong class="mono">${routine.loadPct}%</strong>
          </div>
          <div class="progress progress-lg mb-3"><div class="progress-fill ${loadColor === 'accent' ? '' : loadColor}" style="width:${routine.loadPct}%"></div></div>
          <div class="alloc-bar mb-2">
            ${routine.allocation.map((a) => `<div class="alloc-seg" style="width:${(a.hours / 24) * 100}%;background:${a.color};" title="${a.label}: ${a.hours}h"></div>`).join('')}
          </div>
          <div class="flex wrap gap-3">
            ${routine.allocation.map((a) => `<span style="font-size:11.5px;color:var(--text-secondary);"><span style="display:inline-block;width:7px;height:7px;border-radius:2px;background:${a.color};margin-right:4px;"></span>${a.label} <strong class="mono" style="color:var(--text);">${a.hours}h</strong></span>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Focus Block Timeline -->
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('clock', 15)} Generated Schedule — ${meta.label}</h2>
        <span class="badge">Live Roadmap Topics Injected</span>
      </div>
      <div class="flex-col gap-2">
        ${routine.blocks
          .map(
            (b) => `<div class="timeline-block" style="border-left:3px solid ${b.color};">
          <div class="timeline-time">${b.time}</div>
          <div class="min-w-0">
            <div style="font-weight:600;font-size:13.5px;color:var(--text);">${b.title}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${b.detail}</div>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge" style="color:${b.color};border-color:${b.color}44;background:${b.color}14;">${b.type}</span>
            <span class="mono" style="font-size:11.5px;color:var(--text-faint);min-width:44px;text-align:right;">${b.duration >= 60 ? `${(b.duration / 60).toFixed(b.duration % 60 === 0 ? 0 : 1)}h` : `${b.duration}m`}</span>
          </div>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  container.querySelectorAll('[data-rt-mode]').forEach((btn) => {
    btn.onclick = () => {
      previewMode = btn.dataset.rtMode;
      renderRoutine(container, { store, state });
    };
  });

  const setBtn = container.querySelector('#rt-set-active');
  if (setBtn) {
    setBtn.onclick = () => {
      store.update((s) => { s.dayMode = mode; });
      previewMode = null;
      toast(`Switched CareerOS to ${meta.label} mode.`, 'success');
    };
  }
}
