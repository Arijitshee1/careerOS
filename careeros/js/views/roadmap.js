import { icon } from '../ui/icons.js';
import { PHASES, getPhaseById } from '../data/roadmap.js';
import { applyRoadmapScenario } from '../engine/adaptive.js';
import { toast } from '../ui/toast.js';

let expandedPhases = new Set(['p2', 'p3', 'p4']);
let statusFilter = 'all';
let searchText = '';

function statusMeta(st) {
  switch (st) {
    case 'completed': return { cls: 'badge-green', label: 'Completed' };
    case 'in_progress': return { cls: 'badge-accent', label: 'In Progress' };
    case 'rescheduled': return { cls: 'badge-amber', label: 'Rescheduled' };
    case 'skipped': return { cls: 'badge-red', label: 'Skipped' };
    case 'locked': return { cls: '', label: 'Locked' };
    default: return { cls: '', label: 'Planned' };
  }
}

export function renderRoadmap(container, { store, state, params }) {
  if (params?.phaseId) expandedPhases.add(params.phaseId);

  const totalDone = state.topics.filter((t) => t.status === 'completed').length;
  const totalPct = Math.round((totalDone / Math.max(1, state.topics.length)) * 100);
  const reschedCount = state.topics.filter((t) => t.status === 'rescheduled' || t.status === 'skipped').length;

  const q = searchText.trim().toLowerCase();
  const phaseHtml = PHASES.map((phase) => {
    const allTopics = state.topics.filter((t) => t.phaseId === phase.id);
    const done = allTopics.filter((t) => t.status === 'completed').length;
    const pct = Math.round((done / Math.max(1, allTopics.length)) * 100);
    const filtered = allTopics.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (q && !`${t.title} ${(t.aliases || []).join(' ')} ${phase.title}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if ((statusFilter !== 'all' || q) && filtered.length === 0) return '';
    const isOpen = expandedPhases.has(phase.id) || Boolean(q) || statusFilter !== 'all';

    return `<div class="phase-card">
      <button class="phase-head" data-phase-toggle="${phase.id}">
        <div class="flex items-center gap-3 min-w-0">
          <div class="phase-num" style="color:${phase.color};border-color:${phase.color}44;background:${phase.color}18;">0${phase.num}</div>
          <div class="min-w-0">
            <div class="flex items-center gap-2 wrap">
              <strong style="font-size:14.5px;letter-spacing:-0.015em;">Phase ${phase.num} — ${phase.title}</strong>
              <span class="badge">${done}/${allTopics.length}</span>
              <span class="hide-sm" style="font-size:11.5px;color:var(--text-faint);">~${phase.targetWeeks}w target</span>
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${phase.description}</div>
          </div>
        </div>
        <div class="flex items-center gap-3" style="flex-shrink:0;">
          <div class="hide-sm" style="width:110px;">
            <div class="flex justify-between" style="font-size:10.5px;color:var(--text-muted);margin-bottom:4px;"><span>Progress</span><span class="mono">${pct}%</span></div>
            <div class="progress progress-sm"><div class="progress-fill" style="width:${pct}%;background:${phase.color};"></div></div>
          </div>
          <span style="color:var(--text-muted);">${icon(isOpen ? 'chevronDown' : 'chevronRight', 16)}</span>
        </div>
      </button>
      ${isOpen
        ? `<div class="phase-body">
          ${filtered
            .map((tp) => {
              const sm = statusMeta(tp.status);
              return `<div class="topic-row" data-open-topic="${tp.id}">
                <button class="check-btn ${tp.status === 'completed' ? 'done' : tp.status === 'skipped' ? 'skipped' : ''}" data-quick-toggle="${tp.id}" title="Toggle complete">
                  ${tp.status === 'completed' ? icon('check', 11) : tp.status === 'skipped' ? '!' : ''}
                </button>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 wrap">
                    <span class="task-title ${tp.status === 'completed' ? 'done' : ''}">${tp.title}</span>
                    ${tp.priority === 'critical' ? `<span class="badge badge-accent" style="padding:0 6px;font-size:10px;">Critical</span>` : ''}
                    ${tp.adjustmentReason ? `<span title="${tp.adjustmentReason}" style="color:var(--amber);display:inline-flex;">${icon('sparkles', 12)}</span>` : ''}
                  </div>
                  ${tp.adjustmentReason ? `<div style="font-size:11px;color:var(--amber);margin-top:1px;">AI: ${tp.adjustmentReason}</div>` : ''}
                </div>
                <span class="badge ${sm.cls}">${sm.label}</span>
                <span class="topic-hide-sm mono" style="font-size:11.5px;color:var(--text-muted);">${tp.hours}h</span>
                <span class="topic-hide-sm" style="font-size:11.5px;color:var(--text-faint);text-transform:capitalize;">${tp.difficulty}</span>
              </div>`;
            })
            .join('')}
        </div>`
        : ''}
    </div>`;
  }).join('');

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Adaptive Learning Roadmap</h1>
        <p class="page-subtitle">Beginner → Industry-ready Java Full Stack, DSA, System Design & Agentic AI · <strong class="mono" style="color:var(--text);">${totalDone}/${state.topics.length}</strong> topics (${totalPct}%)</p>
      </div>
      <div class="flex items-center gap-2 wrap">
        <button class="btn btn-secondary btn-sm" data-scenario="exam_week">${icon('shield', 13)} Simulate Exam Week</button>
        <button class="btn btn-secondary btn-sm" data-scenario="recovery_3day">${icon('rotateCcw', 13)} 3-Day Skip Recovery</button>
        <button class="btn btn-accent btn-sm" data-scenario="fast_track">${icon('zap', 13)} Fast-Track Early Week</button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card card-compact mb-4 flex items-center justify-between wrap gap-3">
      <div class="flex items-center gap-2 flex-1" style="min-width:220px;max-width:360px;">
        <span style="color:var(--text-muted);display:grid;place-items:center;">${icon('search', 15)}</span>
        <input class="input" id="rm-search" placeholder="Filter topics (e.g., HashMap, Kafka, RAG, JWT)..." value="${searchText}" style="padding:6px 10px;" />
      </div>
      <div class="tabs">
        ${[
          ['all', 'All'],
          ['in_progress', 'In Progress'],
          ['rescheduled', `Adjusted (${reschedCount})`],
          ['planned', 'Planned'],
          ['completed', 'Completed']
        ]
          .map(([id, label]) => `<button class="tab-btn ${statusFilter === id ? 'active' : ''}" data-rm-filter="${id}">${label}</button>`)
          .join('')}
      </div>
    </div>

    <!-- Phases -->
    <div class="flex-col gap-3 mb-5">${phaseHtml || `<div class="card empty-state">No topics match your current filter.</div>`}</div>

    <!-- AI Adjustment Audit Log -->
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('gitBranch', 15)} AI Roadmap Adjustment Audit Log</h2>
        <div class="flex items-center gap-2">
          <span class="badge badge-accent">${state.adjustmentLog.length} ${state.adjustmentLog.length === 1 ? 'adaptation' : 'adaptations'}</span>
          ${state.adjustmentLog.length ? `<button class="btn btn-ghost btn-sm" id="rm-clear-log">Clear Log</button>` : ''}
        </div>
      </div>
      <div class="diff-box">
        ${state.adjustmentLog.length
          ? state.adjustmentLog.slice(0, 8).map((log) => `<div class="diff-row move">
            <span class="diff-sig" style="color:var(--accent);background:var(--accent-soft);">${log.date}</span>
            <div class="min-w-0">
              <div style="font-weight:500;color:var(--text);">${log.summary}</div>
              <div style="font-size:11px;color:var(--text-muted);">Trigger: ${log.trigger}</div>
            </div>
          </div>`).join('')
          : `<div class="diff-row"><span style="color:var(--text-muted);">No roadmap adjustments yet. Write your Day 1 journal in English or Hinglish to see live AI optimizations here.</span></div>`}
      </div>
    </div>
  </div>`;

  // Wire accordion
  container.querySelectorAll('[data-phase-toggle]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.phaseToggle;
      if (expandedPhases.has(id)) expandedPhases.delete(id);
      else expandedPhases.add(id);
      renderRoadmap(container, { store, state, params: null });
    };
  });

  // Search
  const sInput = container.querySelector('#rm-search');
  sInput.addEventListener('input', (e) => {
    searchText = e.target.value;
    renderRoadmap(container, { store, state, params: null });
    const next = container.querySelector('#rm-search');
    if (next) { next.focus(); next.setSelectionRange(searchText.length, searchText.length); }
  });

  // Filter tabs
  container.querySelectorAll('[data-rm-filter]').forEach((btn) => {
    btn.onclick = () => {
      statusFilter = btn.dataset.rmFilter;
      renderRoadmap(container, { store, state, params: null });
    };
  });

  // Quick toggle complete
  container.querySelectorAll('[data-quick-toggle]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.quickToggle;
      store.update((s) => {
        const tp = s.topics.find((t) => t.id === id);
        if (!tp) return;
        tp.status = tp.status === 'completed' ? 'planned' : 'completed';
        tp.mastery = tp.status === 'completed' ? 90 : 0;
        if (tp.status === 'completed') {
          tp.adjustmentReason = 'Manually completed — checking downstream unlocks';
          s.topics.filter((c) => c.prereqs.includes(tp.id) && c.status === 'planned').forEach((child) => {
            if (child.prereqs.every((pid) => s.topics.find((x) => x.id === pid)?.status === 'completed')) {
              child.status = 'in_progress';
              child.adjustmentReason = `Unlocked after completing ${tp.title}`;
            }
          });
        }
      });
    };
  });

  // Clear audit log
  const clearLogBtn = container.querySelector('#rm-clear-log');
  if (clearLogBtn) {
    clearLogBtn.onclick = () => {
      store.update((s) => { s.adjustmentLog = []; });
      toast('Audit log cleared.', 'info');
    };
  }

  // Scenario buttons
  container.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.onclick = () => {
      let msg = '';
      store.update((s) => { msg = applyRoadmapScenario(s, btn.dataset.scenario); });
      toast(msg, 'success', 'Roadmap Re-optimized');
    };
  });

  // Topic drawer
  container.querySelectorAll('[data-open-topic]').forEach((row) => {
    row.onclick = () => openTopicDrawer(row.dataset.openTopic, store);
  });

  if (params?.topicId) {
    setTimeout(() => openTopicDrawer(params.topicId, store), 40);
  }
}

export function openTopicDrawer(topicId, store) {
  const root = document.getElementById('drawer-root');
  if (!root) return;

  const draw = () => {
    const state = store.getState();
    const tp = state.topics.find((x) => x.id === topicId);
    if (!tp) return;
    const phase = getPhaseById(tp.phaseId);
    const prereqNames = (tp.prereqs || []).map((pid) => state.topics.find((x) => x.id === pid)?.title).filter(Boolean);

    root.setAttribute('aria-hidden', 'false');
    root.innerHTML = `<div class="drawer-backdrop" id="topic-drawer-bg">
      <div class="drawer-panel" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-3 mb-4">
          <div>
            <span class="badge mb-2" style="color:${phase?.color};border-color:${phase?.color}55;background:${phase?.color}18;">Phase ${phase?.num} · ${phase?.short}</span>
            <h2 style="margin:0;font-size:20px;letter-spacing:-0.02em;">${tp.title}</h2>
          </div>
          <button class="btn btn-ghost btn-icon" id="td-close" aria-label="Close topic drawer">${icon('x', 17)}</button>
        </div>

        ${tp.adjustmentReason ? `<div class="mb-4" style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--amber-soft);border:1px solid var(--amber-border);font-size:12px;color:var(--text);">
          <strong>${icon('sparkles', 12)} AI Adjustment Note:</strong> ${tp.adjustmentReason}
        </div>` : ''}

        <div class="grid grid-2 gap-3 mb-4">
          <div>
            <label class="field-label">Status</label>
            <select class="select" id="td-status">
              ${['planned', 'in_progress', 'completed', 'rescheduled', 'skipped'].map((st) => `<option value="${st}" ${tp.status === st ? 'selected' : ''}>${st.replace('_', ' ')}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label">Priority</label>
            <select class="select" id="td-priority">
              ${['critical', 'core', 'bonus'].map((pr) => `<option value="${pr}" ${tp.priority === pr ? 'selected' : ''}>${pr}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="mb-4">
          <div class="flex justify-between mb-1"><label class="field-label" style="margin:0;">Mastery Level</label><span class="mono" style="font-size:12px;" id="td-mastery-val">${tp.mastery}%</span></div>
          <input type="range" min="0" max="100" value="${tp.mastery}" id="td-mastery" style="width:100%;accent-color:var(--accent);" />
        </div>

        <div class="grid grid-2 gap-3 mb-4">
          <div class="card card-compact"><div class="section-label">Estimated</div><div class="mono" style="font-size:18px;font-weight:600;margin-top:2px;">${tp.hours}h</div></div>
          <div class="card card-compact"><div class="section-label">Logged</div><div class="mono" style="font-size:18px;font-weight:600;margin-top:2px;">${tp.actualHours}h</div></div>
        </div>

        ${prereqNames.length ? `<div class="mb-4"><div class="field-label">Prerequisites</div><div class="chip-row">${prereqNames.map((n) => `<span class="badge">${n}</span>`).join('')}</div></div>` : ''}

        <div class="mb-4">
          <label class="field-label">Topic Notes & Takeaways</label>
          <textarea class="textarea" id="td-notes" rows="3" placeholder="Capture key patterns, edge cases, or interview gotchas...">${tp.notes || ''}</textarea>
        </div>

        <div class="divider"></div>
        <div class="flex items-center justify-between mb-2">
          <div class="field-label" style="margin:0;">Learning Resources (${(tp.resources || []).length})</div>
        </div>
        <div class="flex-col gap-2 mb-3">
          ${(tp.resources || []).map((r) => `<a href="${r.url}" target="_blank" rel="noopener noreferrer" class="card card-compact card-hover flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div style="font-weight:500;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
              <div style="font-size:11px;color:var(--text-muted);">${r.type}</div>
            </div>
            <span style="color:var(--text-muted);">${icon('external', 13)}</span>
          </a>`).join('') || `<div style="font-size:12px;color:var(--text-faint);">No resources attached yet — add one below.</div>`}
        </div>

        <form id="td-add-res" class="flex-col gap-2">
          <div class="flex gap-2">
            <select class="select" id="td-res-type" style="width:125px;">
              <option>YouTube</option><option>Documentation</option><option>Book</option><option>Article</option><option>Practice</option><option>Interview Questions</option><option>Cheat Sheet</option>
            </select>
            <input class="input" id="td-res-title" placeholder="Resource title" required />
          </div>
          <div class="flex gap-2">
            <input class="input" id="td-res-url" type="url" placeholder="https://..." required />
            <button class="btn btn-secondary btn-sm" type="submit">Attach</button>
          </div>
        </form>
      </div>
    </div>`;

    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const close = () => {
      document.removeEventListener('keydown', onKey);
      root.innerHTML = '';
      root.setAttribute('aria-hidden', 'true');
    };
    document.addEventListener('keydown', onKey);
    root.querySelector('#td-close').onclick = close;
    root.querySelector('#topic-drawer-bg').onclick = (e) => { if (e.target.id === 'topic-drawer-bg') close(); };
    root.querySelector('#td-status').onchange = (e) => store.update((s) => { s.topics.find((x) => x.id === topicId).status = e.target.value; });
    root.querySelector('#td-priority').onchange = (e) => store.update((s) => { s.topics.find((x) => x.id === topicId).priority = e.target.value; });
    root.querySelector('#td-mastery').oninput = (e) => {
      root.querySelector('#td-mastery-val').textContent = `${e.target.value}%`;
    };
    root.querySelector('#td-mastery').onchange = (e) => store.update((s) => { s.topics.find((x) => x.id === topicId).mastery = parseInt(e.target.value, 10); });
    root.querySelector('#td-notes').onchange = (e) => store.update((s) => { s.topics.find((x) => x.id === topicId).notes = e.target.value; });
    root.querySelector('#td-add-res').onsubmit = (e) => {
      e.preventDefault();
      const type = root.querySelector('#td-res-type').value;
      const title = root.querySelector('#td-res-title').value.trim();
      const url = root.querySelector('#td-res-url').value.trim();
      store.update((s) => {
        const target = s.topics.find((x) => x.id === topicId);
        target.resources = [...(target.resources || []), { id: 'r-' + Date.now(), type, title, url }];
      });
      toast('Resource attached to topic.', 'success');
      draw();
    };
  };

  draw();
}
