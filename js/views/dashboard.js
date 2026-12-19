import { icon } from '../ui/icons.js';
import { computeAnalytics } from '../engine/analytics.js';
import { generateRoutine, DAY_MODES } from '../engine/routine.js';
import { buildMentorBrief } from '../engine/mentor.js';
import { parseJournalEntry, buildRoadmapPatch, applyJournalPatch } from '../engine/adaptive.js';
import { isoDateOffset } from '../data/seeds.js';
import { toast } from '../ui/toast.js';

export function renderDashboard(container, { store, state, navigate, timerCtrl }) {
  const stats = computeAnalytics(state, 'weekly');
  const routine = generateRoutine(state);
  const brief = buildMentorBrief(state);
  const today = isoDateOffset(0);
  const todayTasks = state.tasks.filter((t) => t.date === today);
  const doneCount = todayTasks.filter((t) => t.done).length;
  const nextMilestone = state.topics.find((t) => t.status !== 'completed' && t.priority === 'critical') || state.topics.find((t) => t.status !== 'completed');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const tState = timerCtrl.getSnapshot();
  const pctRing = tState.totalSec ? Math.max(0, Math.min(100, (tState.remainingSec / tState.totalSec) * 100)) : 100;
  const r = 68;
  const circ = 2 * Math.PI * r;
  const dash = `${(pctRing / 100) * circ} ${circ}`;
  const mm = String(Math.floor(tState.remainingSec / 60)).padStart(2, '0');
  const ss = String(tState.remainingSec % 60).padStart(2, '0');

  const allocSegs = routine.allocation
    .map((a) => `<div class="alloc-seg" style="width:${(a.hours / 24) * 100}%;background:${a.color};" title="${a.label}: ${a.hours}h"></div>`)
    .join('');
  const allocLegend = routine.allocation
    .map((a) => `<span class="flex items-center gap-1" style="font-size:11.5px;color:var(--text-secondary);"><span style="width:7px;height:7px;border-radius:2px;background:${a.color};display:inline-block;"></span>${a.label} <strong class="mono" style="color:var(--text);font-weight:500;">${a.hours}h</strong></span>`)
    .join('');

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <div class="flex items-center gap-2 mb-2">
          <span class="badge badge-accent"><span class="badge-dot"></span>${dateLabel}</span>
          <span class="badge">${DAY_MODES.find((m) => m.id === state.dayMode)?.label || 'Weekday'} Mode</span>
        </div>
        <h1 class="page-title">${greeting}, ${state.profile.name}.</h1>
        <p class="page-subtitle">Today's goal: advance <strong style="color:var(--text);">${nextMilestone?.title || 'Core Engineering'}</strong> and protect ${routine.deepWorkHours}h of distraction-free Deep Work.</p>
      </div>
      <div class="flex items-center gap-2 wrap">
        <button class="btn btn-secondary btn-sm" id="dash-open-routine">${icon('clock', 14)} Switch Mode</button>
        <button class="btn btn-primary btn-sm" id="dash-open-journal">${icon('sparkles', 14)} Adaptive Journal</button>
      </div>
    </div>

    <!-- KPI Strip -->
    <div class="grid grid-4 mb-4">
      <div class="stat-card">
        <div class="stat-top"><span>Current Streak</span><span style="color:var(--amber);">${icon('flame', 15)}</span></div>
        <div class="stat-value">${stats.streak}<span style="font-size:14px;color:var(--text-muted);font-weight:500;"> days</span></div>
        <div class="stat-meta"><span class="delta-up">● Active</span> · Level ${stats.level} ${stats.levelTitle}</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span>Study Hours (7d)</span><span style="color:var(--accent);">${icon('clock', 15)}</span></div>
        <div class="stat-value">${stats.hoursLast7}<span style="font-size:14px;color:var(--text-muted);font-weight:500;">h</span></div>
        <div class="stat-meta">Today: <strong class="mono" style="color:var(--text);">${stats.todayHours}h</strong> · ${stats.todayDsa} DSA solved</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span>Roadmap Progress</span><span style="color:var(--green);">${icon('map', 15)}</span></div>
        <div class="stat-value">${stats.roadmapPct}<span style="font-size:14px;color:var(--text-muted);font-weight:500;">%</span></div>
        <div class="progress progress-sm mt-1"><div class="progress-fill gradient" style="width:${stats.roadmapPct}%"></div></div>
        <div class="stat-meta">${stats.completedTopics}/${stats.totalTopics} topics completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span>Internship Readiness</span><span style="color:var(--sky);">${icon('target', 15)}</span></div>
        <div class="stat-value">${stats.internshipReadiness}<span style="font-size:14px;color:var(--text-muted);font-weight:500;">%</span></div>
        <div class="stat-meta">Next: <strong style="color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${nextMilestone?.title || 'Spring Boot'}</strong></div>
      </div>
    </div>

    <!-- Main Asymmetric Row -->
    <div class="grid grid-dash-main mb-4">
      <!-- Today's Tasks + Time Allocation -->
      <div class="flex-col gap-4">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${icon('check', 15)} Today's Focus & Tasks</h2>
              <div class="card-subtitle mt-1">${doneCount} of ${todayTasks.length} completed · synced live with your Roadmap</div>
            </div>
            <button class="btn btn-ghost btn-sm" id="dash-add-task-toggle">${icon('plus', 14)} Add</button>
          </div>
          <form id="dash-add-task-form" class="flex gap-2 mb-3" style="display:none;">
            <input class="input" id="dash-new-task-input" placeholder="Add a focused task (e.g., Revise Binary Search template)..." required />
            <select class="select" id="dash-new-task-min" style="width:94px;">
              <option value="25">25m</option>
              <option value="45" selected>45m</option>
              <option value="60">60m</option>
              <option value="90">90m</option>
            </select>
            <button class="btn btn-primary btn-sm" type="submit">Add</button>
          </form>
          <div class="task-list">
            ${todayTasks.length
              ? todayTasks
                  .map(
                    (tk) => `<div class="task-row">
                  <button class="check-btn ${tk.done ? 'done' : tk.skipped ? 'skipped' : ''}" data-task-toggle="${tk.id}" aria-label="Toggle task">
                    ${tk.done ? icon('check', 11) : tk.skipped ? '!' : ''}
                  </button>
                  <div class="flex-1 min-w-0">
                    <div class="task-title ${tk.done ? 'done' : ''}">${tk.title}</div>
                    <div class="task-meta">
                      <span class="mono">${tk.minutes}m</span>
                      <span>·</span>
                      <span style="text-transform:capitalize;">${tk.type.replace('_', ' ')}</span>
                      ${tk.priority === 'high' ? `<span class="badge badge-accent" style="padding:0 6px;font-size:10px;">High</span>` : ''}
                    </div>
                  </div>
                  <button class="btn btn-ghost btn-icon-sm" data-task-del="${tk.id}" title="Remove task">${icon('x', 13)}</button>
                </div>`
                  )
                  .join('')
              : `<div class="empty-state">All clear. Add a focus block or generate tasks via the Adaptive Journal.</div>`}
          </div>
        </div>

        <!-- 24h Time Allocation -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${icon('activity', 15)} Today's 24-Hour Time Allocation</h2>
            <span class="badge">${routine.loadPct}% Cognitive Load</span>
          </div>
          <div class="alloc-bar mb-3">${allocSegs}</div>
          <div class="flex wrap gap-3">${allocLegend}</div>
          <div class="divider"></div>
          <div class="flex items-center justify-between wrap gap-2" style="font-size:12.5px;color:var(--text-secondary);">
            <span>Hard constraints: College <strong class="mono" style="color:var(--text);">${state.profile.collegeStart}–${state.profile.collegeEnd}</strong> · Academic <strong class="mono" style="color:var(--sky);">${state.profile.academicStart || '20:30'}–${state.profile.academicEnd || '21:30'} (${state.profile.academicHours ?? 1}h)</strong> · Gym <strong class="mono" style="color:var(--text);">${state.profile.gymHours}h</strong> · Sleep <strong class="mono" style="color:var(--text);">${state.profile.sleepHours}h</strong></span>
            <button class="btn btn-ghost btn-sm" id="dash-view-schedule">Full Schedule ${icon('arrowRight', 13)}</button>
          </div>
        </div>
      </div>

      <!-- Right Column: Deep Work Timer + Honest Mentor -->
      <div class="flex-col gap-4">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${icon('zap', 15)} Deep Work Timer</h2>
            <div class="tabs" style="padding:2px;">
              ${['25-5', '50-10', '90-20']
                .map((m) => `<button class="tab-btn ${tState.mode === m ? 'active' : ''}" data-timer-mode="${m}" style="padding:3px 8px;font-size:11px;">${m}</button>`)
                .join('')}
            </div>
          </div>
          <div class="timer-wrap">
            <div class="timer-ring-box">
              <svg width="158" height="158" viewBox="0 0 158 158">
                <circle cx="79" cy="79" r="${r}" fill="none" stroke="var(--surface-active)" stroke-width="8" />
                <circle id="timer-ring-arc" cx="79" cy="79" r="${r}" fill="none" stroke="${tState.running ? 'var(--accent)' : 'var(--green)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash}" style="transition:stroke-dasharray .4s linear;" />
              </svg>
              <div class="timer-center">
                <div class="timer-digits" id="timer-digits">${mm}:${ss}</div>
                <div class="timer-label" id="timer-status">${tState.running ? 'Focus Live' : 'Ready'}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button class="btn btn-primary btn-sm" id="timer-toggle">${icon(tState.running ? 'pause' : 'play', 14)} ${tState.running ? 'Pause' : 'Start Focus'}</button>
              <button class="btn btn-secondary btn-sm" id="timer-reset">${icon('rotateCcw', 13)} Reset</button>
              <button class="btn btn-ghost btn-sm" id="timer-log">Log +25m</button>
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);">Today: <strong class="mono" style="color:var(--text);">${state.timer.sessionsToday}</strong> sessions · <strong class="mono" style="color:var(--text);">${state.timer.minutesToday}m</strong> deep work · Shortcut <span class="kbd">T</span></div>
          </div>
        </div>

        <div class="card card-glass">
          <div class="card-header">
            <h2 class="card-title">${icon('sparkles', 15)} Senior Engineer Brief</h2>
            <button class="btn btn-ghost btn-sm" id="dash-open-mentor">Open Mentor ${icon('arrowRight', 13)}</button>
          </div>
          <div style="font-size:13.5px;font-weight:600;color:var(--text);margin-bottom:8px;">${brief.headline}</div>
          <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-secondary);line-height:1.55;">${brief.weaknesses[0]}</p>
          <div style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);font-size:12px;color:var(--text);">
            <strong style="color:var(--accent);">Honest motivation:</strong> ${brief.motivation}
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Natural Language Adaptive Journal -->
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('journal', 15)} Quick Adaptive Journal</h2>
          <div class="card-subtitle mt-1">Write naturally. CareerOS extracts completed/skipped topics, DSA count, energy, and updates your roadmap live.</div>
        </div>
        <button class="btn btn-secondary btn-sm" id="dash-fill-sample">Try Example</button>
      </div>
      <textarea id="dash-journal-input" class="textarea" rows="3" placeholder="English ya Hinglish me likho — e.g. Aaj maine Git complete kiya. 2 DSA sawal solve kiye. Gym gaya. Kal Java Variables padhna hai."></textarea>
      <div id="dash-journal-preview" class="mt-3"></div>
      <div class="flex items-center justify-between mt-3 wrap gap-2">
        <span style="font-size:11.5px;color:var(--text-faint);">English + Hinglish supported · Saves to Journal & updates roadmap live</span>
        <button class="btn btn-accent btn-sm" id="dash-journal-apply">${icon('sparkles', 14)} Save & Update Roadmap</button>
      </div>
    </div>
  </div>`;

  // Wire buttons
  container.querySelector('#dash-open-routine').onclick = () => navigate('routine');
  container.querySelector('#dash-view-schedule').onclick = () => navigate('routine');
  container.querySelector('#dash-open-journal').onclick = () => navigate('journal');
  container.querySelector('#dash-open-mentor').onclick = () => navigate('mentor');

  // Task add toggle
  const addForm = container.querySelector('#dash-add-task-form');
  container.querySelector('#dash-add-task-toggle').onclick = () => {
    addForm.style.display = addForm.style.display === 'none' ? 'flex' : 'none';
    container.querySelector('#dash-new-task-input').focus();
  };
  addForm.onsubmit = (e) => {
    e.preventDefault();
    const title = container.querySelector('#dash-new-task-input').value.trim();
    const minutes = parseInt(container.querySelector('#dash-new-task-min').value, 10);
    if (!title) return;
    store.update((s) => {
      s.tasks.unshift({ id: 'tsk-' + Date.now(), title, phaseId: null, topicId: null, minutes, type: 'deep_work', priority: 'medium', done: false, skipped: false, date: today });
    });
    toast(`Added "${title}" (${minutes}m)`, 'success');
  };

  // Toggle task done
  container.querySelectorAll('[data-task-toggle]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.taskToggle;
      store.update((s) => {
        const tk = s.tasks.find((x) => x.id === id);
        if (!tk) return;
        tk.done = !tk.done;
        if (tk.done && tk.topicId) {
          const tp = s.topics.find((x) => x.id === tk.topicId);
          if (tp && tp.status !== 'completed') {
            tp.actualHours = Number((tp.actualHours + tk.minutes / 60).toFixed(1));
            tp.mastery = Math.min(100, tp.mastery + 20);
          }
        }
        if (tk.done && tk.type !== 'health' && tk.type !== 'journal') {
          const h = s.studyHistory[today] || { hours: 0, dsa: 0, focus: 80, wasted: 0, gym: false, missed: false };
          h.hours = Number((h.hours + tk.minutes / 60).toFixed(1));
          h.missed = false;
          s.studyHistory[today] = h;
        }
      });
    };
  });

  // Delete task
  container.querySelectorAll('[data-task-del]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.taskDel;
      store.update((s) => { s.tasks = s.tasks.filter((x) => x.id !== id); });
    };
  });

  // Timer controls
  container.querySelectorAll('[data-timer-mode]').forEach((btn) => {
    btn.onclick = () => timerCtrl.setMode(btn.dataset.timerMode);
  });
  container.querySelector('#timer-toggle').onclick = () => timerCtrl.toggle();
  container.querySelector('#timer-reset').onclick = () => timerCtrl.reset();
  container.querySelector('#timer-log').onclick = () => {
    store.update((s) => {
      s.timer.sessionsToday += 1;
      s.timer.minutesToday += 25;
      const h = s.studyHistory[today] || { hours: 0, dsa: 0, focus: 84, wasted: 0, gym: false, missed: false };
      h.hours = Number((h.hours + 0.4).toFixed(1));
      h.missed = false;
      s.studyHistory[today] = h;
    });
    toast('Logged 25m Deep Work session to Analytics.', 'success');
  };

  // Quick journal live preview
  const jInput = container.querySelector('#dash-journal-input');
  const jPrev = container.querySelector('#dash-journal-preview');
  const refreshPreview = () => {
    const val = jInput.value.trim();
    if (!val) { jPrev.innerHTML = ''; return; }
    const parsed = parseJournalEntry(val, state.topics);
    const patch = buildRoadmapPatch(parsed, state);
    jPrev.innerHTML = `<div class="diff-box">
      ${patch.patches.slice(0, 4).map((p) => `<div class="diff-row ${p.kind}"><span class="diff-sig">${p.label}</span><span>${p.text}</span></div>`).join('') || `<div class="diff-row"><span>Parsed ${parsed.dsaCount} DSA Qs · ${parsed.studyHours}h study · Energy: ${parsed.energy}</span></div>`}
    </div>`;
  };
  jInput.addEventListener('input', refreshPreview);
  container.querySelector('#dash-fill-sample').onclick = () => {
    jInput.value = 'Aaj maine Git aur Linux Basics complete kiya. 3 DSA sawal solve kiye. SQL skip ho gaya. Gym gaya. 1 ghanta YouTube dekha. Thoda thak gaya hu. Kal Java Variables padhna hai.';
    refreshPreview();
  };
  container.querySelector('#dash-journal-apply').onclick = () => {
    const val = jInput.value.trim();
    if (!val) { toast('Write a quick update about your day first.', 'warn'); return; }
    const parsed = parseJournalEntry(val, state.topics);
    const patch = buildRoadmapPatch(parsed, state);
    store.update((s) => applyJournalPatch(s, val, parsed, patch));
    toast(`Roadmap optimized (${patch.patches.length} adjustments applied).`, 'success', 'Adaptive Engine Updated');
  };
}
