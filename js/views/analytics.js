import { icon } from '../ui/icons.js';
import { computeAnalytics, ACHIEVEMENTS } from '../engine/analytics.js';
import { renderAreaChart, renderBarChart, renderDonutChart, renderRadialGauge, renderHeatmap } from '../ui/charts.js';

let timeframe = 'weekly';

export function renderAnalytics(container, { state }) {
  const stats = computeAnalytics(state, timeframe);
  const burnoutColor = stats.burnoutRisk.level === 'High' ? '#ef4444' : stats.burnoutRisk.level === 'Moderate' ? '#f59e0b' : '#10b981';

  const donutSegs = stats.completedTopics > 0
    ? stats.phaseProgress.filter((p) => p.done > 0).map((p) => ({ label: p.short, value: p.done, color: p.color }))
    : [{ label: 'Remaining', value: stats.totalTopics, color: 'var(--surface-active)' }];
  const SHORT_LABELS = { p1: 'Found.', p2: 'Java', p3: 'DSA', p4: 'DB', p5: 'Front', p6: 'Back', p7: 'SysDes', p8: 'AI' };
  const phaseBars = stats.phaseProgress.map((p) => ({ label: SHORT_LABELS[p.id] || p.short, value: p.pct, color: p.color }));

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Analytics & Career Telemetry</h1>
        <p class="page-subtitle">Real performance metrics across study consistency, DSA velocity, readiness, and burnout guardrails.</p>
      </div>
      <div class="tabs">
        ${['daily', 'weekly', 'monthly', 'yearly']
          .map((tf) => `<button class="tab-btn ${timeframe === tf ? 'active' : ''}" data-tf="${tf}" style="text-transform:capitalize;">${tf}</button>`)
          .join('')}
      </div>
    </div>

    <!-- Readiness Gauges -->
    <div class="card mb-4">
      <div class="card-header">
        <h2 class="card-title">${icon('target', 15)} Readiness & Risk Indicators</h2>
        <span class="badge">Live weighted formula</span>
      </div>
      <div class="grid grid-4" style="justify-items:center;padding:8px 0;">
        ${renderRadialGauge(stats.jobReadiness, { size: 112, color: '#6366f1', label: 'Projected Job Readiness' })}
        ${renderRadialGauge(stats.internshipReadiness, { size: 112, color: '#10b981', label: 'Est. Internship Readiness' })}
        ${renderRadialGauge(stats.placementReadiness, { size: 112, color: '#0ea5e9', label: 'Est. Placement Readiness' })}
        ${renderRadialGauge(stats.burnoutRisk.score, { size: 112, color: burnoutColor, label: `Burnout Risk (${stats.burnoutRisk.level})` })}
      </div>
    </div>

    <!-- KPI Grid -->
    <div class="grid grid-4 mb-4">
      <div class="stat-card"><div class="stat-top"><span>Study Hours (${timeframe})</span>${icon('clock', 14)}</div><div class="stat-value">${stats.windowHours}h</div><div class="stat-meta">Avg ${stats.avgDailyHours}h/day · ${stats.totalHoursAllTime}h total</div></div>
      <div class="stat-card"><div class="stat-top"><span>DSA Questions</span>${icon('code', 14)}</div><div class="stat-value">${stats.windowDsa}</div><div class="stat-meta">${stats.totalDsaAllTime} all-time solved</div></div>
      <div class="stat-card"><div class="stat-top"><span>Consistency Score</span>${icon('flame', 14)}</div><div class="stat-value">${stats.consistencyScore}%</div><div class="stat-meta">${stats.streak}-day active streak</div></div>
      <div class="stat-card"><div class="stat-top"><span>Productivity / Focus</span>${icon('zap', 14)}</div><div class="stat-value">${stats.productivityScore}%</div><div class="stat-meta">Focus: ${stats.focusScore}% · Recovery: ${stats.recoveryRate}%</div></div>
      <div class="stat-card"><div class="stat-top"><span>Learning Velocity</span>${icon('activity', 14)}</div><div class="stat-value">${stats.learningVelocity}</div><div class="stat-meta">topics / week pace</div></div>
      <div class="stat-card"><div class="stat-top"><span>Time Wasted</span>${icon('alert', 14)}</div><div class="stat-value">${(stats.windowWasted / 60).toFixed(1)}h</div><div class="stat-meta">${stats.windowWasted} mins distraction</div></div>
      <div class="stat-card"><div class="stat-top"><span>Skipped / Deferred</span>${icon('rotateCcw', 14)}</div><div class="stat-value">${stats.skippedTopics}</div><div class="stat-meta">auto-scheduled micro-blocks</div></div>
      <div class="stat-card"><div class="stat-top"><span>Projects Progress</span>${icon('folder', 14)}</div><div class="stat-value">${stats.projectAvg}%</div><div class="stat-meta">${stats.projectsCompleted} shipped · ${state.projects.length} tracked</div></div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-2 mb-4">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('activity', 15)} Study Hours Trend</h2>
          <span class="badge" style="text-transform:capitalize;">${timeframe}</span>
        </div>
        ${renderAreaChart(stats.trendSeries, { key: 'hours', color: '#6366f1', unit: 'h' })}
      </div>
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('code', 15)} DSA Velocity Trend</h2>
          <span class="badge badge-green">${stats.dsaLast7} solved (7d)</span>
        </div>
        ${renderAreaChart(stats.trendSeries, { key: 'dsa', color: '#10b981', unit: '' })}
      </div>
    </div>

    <!-- Breakdown Row -->
    <div class="grid grid-dash-asymmetric mb-4">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('layers', 15)} Track Progress Across All 8 Phases</h2>
          <span class="badge">${stats.roadmapPct}% overall</span>
        </div>
        ${renderBarChart(phaseBars, { unit: '%' })}
        <div class="grid grid-2 gap-2 mt-3">
          ${stats.phaseProgress
            .map(
              (p) => `<div class="flex items-center gap-2" style="font-size:12px;">
            <span style="width:8px;height:8px;border-radius:2px;background:${p.color};flex-shrink:0;"></span>
            <span style="min-width:86px;color:var(--text-secondary);">${p.short}</span>
            <div class="progress progress-sm flex-1"><div class="progress-fill" style="width:${p.pct}%;background:${p.color};"></div></div>
            <span class="mono" style="font-size:11px;width:32px;text-align:right;">${p.pct}%</span>
          </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('barChart', 15)} Completed Topics Mix</h2>
          <span class="badge">${stats.completedTopics} done</span>
        </div>
        <div class="flex items-center justify-between gap-4 wrap" style="padding:8px 0;">
          ${renderDonutChart(donutSegs, { size: 168, centerLabel: `${stats.roadmapPct}%`, centerSub: 'Complete' })}
          <div class="flex-col gap-2 flex-1" style="min-width:140px;">
            ${stats.phaseProgress
              .map(
                (p) => `<div class="flex items-center justify-between" style="font-size:12px;">
              <span class="flex items-center gap-2" style="color:var(--text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:${p.color};"></span>${p.short}</span>
              <span class="mono" style="color:var(--text);">${p.done}/${p.total}</span>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Consistency Heatmap -->
    <div class="card mb-4">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('calendar', 15)} Consistency Heatmap (Last 160 Days)</h2>
          <div class="card-subtitle mt-1">Hover any tile to inspect study hours, DSA count, and gym consistency.</div>
        </div>
        <span class="badge badge-accent">${stats.totalHoursAllTime}h logged</span>
      </div>
      ${renderHeatmap(state.studyHistory, 160)}
    </div>

    <!-- Minimal Gamification / Achievements -->
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('award', 15)} Engineering Milestones & Badges</h2>
          <div class="card-subtitle mt-1">Level ${stats.level} · ${stats.levelTitle} · <span class="mono">${stats.levelXp}/500 XP</span> to next level</div>
        </div>
        <span class="badge badge-green">${Object.keys(state.achievements.unlockedAt || {}).length}/${ACHIEVEMENTS.length} unlocked</span>
      </div>
      <div class="progress progress-sm mb-4"><div class="progress-fill gradient" style="width:${(stats.levelXp / 500) * 100}%"></div></div>
      <div class="grid grid-4 gap-3">
        ${ACHIEVEMENTS.map((a) => {
          const unlocked = Boolean(state.achievements.unlockedAt?.[a.id]);
          return `<div class="card card-compact" style="opacity:${unlocked ? 1 : 0.48};border-color:${unlocked ? 'var(--accent-border)' : 'var(--border)'};background:${unlocked ? 'var(--accent-soft)' : 'var(--surface-inset)'};">
            <div class="flex items-center justify-between mb-1">
              <span style="color:${unlocked ? 'var(--accent)' : 'var(--text-faint)'};">${icon(a.icon, 16)}</span>
              <span class="mono" style="font-size:10.5px;color:var(--text-muted);">+${a.xp} XP</span>
            </div>
            <div style="font-size:12.5px;font-weight:600;">${a.title}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${a.desc}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;

  container.querySelectorAll('[data-tf]').forEach((btn) => {
    btn.onclick = () => {
      timeframe = btn.dataset.tf;
      renderAnalytics(container, { state });
    };
  });
}
