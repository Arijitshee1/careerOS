// CareerOS Real-Time Telemetry & Analytics Engine
import { PHASES } from '../data/roadmap.js';
import { isoDateOffset } from '../data/seeds.js';

export const ACHIEVEMENTS = [
  { id: 'first-phase', title: 'Foundation Locked', desc: 'Completed Phase 1 (Programming Foundation)', icon: 'layers', xp: 150 },
  { id: 'streak-7', title: '7-Day Discipline', desc: 'Maintained 7 consecutive active study days', icon: 'flame', xp: 200 },
  { id: 'streak-14', title: 'Two-Week Operator', desc: 'Hit a 14-day study streak with 7–7 college', icon: 'zap', xp: 350 },
  { id: 'oop-master', title: 'OOP Architect', desc: 'Completed Java OOP core mastery', icon: 'cpu', xp: 180 },
  { id: 'journal-3', title: 'Adaptive Thinker', desc: 'Logged 3+ journals that updated your roadmap', icon: 'sparkles', xp: 150 },
  { id: 'dsa-50', title: '50 DSA Club', desc: 'Solved 50+ tracked DSA problems', icon: 'code', xp: 300 },
  { id: 'java-done', title: 'Java Complete', desc: 'Finished every Phase 2 Java topic', icon: 'terminal', xp: 500 },
  { id: 'backend-ship', title: 'API Builder', desc: 'Completed 50%+ of Spring Boot backend phase', icon: 'server', xp: 450 }
];

export function computeAnalytics(state, timeframe = 'weekly') {
  const topics = state.topics || [];
  const history = state.studyHistory || {};
  const today = isoDateOffset(0);

  const completedTopics = topics.filter((t) => t.status === 'completed').length;
  const skippedTopics = topics.filter((t) => t.status === 'skipped' || t.status === 'rescheduled').length;
  const totalTopics = topics.length || 1;
  const roadmapPct = Math.round((completedTopics / totalTopics) * 100);

  // Phase completion percentages
  const phaseProgress = PHASES.map((p) => {
    const items = topics.filter((t) => t.phaseId === p.id);
    const done = items.filter((t) => t.status === 'completed').length;
    const inProg = items.filter((t) => t.status === 'in_progress').length;
    const pct = items.length ? Math.round(((done + inProg * 0.45) / items.length) * 100) : 0;
    const strictPct = items.length ? Math.round((done / items.length) * 100) : 0;
    return { ...p, done, inProg, total: items.length, pct, strictPct };
  });

  const getPhasePct = (id) => phaseProgress.find((p) => p.id === id)?.pct || 0;

  // Streak calculation (from today backwards)
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = isoDateOffset(-i);
    const entry = history[d];
    if (entry && entry.hours > 0 && !entry.missed) streak++;
    else if (i === 0) continue; // allow today not logged yet
    else break;
  }

  // Range window
  const days = timeframe === 'daily' ? 1 : timeframe === 'weekly' ? 7 : timeframe === 'monthly' ? 30 : 160;
  const windowDates = [];
  for (let i = days - 1; i >= 0; i--) windowDates.push(isoDateOffset(-i));

  let windowHours = 0;
  let windowDsa = 0;
  let windowWasted = 0;
  let activeDays = 0;
  let focusSum = 0;
  let gymDays = 0;
  let wastedLast7Days = 0;
  let dsaLast7 = 0;
  let hoursLast7 = 0;
  let fatigueHits = 0;

  for (const d of windowDates) {
    const e = history[d];
    if (e) {
      windowHours += e.hours || 0;
      windowDsa += e.dsa || 0;
      windowWasted += e.wasted || 0;
      if (e.gym) gymDays++;
      if (!e.missed && e.hours > 0) {
        activeDays++;
        focusSum += e.focus || 70;
      }
    }
  }

  for (let i = 0; i < 7; i++) {
    const e = history[isoDateOffset(-i)];
    if (e) {
      wastedLast7Days += e.wasted || 0;
      dsaLast7 += e.dsa || 0;
      hoursLast7 += e.hours || 0;
    }
  }

  const allEntries = Object.values(history);
  const totalDsaAllTime = allEntries.reduce((s, e) => s + (e.dsa || 0), 0);
  const totalHoursAllTime = Number(allEntries.reduce((s, e) => s + (e.hours || 0), 0).toFixed(1));

  // Fatigue check in recent 5 journals
  (state.journals || []).slice(0, 5).forEach((j) => {
    if (j.parsed?.energy === 'low' || j.parsed?.energy === 'exhausted') fatigueHits++;
  });

  const avgDailyHours = activeDays ? Number((windowHours / Math.max(1, days)).toFixed(1)) : 0;
  const consistencyScore = activeDays ? Math.min(100, Math.round((activeDays / Math.max(1, days)) * 100)) : 0;
  const focusScore = activeDays ? Math.min(100, Math.round(focusSum / activeDays)) : 0;
  const productivityScore = activeDays ? Math.min(100, Math.round(consistencyScore * 0.4 + focusScore * 0.4 + Math.min(100, (avgDailyHours / 3.0) * 100) * 0.2)) : 0;
  const recoveryRate = activeDays === 0 && state.journals.length === 0 ? 0 : skippedTopics === 0 ? 100 : Math.min(100, Math.round((state.journals.length / (state.journals.length + skippedTopics)) * 100));

  // Burnout risk (0-100) — 0 when no activity yet
  const sleepPenalty = (state.profile?.sleepHours || 7.5) < 7 ? 20 : 0;
  const burnoutScore = activeDays === 0 && state.journals.length === 0
    ? 0
    : Math.min(95, Math.max(5, Math.round(fatigueHits * 18 + (wastedLast7Days > 300 ? 14 : 0) + (hoursLast7 > 34 ? 22 : 0) + sleepPenalty - (gymDays / Math.max(1, days)) * 14)));
  const burnoutLevel = burnoutScore >= 65 ? 'High' : burnoutScore >= 40 ? 'Moderate' : 'Low';

  // Weighted Readiness Scores
  const javaPct = getPhasePct('p2');
  const dsaPct = getPhasePct('p3');
  const dbPct = getPhasePct('p4');
  const fePct = getPhasePct('p5');
  const bePct = getPhasePct('p6');
  const sdPct = getPhasePct('p7');
  const aiPct = getPhasePct('p8');
  const projectAvg = state.projects?.length
    ? Math.round(state.projects.reduce((s, p) => s + (p.completion || 0), 0) / state.projects.length)
    : 0;
  const interviewPct = state.interviews?.checklist?.length
    ? Math.round(state.interviews.checklist.reduce((s, c) => s + (c.progress || 0), 0) / state.interviews.checklist.length)
    : 0;

  const internshipReadiness = Math.min(
    99,
    Math.round(javaPct * 0.24 + dsaPct * 0.26 + dbPct * 0.14 + fePct * 0.12 + bePct * 0.12 + projectAvg * 0.12)
  );
  const placementReadiness = Math.min(
    99,
    Math.round(javaPct * 0.14 + dsaPct * 0.24 + dbPct * 0.1 + fePct * 0.08 + bePct * 0.18 + sdPct * 0.12 + projectAvg * 0.08 + interviewPct * 0.06)
  );
  const jobReadiness = Math.min(
    99,
    Math.round(internshipReadiness * 0.35 + placementReadiness * 0.45 + aiPct * 0.1 + consistencyScore * 0.1)
  );

  // Learning velocity (topics/week equivalent)
  const learningVelocity = hoursLast7 === 0 ? 0 : Number(((hoursLast7 / 14) * 3.1).toFixed(1));

  // Level & XP (minimal gamification)
  const xp = completedTopics * 45 + totalDsaAllTime * 3 + (state.journals?.length || 0) * 35 + streak * 20;
  const level = Math.max(1, Math.floor(xp / 500) + 1);
  const levelXp = xp % 500;
  const levelTitles = ['Apprentice', 'Code Operator', 'Java Builder', 'Backend Engineer', 'System Designer', 'Staff-Track Engineer', 'Principal AI Architect'];
  const levelTitle = levelTitles[Math.min(levelTitles.length - 1, level - 1)];

  // Trend series for charts (14 points for weekly/daily/monthly, or aggregated buckets for yearly)
  const trendSeries = [];
  if (timeframe === 'yearly') {
    for (let w = 11; w >= 0; w--) {
      let h = 0, d = 0;
      for (let k = 0; k < 7; k++) {
        const entry = history[isoDateOffset(-(w * 7 + k))];
        if (entry) { h += entry.hours || 0; d += entry.dsa || 0; }
      }
      trendSeries.push({ label: `W-${w}`, hours: Number(h.toFixed(1)), dsa: d });
    }
  } else {
    const count = timeframe === 'monthly' ? 14 : 7;
    for (let i = count - 1; i >= 0; i--) {
      const dateStr = isoDateOffset(-i);
      const entry = history[dateStr] || { hours: 0, dsa: 0 };
      const label = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', day: timeframe === 'monthly' ? 'numeric' : undefined });
      trendSeries.push({ label, hours: entry.hours || 0, dsa: entry.dsa || 0, wasted: entry.wasted || 0 });
    }
  }

  return {
    todayHours: history[today]?.hours || 0,
    todayDsa: history[today]?.dsa || 0,
    todayWasted: history[today]?.wasted || 0,
    completedTopics,
    totalTopics,
    skippedTopics,
    roadmapPct,
    phaseProgress,
    streak,
    windowHours: Number(windowHours.toFixed(1)),
    windowDsa,
    windowWasted,
    wastedLast7Days,
    dsaLast7,
    hoursLast7: Number(hoursLast7.toFixed(1)),
    totalDsaAllTime,
    totalHoursAllTime,
    avgDailyHours,
    consistencyScore,
    focusScore,
    productivityScore,
    recoveryRate,
    burnoutRisk: { score: burnoutScore, level: burnoutLevel },
    internshipReadiness,
    placementReadiness,
    jobReadiness,
    learningVelocity,
    projectAvg,
    projectsCompleted: state.projects.filter((p) => p.completion >= 100).length,
    xp,
    level,
    levelXp,
    levelTitle,
    trendSeries
  };
}

export function getSmartNotifications(state) {
  const stats = computeAnalytics(state);
  const dismissed = new Set(state.notificationsDismissed || []);
  const items = [];
  const today = isoDateOffset(0);
  const hasTodayJournal = state.journals.some((j) => j.date === today);

  if (!hasTodayJournal) {
    items.push({ id: 'notif-journal', kind: 'accent', title: 'Daily Journal Reminder', body: 'Log your day in plain English so CareerOS can optimize tomorrow’s roadmap.', actionRoute: 'journal', actionLabel: 'Write Journal' });
  }
  const skipped = state.topics.filter((t) => t.status === 'skipped' || t.status === 'rescheduled');
  if (skipped.length > 0) {
    items.push({ id: 'notif-rev', kind: 'amber', title: 'Revision Recovery Ready', body: `${skipped[0].title} was converted to a 20m micro-block to prevent backlog drift.`, actionRoute: 'roadmap', actionLabel: 'View Roadmap' });
  }
  const nextExam = (state.examDates || []).filter((d) => d >= today).sort()[0];
  if (nextExam) {
    const diff = Math.round((new Date(nextExam + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400_000);
    if (diff <= 14) {
      items.push({ id: 'notif-exam', kind: 'amber', title: `Upcoming Exam in ${diff}d`, body: 'Switch to Exam Week routine whenever you want lighter roadmap load.', actionRoute: 'routine', actionLabel: 'Open Routine' });
    }
  }
  if (state.projects.length > 0) {
    items.push({ id: 'notif-proj', kind: 'green', title: 'Project Momentum', body: `${state.projects[0].title} is at ${state.projects[0].completion}%. Push one clean commit this weekend.`, actionRoute: 'projects', actionLabel: 'Projects' });
  }
  items.push({ id: 'notif-int', kind: 'accent', title: 'Interview Check-in', body: `Internship readiness is ${stats.internshipReadiness}%. Track milestones in the Prep Hub as you progress.`, actionRoute: 'interviews', actionLabel: 'Prep Hub' });

  return items.filter((n) => !dismissed.has(n.id));
}
