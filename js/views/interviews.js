import { icon } from '../ui/icons.js';
import { computeAnalytics } from '../engine/analytics.js';
import { toast } from '../ui/toast.js';

export function renderInterviews(container, { store, state }) {
  const stats = computeAnalytics(state);
  const checklist = state.interviews.checklist;
  const doneCount = checklist.filter((c) => c.done).length;
  const avgPrep = Math.round(checklist.reduce((s, c) => s + (c.progress || 0), 0) / Math.max(1, checklist.length));

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Interview & Placement War Room</h1>
        <p class="page-subtitle">Track Resume, LinkedIn, Portfolio, Contests, Mock Interviews, Core CS, HR, and Company-specific targets.</p>
      </div>
      <div class="flex gap-2">
        <span class="badge badge-green">Internship: ${stats.internshipReadiness}%</span>
        <span class="badge badge-sky">Placement: ${stats.placementReadiness}%</span>
      </div>
    </div>

    <div class="grid grid-3 mb-4">
      <div class="stat-card"><div class="stat-top"><span>Checklist Progress</span>${icon('check', 14)}</div><div class="stat-value">${doneCount}/${checklist.length}</div><div class="progress progress-sm mt-1"><div class="progress-fill green" style="width:${avgPrep}%"></div></div></div>
      <div class="stat-card"><div class="stat-top"><span>Target Companies</span>${icon('briefcase', 14)}</div><div class="stat-value">${state.interviews.companies.length}</div><div class="stat-meta">Top Product · Service · Big Tech</div></div>
      <div class="stat-card"><div class="stat-top"><span>Contests Logged</span>${icon('award', 14)}</div><div class="stat-value">${state.interviews.contests.length}</div><div class="stat-meta">Weekly & biweekly cadence</div></div>
    </div>

    <div class="grid grid-dash-asymmetric mb-4">
      <!-- Readiness Checklist -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('target', 15)} Core Readiness Checklist</h2>
          <span class="badge">${avgPrep}% avg</span>
        </div>
        <div class="flex-col gap-2">
          ${checklist
            .map(
              (item) => `<div class="task-row" style="align-items:flex-start;">
            <button class="check-btn ${item.done ? 'done' : ''}" data-ic-toggle="${item.id}" style="margin-top:2px;">${item.done ? icon('check', 11) : ''}</button>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2 wrap">
                <span class="task-title ${item.done ? 'done' : ''}">${item.label}</span>
                <span class="badge" style="font-size:10px;">${item.category}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${item.notes}</div>
              <div class="flex items-center gap-2 mt-2">
                <input type="range" min="0" max="100" value="${item.progress}" data-ic-range="${item.id}" style="flex:1;accent-color:var(--accent);" />
                <span class="mono" style="font-size:11px;width:32px;text-align:right;">${item.progress}%</span>
              </div>
            </div>
          </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- Company Prep & Contests -->
      <div class="flex-col gap-4">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${icon('briefcase', 15)} Company-Specific Prep</h2>
            <button class="btn btn-ghost btn-sm" id="co-add-toggle">${icon('plus', 13)} Add</button>
          </div>
          <form id="co-add-form" class="flex-col gap-2 mb-3" style="display:none;">
            <div class="flex gap-2">
              <input class="input" id="co-name" placeholder="Company name" required />
              <select class="select" id="co-tier" style="width:130px;"><option>Top Product</option><option>Top Tech</option><option>Product</option><option>Service</option></select>
            </div>
            <div class="flex gap-2">
              <input class="input" id="co-focus" placeholder="Focus (e.g., DSA + Spring Boot)" required />
              <button class="btn btn-primary btn-sm" type="submit">Add</button>
            </div>
          </form>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Company</th><th>Tier</th><th>Focus</th><th>Ready</th></tr></thead>
              <tbody>
                ${state.interviews.companies.length
                  ? state.interviews.companies
                  .map(
                    (c) => `<tr>
                  <td><strong style="color:var(--text);">${c.name}</strong><div style="font-size:10.5px;color:var(--text-faint);">${c.stage}</div></td>
                  <td><span class="badge">${c.tier}</span></td>
                  <td style="color:var(--text-secondary);font-size:12px;">${c.focus}</td>
                  <td class="mono" style="font-weight:600;color:${c.readiness >= 60 ? 'var(--green)' : c.readiness >= 40 ? 'var(--amber)' : 'var(--text-secondary)'};">${c.readiness}%</td>
                </tr>`
                  )
                  .join('')
                  : `<tr><td colspan="4" class="empty-state" style="padding:18px;">No target companies added yet. Click <strong>Add</strong> above.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${icon('award', 15)} Coding Contests & Mocks</h2>
            <button class="btn btn-ghost btn-sm" id="ct-add-toggle">${icon('plus', 13)} Log</button>
          </div>
          <form id="ct-add-form" class="flex-col gap-2 mb-3" style="display:none;">
            <div class="flex gap-2">
              <input class="input" id="ct-name" placeholder="Contest or Mock name" required />
              <input class="input" id="ct-solved" placeholder="3 / 4" style="width:84px;" required />
            </div>
            <div class="flex gap-2">
              <input class="input" id="ct-note" placeholder="Key takeaway / weak pattern" />
              <button class="btn btn-primary btn-sm" type="submit">Save</button>
            </div>
          </form>
          <div class="flex-col gap-2">
            ${state.interviews.contests.length
              ? state.interviews.contests
              .map(
                (ct) => `<div class="card card-compact" style="background:var(--surface-inset);">
              <div class="flex items-center justify-between mb-1">
                <strong style="font-size:12.5px;">${ct.name}</strong>
                <span class="badge badge-accent mono">${ct.solved}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-muted);">${ct.platform}${ct.rank ? ` · Rank ${ct.rank}` : ''} · ${ct.note}</div>
            </div>`
              )
              .join('')
              : `<div class="empty-state" style="padding:18px;">No contests or mocks logged yet.</div>`}
          </div>
        </div>
      </div>
    </div>
  </div>`;

  container.querySelectorAll('[data-ic-toggle]').forEach((b) => {
    b.onclick = () => {
      store.update((s) => {
        const it = s.interviews.checklist.find((x) => x.id === b.dataset.icToggle);
        if (!it) return;
        it.done = !it.done;
        if (it.done) it.progress = 100;
      });
    };
  });
  container.querySelectorAll('[data-ic-range]').forEach((r) => {
    r.onchange = () => {
      store.update((s) => {
        const it = s.interviews.checklist.find((x) => x.id === r.dataset.icRange);
        if (!it) return;
        it.progress = parseInt(r.value, 10);
        it.done = it.progress === 100;
      });
    };
  });

  const coForm = container.querySelector('#co-add-form');
  container.querySelector('#co-add-toggle').onclick = () => { coForm.style.display = coForm.style.display === 'none' ? 'flex' : 'none'; };
  coForm.onsubmit = (e) => {
    e.preventDefault();
    store.update((s) => {
      s.interviews.companies.unshift({
        id: 'co-' + Date.now(),
        name: container.querySelector('#co-name').value.trim(),
        tier: container.querySelector('#co-tier').value,
        stage: 'Targeting',
        focus: container.querySelector('#co-focus').value.trim(),
        readiness: Math.max(25, stats.internshipReadiness - 5)
      });
    });
    toast('Target company added.', 'success');
  };

  const ctForm = container.querySelector('#ct-add-form');
  container.querySelector('#ct-add-toggle').onclick = () => { ctForm.style.display = ctForm.style.display === 'none' ? 'flex' : 'none'; };
  ctForm.onsubmit = (e) => {
    e.preventDefault();
    store.update((s) => {
      s.interviews.contests.unshift({
        id: 'ct-' + Date.now(),
        platform: 'LeetCode',
        name: container.querySelector('#ct-name').value.trim(),
        solved: container.querySelector('#ct-solved').value.trim(),
        rank: '',
        note: container.querySelector('#ct-note').value.trim() || 'Logged session.'
      });
    });
    toast('Contest logged.', 'success');
  };
}
