import { store } from './engine/store.js';
import { computeAnalytics, getSmartNotifications } from './engine/analytics.js';
import { isoDateOffset } from './data/seeds.js';
import { icon } from './ui/icons.js';
import { openCommandPalette } from './ui/cmdk.js';
import { toast } from './ui/toast.js';

import { renderDashboard } from './views/dashboard.js';
import { renderRoadmap } from './views/roadmap.js';
import { renderJournal } from './views/journal.js';
import { renderMentor } from './views/mentor.js';
import { renderRoutine } from './views/routine.js';
import { renderAnalytics } from './views/analytics.js';
import { renderProjects } from './views/projects.js';
import { renderInterviews } from './views/interviews.js';
import { renderNotes } from './views/notes.js';
import { renderCalendar } from './views/calendar.js';
import { renderSettings } from './views/settings.js';

const NAV_GROUPS = [
  {
    label: 'Command',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home', key: 'D' },
      { id: 'roadmap', label: 'Roadmap', icon: 'map', key: 'R', badge: (s) => `${s.roadmapPct}%` },
      { id: 'journal', label: 'Adaptive Journal', icon: 'journal', key: 'J', accent: true },
      { id: 'mentor', label: 'AI Mentor', icon: 'sparkles', key: 'M' },
      { id: 'routine', label: 'Daily Routine', icon: 'clock', key: 'U' }
    ]
  },
  {
    label: 'Growth',
    items: [
      { id: 'analytics', label: 'Analytics', icon: 'barChart', key: 'A' },
      { id: 'projects', label: 'Projects', icon: 'folder', key: 'P', badge: (_, st) => st.projects.length },
      { id: 'interviews', label: 'Interviews', icon: 'briefcase', key: 'I' }
    ]
  },
  {
    label: 'Knowledge',
    items: [
      { id: 'notes', label: 'Notes & Resources', icon: 'fileText', key: 'N' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar', key: 'C' },
      { id: 'settings', label: 'Settings', icon: 'settings', key: 'S' }
    ]
  }
];

const VIEWS = {
  dashboard: { title: 'Dashboard', render: renderDashboard },
  roadmap: { title: 'Roadmap', render: renderRoadmap },
  journal: { title: 'Adaptive Journal', render: renderJournal },
  mentor: { title: 'AI Mentor', render: renderMentor },
  routine: { title: 'Daily Routine', render: renderRoutine },
  analytics: { title: 'Analytics', render: renderAnalytics },
  projects: { title: 'Projects', render: renderProjects },
  interviews: { title: 'Interviews', render: renderInterviews },
  notes: { title: 'Notes & Resources', render: renderNotes },
  calendar: { title: 'Calendar', render: renderCalendar },
  settings: { title: 'Settings', render: renderSettings }
};

let currentRoute = 'dashboard';
let routeParams = null;
let notifOpen = false;
let gPending = false;

// Global Deep Work Timer Controller (survives route transitions)
const TIMER_MODES = { '25-5': 25 * 60, '50-10': 50 * 60, '90-20': 90 * 60 };
let timerMode = store.getState().timer?.mode || '50-10';
let timerTotal = TIMER_MODES[timerMode] || 50 * 60;
let timerRem = timerTotal;
let timerHandle = null;

const timerCtrl = {
  getSnapshot: () => ({ mode: timerMode, totalSec: timerTotal, remainingSec: timerRem, running: Boolean(timerHandle) }),
  setMode(mode) {
    if (!TIMER_MODES[mode]) return;
    timerCtrl.pause();
    timerMode = mode;
    timerTotal = TIMER_MODES[mode];
    timerRem = timerTotal;
    store.update((s) => { s.timer.mode = mode; }, 'timer');
    renderApp();
  },
  toggle() {
    if (timerHandle) timerCtrl.pause();
    else timerCtrl.start();
    updateTimerDOM();
    if (currentRoute === 'dashboard') {
      const btn = document.getElementById('timer-toggle');
      if (btn) btn.innerHTML = `${icon(timerHandle ? 'pause' : 'play', 14)} ${timerHandle ? 'Pause' : 'Start Focus'}`;
    }
  },
  start() {
    if (timerHandle) return;
    timerHandle = setInterval(() => {
      if (timerRem > 0) {
        timerRem -= 1;
        updateTimerDOM();
      } else {
        timerCtrl.pause();
        const mins = Math.round(timerTotal / 60);
        const today = isoDateOffset(0);
        store.update((s) => {
          s.timer.sessionsToday += 1;
          s.timer.minutesToday += mins;
          const h = s.studyHistory[today] || { hours: 0, dsa: 0, focus: 88, wasted: 0, gym: false, missed: false };
          h.hours = Number((h.hours + mins / 60).toFixed(1));
          h.missed = false;
          s.studyHistory[today] = h;
        });
        timerRem = timerTotal;
        toast(`Completed ${mins}m Deep Work block! Logged to Analytics.`, 'success', 'Focus Session Complete');
      }
    }, 1000);
  },
  pause() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  },
  reset() {
    timerCtrl.pause();
    timerRem = timerTotal;
    updateTimerDOM();
    renderApp();
  }
};

function updateTimerDOM() {
  const mm = String(Math.floor(timerRem / 60)).padStart(2, '0');
  const ss = String(timerRem % 60).padStart(2, '0');
  const digits = document.getElementById('timer-digits');
  const status = document.getElementById('timer-status');
  const arc = document.getElementById('timer-ring-arc');
  const pill = document.getElementById('topbar-timer-pill');
  if (digits) digits.textContent = `${mm}:${ss}`;
  if (status) status.textContent = timerHandle ? 'Focus Live' : 'Ready';
  if (arc) {
    const circ = 2 * Math.PI * 68;
    arc.setAttribute('stroke-dasharray', `${(timerRem / Math.max(1, timerTotal)) * circ} ${circ}`);
    arc.setAttribute('stroke', timerHandle ? 'var(--accent)' : 'var(--green)');
  }
  if (pill) {
    pill.style.display = timerHandle || timerRem !== timerTotal ? 'inline-flex' : 'none';
    pill.innerHTML = `${icon(timerHandle ? 'zap' : 'clock', 12)} <span class="mono">${mm}:${ss}</span>`;
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090b' : '#f6f6f8');
}

function toggleTheme() {
  store.update((s) => {
    s.theme = s.theme === 'dark' ? 'light' : 'dark';
    applyTheme(s.theme);
  }, 'theme');
}

function navigate(route, params = null) {
  if (!VIEWS[route]) route = 'dashboard';
  currentRoute = route;
  routeParams = params;
  notifOpen = false;
  closeMobileSidebar();
  if (location.hash !== `#/${route}`) {
    history.replaceState(null, '', `#/${route}`);
  }
  renderApp();
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  document.getElementById('main-content')?.scrollTo({ top: 0 });
}

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('open');
}

function renderSidebar(state, stats) {
  const sidebar = document.getElementById('sidebar');
  const initials = (state.profile.name || 'A').slice(0, 2).toUpperCase();

  sidebar.innerHTML = `
    <div class="sidebar-brand">
      <button class="brand-mark" data-nav="dashboard">
        <span class="brand-logo">${icon('brand', 16)}</span>
        <span>CareerOS</span>
        <span class="brand-badge">AI</span>
      </button>
      <button class="btn btn-ghost btn-icon-sm" id="sb-theme-mini" title="Toggle theme">${icon(state.theme === 'dark' ? 'sun' : 'moon', 14)}</button>
    </div>

    <button class="sidebar-search-btn" id="sb-cmdk">
      <span class="left">${icon('search', 14)}<span>AI Search…</span></span>
      <span class="kbd">⌘K</span>
    </button>

    <nav class="sidebar-nav">
      ${NAV_GROUPS.map(
        (g) => `<div>
        <div class="nav-group-label">${g.label}</div>
        <div class="nav-list">
          ${g.items
            .map((it) => {
              const badgeVal = it.badge ? it.badge(stats, state) : null;
              return `<button class="nav-item ${currentRoute === it.id ? 'active' : ''}" data-nav="${it.id}">
              <span class="left">${icon(it.icon, 15)}<span>${it.label}</span></span>
              ${badgeVal !== null
                ? `<span class="nav-badge">${badgeVal}</span>`
                : it.accent
                  ? `<span class="nav-badge accent">AI</span>`
                  : ''}
            </button>`;
            })
            .join('')}
        </div>
      </div>`
      ).join('')}
    </nav>

    <div class="sidebar-footer">
      <div class="level-mini-card">
        <div class="row">
          <span class="title">Lvl ${stats.level} · ${stats.levelTitle}</span>
          <span class="sub">${stats.streak}d 🔥</span>
        </div>
        <div class="progress progress-sm"><div class="progress-fill gradient" style="width:${(stats.levelXp / 500) * 100}%"></div></div>
        <div class="row"><span class="sub">${stats.levelXp}/500 XP</span><span class="sub">Job ${stats.jobReadiness}%</span></div>
      </div>
      <button class="sidebar-profile" data-nav="settings">
        <span class="info">
          <span class="avatar">${initials}</span>
          <span style="text-align:left;min-width:0;">
            <span class="name" style="display:block;">${state.profile.name}</span>
            <span class="role" style="display:block;">${state.profile.degree}</span>
          </span>
        </span>
        <span style="color:var(--text-faint);">${icon('chevronRight', 14)}</span>
      </button>
    </div>
  `;

  sidebar.querySelectorAll('[data-nav]').forEach((b) => {
    b.onclick = () => navigate(b.dataset.nav);
  });
  sidebar.querySelector('#sb-cmdk').onclick = () => openCommandPalette({ state, navigate, toggleTheme, toggleTimer: () => timerCtrl.toggle() });
  sidebar.querySelector('#sb-theme-mini').onclick = () => toggleTheme();
}

function renderTopbar(state, stats) {
  const topbar = document.getElementById('topbar');
  const notifs = getSmartNotifications(state);
  const viewTitle = VIEWS[currentRoute]?.title || 'Dashboard';

  topbar.innerHTML = `
    <div class="topbar-left">
      <button class="mobile-menu-btn" id="tb-menu" aria-label="Open menu">${icon('menu', 16)}</button>
      <div class="topbar-title-wrap">
        <span class="topbar-breadcrumb hide-sm">CareerOS</span>
        <span class="topbar-breadcrumb hide-sm">/</span>
        <span class="topbar-title">${viewTitle}</span>
      </div>
    </div>

    <div class="topbar-right">
      <button class="badge badge-accent" id="topbar-timer-pill" style="display:${timerHandle || timerRem !== timerTotal ? 'inline-flex' : 'none'};cursor:pointer;" title="Toggle timer">${icon('zap', 12)} <span class="mono">${String(Math.floor(timerRem / 60)).padStart(2, '0')}:${String(timerRem % 60).padStart(2, '0')}</span></button>
      <span class="badge hide-sm" title="Current study streak">${icon('flame', 12)} ${stats.streak}d streak</span>
      <button class="btn btn-secondary btn-sm hide-sm" id="tb-search">${icon('search', 13)} Search <span class="kbd" style="margin-left:4px;">Ctrl K</span></button>
      <button class="btn btn-ghost btn-icon" id="tb-notif" aria-label="Notifications" style="position:relative;">
        ${icon('bell', 16)}
        ${notifs.length ? `<span style="position:absolute;top:6px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--accent);border:1.5px solid var(--bg);"></span>` : ''}
      </button>
      <button class="btn btn-ghost btn-icon" id="tb-theme" aria-label="Toggle theme">${icon(state.theme === 'dark' ? 'sun' : 'moon', 16)}</button>
    </div>
  `;

  topbar.querySelector('#tb-menu').onclick = () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-backdrop').classList.add('open');
  };
  topbar.querySelector('#topbar-timer-pill').onclick = () => timerCtrl.toggle();
  topbar.querySelector('#tb-search')?.addEventListener('click', () => openCommandPalette({ state, navigate, toggleTheme, toggleTimer: () => timerCtrl.toggle() }));
  topbar.querySelector('#tb-theme').onclick = () => toggleTheme();
  topbar.querySelector('#tb-notif').onclick = (e) => {
    e.stopPropagation();
    notifOpen = !notifOpen;
    renderNotifications(state);
  };
}

function renderNotifications(state) {
  const root = document.getElementById('popover-root');
  if (!notifOpen) {
    root.innerHTML = '';
    return;
  }
  const notifs = getSmartNotifications(state);
  root.innerHTML = `<div class="popover-panel" id="notif-pop">
    <div class="flex items-center justify-between" style="padding:12px 14px;border-bottom:1px solid var(--border);">
      <strong style="font-size:13px;">Smart Reminders</strong>
      <span class="badge">${notifs.length} quiet</span>
    </div>
    <div class="flex-col" style="max-height:360px;overflow-y:auto;">
      ${notifs.length
        ? notifs
            .map(
              (n) => `<div style="padding:12px 14px;border-bottom:1px solid var(--border-subtle);">
            <div class="flex items-start justify-between gap-2 mb-1">
              <strong style="font-size:12.5px;color:var(--text);">${n.title}</strong>
              <button class="btn btn-ghost btn-icon-sm" data-dismiss-notif="${n.id}" title="Dismiss">${icon('x', 12)}</button>
            </div>
            <p style="margin:0 0 8px;font-size:12px;color:var(--text-secondary);line-height:1.45;">${n.body}</p>
            <button class="btn btn-secondary btn-sm" data-notif-go="${n.actionRoute}">${n.actionLabel}</button>
          </div>`
            )
            .join('')
        : `<div class="empty-state" style="padding:26px;">All caught up. Zero spam.</div>`}
    </div>
  </div>`;

  root.querySelectorAll('[data-dismiss-notif]').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const id = b.dataset.dismissNotif;
      store.update((s) => { s.notificationsDismissed.push(id); });
      renderNotifications(store.getState());
    };
  });
  root.querySelectorAll('[data-notif-go]').forEach((b) => {
    b.onclick = () => {
      notifOpen = false;
      root.innerHTML = '';
      navigate(b.dataset.notifGo);
    };
  });
}

function renderApp() {
  const state = store.getState();
  applyTheme(state.theme);
  const stats = computeAnalytics(state, 'weekly');
  renderSidebar(state, stats);
  renderTopbar(state, stats);
  renderNotifications(state);
  const main = document.getElementById('main-content');
  const view = VIEWS[currentRoute] || VIEWS.dashboard;
  view.render(main, { store, state, navigate, params: routeParams, timerCtrl, toggleTheme });
  routeParams = null;
}

// Global click outside notifications
document.addEventListener('click', (e) => {
  if (notifOpen && !e.target.closest('#notif-pop') && !e.target.closest('#tb-notif')) {
    notifOpen = false;
    document.getElementById('popover-root').innerHTML = '';
  }
});

// Mobile sidebar backdrop
document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  const inInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openCommandPalette({ state: store.getState(), navigate, toggleTheme, toggleTimer: () => timerCtrl.toggle() });
    return;
  }

  if (inInput) return;

  if (e.shiftKey && e.key.toLowerCase() === 'j') {
    e.preventDefault();
    navigate('journal');
    return;
  }

  if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    timerCtrl.toggle();
    toast(timerHandle ? 'Deep Work timer started.' : 'Deep Work timer paused.', 'info');
    return;
  }

  if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey) {
    gPending = true;
    setTimeout(() => { gPending = false; }, 1100);
    return;
  }

  if (gPending) {
    gPending = false;
    const map = { d: 'dashboard', r: 'roadmap', j: 'journal', m: 'mentor', u: 'routine', a: 'analytics', p: 'projects', i: 'interviews', n: 'notes', c: 'calendar', s: 'settings' };
    const dest = map[e.key.toLowerCase()];
    if (dest) { e.preventDefault(); navigate(dest); }
  }
});

// Subscribe to store updates
store.subscribe((_, change) => {
  if (change === 'timer') return;
  renderApp();
});

// Read initial route from hash
const initialHash = location.hash.replace(/^#\/?/, '').split('?')[0];
if (initialHash && VIEWS[initialHash]) currentRoute = initialHash;

// Boot
renderApp();

// Register PWA service worker cleanly
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
