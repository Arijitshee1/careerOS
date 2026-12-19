// Realistic 24-Hour Adaptive Routine Engine
// Respects hard constraints: College 7:00 AM–7:00 PM (12h), Academic Study (configurable), Gym 1.5h, Sleep 7–8h.

export const DAY_MODES = [
  { id: 'weekday', label: 'Weekday', badge: 'Balanced Deep Work', desc: 'College 7–7 + Gym + Academic Study + focused coding blocks.' },
  { id: 'weekend', label: 'Weekend', badge: 'High Leverage Sprint', desc: 'No college. Deep Work sprint across DSA, Backend & Academic revision.' },
  { id: 'exam', label: 'Exam Week', badge: 'Protection Mode', desc: 'Academic focus first. Maintenance DSA + light revision only.' },
  { id: 'vacation', label: 'Vacation', badge: 'Accelerator', desc: 'Full-day engineering blocks with System Design, AI & light academic review.' },
  { id: 'low_energy', label: 'Low Energy', badge: 'Fatigue Guard', desc: 'Zero guilt. Short academic + micro coding wins + recovery sleep.' },
  { id: 'high_energy', label: 'High Energy', badge: 'Flow State', desc: 'Push hard problems (DP, Graphs, Concurrency) + academic consistency.' }
];

function getNextTopics(state, count = 4) {
  const priorityRank = { in_progress: 0, rescheduled: 1, skipped: 2, planned: 3 };
  return [...state.topics]
    .filter((t) => t.status !== 'completed')
    .sort((a, b) => (priorityRank[a.status] ?? 4) - (priorityRank[b.status] ?? 4) || a.dayOffset - b.dayOffset)
    .slice(0, count);
}

function toMins(hhmm, fallback) {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return fallback;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function durationBetween(start, end, fallbackMins) {
  let diff = toMins(end, 0) - toMins(start, 0);
  if (diff <= 0) diff += 1440;
  return diff > 0 && diff <= 960 ? diff : fallbackMins;
}

export function generateRoutine(state, modeOverride) {
  const mode = modeOverride || state.dayMode || 'weekday';
  const sleep = Number(state.profile.sleepHours ?? 7.5);
  const gym = Number(state.profile.gymHours ?? 1.5);
  const collegeStart = state.profile.collegeStart || '07:00';
  const collegeEnd = state.profile.collegeEnd || '19:00';
  const collegeMins = durationBetween(collegeStart, collegeEnd, 720);
  const collegeHrs = Number((collegeMins / 60).toFixed(1));

  const academicStart = state.profile.academicStart || '20:30';
  const academicEnd = state.profile.academicEnd || '21:30';
  const academic = Number(state.profile.academicHours ?? 1);
  const academicMins = Math.round(academic * 60);

  const upcoming = getNextTopics(state, 5);
  const primary = upcoming[0]?.title || 'Java Collections';
  const dsaTopic = state.topics.find((t) => t.phaseId === 'p3' && t.status !== 'completed')?.title || 'LeetCode Timed Set';
  const recoveryTopic = state.topics.find((t) => t.status === 'skipped' || t.status === 'rescheduled')?.title || 'SQL Micro-Revision';
  const buildTopic = upcoming[2]?.title || 'Spring Boot REST API';
  const aiTopic = state.topics.find((t) => t.phaseId === 'p8' && t.status !== 'completed')?.title || 'Agentic AI Lab';

  let blocks = [];
  let summary = '';
  let loadPct = 68;
  let allocation = [];

  if (mode === 'weekday') {
    const dwMins = 50 + 40; // 1.5h crisp evening coding + DSA
    const dwHrs = Number((dwMins / 60).toFixed(1));
    summary = `Protects ${sleep}h sleep, ${gym}h gym, and ${academic}h B.Tech ECE academic study around College (${collegeStart}–${collegeEnd}), leaving crisp Deep Work blocks with zero filler.`;
    loadPct = Math.min(92, Math.round(62 + academic * 10));
    blocks = [
      { time: '06:00 – 06:25', duration: 25, title: 'Wake, Hydrate & Quick DSA Recall', type: 'Revision', color: '#818cf8', detail: 'Review 1 previously solved pattern flashcard (no phone).' },
      { time: '06:25 – 07:00', duration: 35, title: 'Breakfast & Commute Prep', type: 'Buffer', color: '#71717a', detail: 'Pack meals & water so evening energy stays high.' },
      { time: `${collegeStart} – ${collegeEnd}`, duration: collegeMins, title: 'College (B.Tech ECE)', type: 'College', color: '#52525b', detail: 'Use dead breaks between labs for reading docs or mental dry-runs.' },
      { time: '19:00 – 20:30', duration: Math.round(gym * 60), title: 'Gym — Strength + Reset', type: 'Gym', color: '#10b981', detail: 'Non-negotiable physical reset after college.' },
      ...(academic > 0
        ? [{ time: `${academicStart} – ${academicEnd}`, duration: academicMins, title: 'Academic Study (B.Tech ECE)', type: 'Academic', color: '#0ea5e9', detail: 'Daily college syllabus, assignments, lab prep & CGPA maintenance.' }]
        : []),
      { time: '21:30 – 21:55', duration: 25, title: 'Protein Dinner & Shower', type: 'Buffer', color: '#71717a', detail: 'Zero YouTube scrolling during meal.' },
      { time: '21:55 – 22:45', duration: 50, title: `Deep Work 1: ${primary}`, type: 'Deep Work', color: '#6366f1', detail: '50m single-tab focus block. Code along, close distractions.' },
      { time: '22:45 – 23:25', duration: 40, title: `Focus Block 2: DSA — ${dsaTopic}`, type: 'DSA Sprint', color: '#10b981', detail: '1–2 timed problems. Read hints only after 20m stuck.' },
      { time: '23:25 – 23:35', duration: 10, title: 'Daily Adaptive Journal', type: 'Journal', color: '#8b5cf6', detail: 'Log wins, skips, academic progress & energy.' },
      { time: '23:35 – 06:00', duration: Math.round(sleep * 60), title: 'Sleep (Recover & Consolidate)', type: 'Sleep', color: '#3f3f46', detail: 'Protect weekday recovery; top up 8h on weekends.' }
    ];
    allocation = [
      { label: 'College', hours: collegeHrs, color: '#52525b' },
      { label: 'Sleep', hours: sleep, color: '#3f3f46' },
      { label: 'Gym', hours: gym, color: '#10b981' },
      ...(academic > 0 ? [{ label: 'Academic', hours: academic, color: '#0ea5e9' }] : []),
      { label: 'Deep Work', hours: dwHrs, color: '#6366f1' },
      { label: 'Buffer', hours: Number(Math.max(0.3, 24 - collegeHrs - sleep - gym - academic - dwHrs).toFixed(1)), color: '#71717a' }
    ];
  } else if (mode === 'weekend') {
    const wkAcademic = Number(Math.max(academic, 1.5).toFixed(1));
    summary = `Your biggest compounding weapon. Balances 5.5h Deep Work with ${wkAcademic}h Academic revision, ${gym}h gym, and full sleep.`;
    loadPct = 79;
    blocks = [
      { time: '07:30 – 08:30', duration: 60, title: 'Slow Wake, Breakfast & Plan', type: 'Buffer', color: '#71717a', detail: 'Pick 1 flagship build milestone for today.' },
      { time: '08:30 – 10:00', duration: 90, title: `Deep Work 1: ${dsaTopic} + Contest`, type: 'DSA Sprint', color: '#10b981', detail: 'Peak morning cognition for graphs, DP, or timed contest.' },
      { time: '10:00 – 10:20', duration: 20, title: 'Mobility Break', type: 'Break', color: '#71717a', detail: 'Sunlight + hydration.' },
      { time: '10:20 – 12:00', duration: 100, title: `Deep Work 2: ${primary}`, type: 'Deep Work', color: '#6366f1', detail: 'Hands-on implementation + concise Markdown note.' },
      { time: '12:00 – 14:00', duration: 120, title: 'Lunch & Full Disconnect', type: 'Break', color: '#71717a', detail: 'Protect afternoon sharpness.' },
      { time: '14:00 – 15:30', duration: Math.round(wkAcademic * 60), title: 'Academic Study: Weekly ECE Revision', type: 'Academic', color: '#0ea5e9', detail: 'Clear assignments, lab records & tricky theory topics before Monday.' },
      { time: '15:30 – 17:15', duration: 105, title: `Project Build: ${buildTopic}`, type: 'Deep Work', color: '#8b5cf6', detail: 'Push meaningful commits to GitHub.' },
      { time: '17:30 – 19:00', duration: Math.round(gym * 60), title: 'Gym — Heavy Session', type: 'Gym', color: '#10b981', detail: 'Longer recovery & conditioning.' },
      { time: '20:00 – 20:45', duration: 45, title: `System Design / ${aiTopic}`, type: 'Deep Work', color: '#06b6d4', detail: 'Read 1 architecture case study or build an MCP tool.' },
      { time: '20:45 – 21:05', duration: 20, title: 'Weekly Journal & Roadmap Audit', type: 'Journal', color: '#f59e0b', detail: 'Check velocity vs internship readiness target.' },
      { time: '23:00 – 07:30', duration: 510, title: 'Sleep (8.5h Full Recharge)', type: 'Sleep', color: '#3f3f46', detail: 'Eliminate weekday sleep debt.' }
    ];
    allocation = [
      { label: 'Sleep', hours: 8.5, color: '#3f3f46' },
      { label: 'Deep Work', hours: 5.7, color: '#6366f1' },
      { label: 'Academic', hours: wkAcademic, color: '#0ea5e9' },
      { label: 'Gym', hours: gym, color: '#10b981' },
      { label: 'Rest & Life', hours: Number(Math.max(0.5, 24 - 8.5 - 5.7 - wkAcademic - gym).toFixed(1)), color: '#71717a' }
    ];
  } else if (mode === 'exam') {
    const examAcademic = Number(Math.max(academic + 1.5, 2.5).toFixed(1));
    summary = `Protects CGPA and sanity. Expands Academic Study to ${examAcademic}h/day while preserving streak with 30m maintenance DSA.`;
    loadPct = 62;
    blocks = [
      { time: `${collegeStart} – ${collegeEnd}`, duration: collegeMins, title: 'College / Exam Schedule', type: 'College', color: '#f59e0b', detail: 'Prioritize university exams without career guilt.' },
      { time: '19:00 – 20:00', duration: 60, title: 'Gym (Light Maintenance)', type: 'Gym', color: '#10b981', detail: 'Stress dump — keep intensity moderate.' },
      { time: '20:15 – 22:45', duration: Math.round(examAcademic * 60), title: 'Academic Study: Exam Prep & PYQs', type: 'Academic', color: '#0ea5e9', detail: 'Active recall on past-year papers and high-weightage units.' },
      { time: '22:45 – 23:15', duration: 30, title: 'Streak Guard: 1 DSA Easy/Med', type: 'DSA Sprint', color: '#10b981', detail: 'Just 1 problem to keep neural groove warm.' },
      { time: '23:15 – 23:25', duration: 10, title: 'Quick Energy Log', type: 'Journal', color: '#8b5cf6', detail: 'Keep adaptive schedule synced.' },
      { time: '23:30 – 06:30', duration: Math.round(Math.max(7, sleep) * 60), title: 'Sleep (Protected)', type: 'Sleep', color: '#3f3f46', detail: 'Sleep beats late-night cramming for exam recall.' }
    ];
    allocation = [
      { label: 'College', hours: collegeHrs, color: '#f59e0b' },
      { label: 'Academic', hours: examAcademic, color: '#0ea5e9' },
      { label: 'Sleep', hours: sleep, color: '#3f3f46' },
      { label: 'Gym', hours: 1, color: '#10b981' },
      { label: 'Streak Guard', hours: 0.5, color: '#6366f1' },
      { label: 'Buffer', hours: Number(Math.max(0.2, 24 - collegeHrs - examAcademic - sleep - 1.5).toFixed(1)), color: '#71717a' }
    ];
  } else if (mode === 'vacation') {
    const vacAcad = Number(Math.min(1, academic).toFixed(1));
    summary = 'Accelerator mode: build portfolio flagships, crush interview DSA sheets, and keep light academic momentum.';
    loadPct = 82;
    blocks = [
      { time: '07:30 – 09:30', duration: 120, title: `Deep Work 1: ${dsaTopic} Marathon`, type: 'DSA Sprint', color: '#10b981', detail: 'Solve 5–6 curated interview questions.' },
      { time: '10:00 – 12:30', duration: 150, title: `Deep Work 2: ${primary}`, type: 'Deep Work', color: '#6366f1', detail: 'Full conceptual + coding completion.' },
      { time: '14:00 – 16:30', duration: 150, title: `Ship Mode: ${buildTopic}`, type: 'Deep Work', color: '#8b5cf6', detail: 'Build production features + write tests.' },
      ...(vacAcad > 0
        ? [{ time: '16:30 – 17:30', duration: Math.round(vacAcad * 60), title: 'Academic Study: Backlogs / Next Sem Preview', type: 'Academic', color: '#0ea5e9', detail: 'Stay ahead of upcoming ECE core subjects.' }]
        : []),
      { time: '17:30 – 19:00', duration: Math.round(gym * 60), title: 'Gym — Peak Conditioning', type: 'Gym', color: '#10b981', detail: 'Full session + cardio.' },
      { time: '20:00 – 21:30', duration: 90, title: `System Design & ${aiTopic}`, type: 'Deep Work', color: '#06b6d4', detail: 'Whiteboard LLD/HLD + Agentic AI prototype.' },
      { time: '21:30 – 21:45', duration: 15, title: 'Journal & Next-Day Diff', type: 'Journal', color: '#f59e0b', detail: 'Auto-unlock downstream phases.' },
      { time: '23:00 – 07:00', duration: 480, title: 'Sleep (8h Full)', type: 'Sleep', color: '#3f3f46', detail: 'Sustainable high velocity.' }
    ];
    allocation = [
      { label: 'Sleep', hours: 8, color: '#3f3f46' },
      { label: 'Deep Work', hours: 8.5, color: '#6366f1' },
      ...(vacAcad > 0 ? [{ label: 'Academic', hours: vacAcad, color: '#0ea5e9' }] : []),
      { label: 'Gym', hours: gym, color: '#10b981' },
      { label: 'Rest & Life', hours: Number(Math.max(0.5, 24 - 8 - 8.5 - vacAcad - gym).toFixed(1)), color: '#71717a' }
    ];
  } else if (mode === 'low_energy') {
    const lowAcad = Number(Math.min(academic, 0.5).toFixed(1));
    summary = 'Anti-burnout protocol. Keeps momentum alive with one clean micro coding win, light academic check, and extra sleep.';
    loadPct = 44;
    blocks = [
      { time: `${collegeStart} – ${collegeEnd}`, duration: collegeMins, title: 'College (Low-friction)', type: 'College', color: '#52525b', detail: 'Conserve energy; skip extra commitments.' },
      { time: '19:00 – 20:00', duration: 60, title: 'Light Gym / Walk', type: 'Gym', color: '#10b981', detail: 'Move blood, zero PR pressure.' },
      ...(lowAcad > 0
        ? [{ time: '20:15 – 20:45', duration: Math.round(lowAcad * 60), title: 'Academic Study: Quick Class Review', type: 'Academic', color: '#0ea5e9', detail: 'Scan today’s lecture notes — zero heavy cramming.' }]
        : []),
      { time: '20:45 – 21:20', duration: 35, title: `Single Win: ${recoveryTopic}`, type: 'Revision', color: '#f59e0b', detail: 'Easy completion to keep streak intact.' },
      { time: '21:20 – 21:40', duration: 20, title: '1 Easy DSA Warmup', type: 'DSA Sprint', color: '#10b981', detail: 'Zero frustration — build confidence.' },
      { time: '21:40 – 21:50', duration: 10, title: 'Journal Check-in', type: 'Journal', color: '#8b5cf6', detail: 'Flag fatigue trend to Mentor.' },
      { time: '22:00 – 06:15', duration: 495, title: 'Extended Sleep (8.25h)', type: 'Sleep', color: '#3f3f46', detail: 'Reset dopamine and nervous system.' }
    ];
    allocation = [
      { label: 'College', hours: collegeHrs, color: '#52525b' },
      { label: 'Sleep', hours: 8.2, color: '#3f3f46' },
      { label: 'Gym', hours: 1, color: '#10b981' },
      ...(lowAcad > 0 ? [{ label: 'Academic', hours: lowAcad, color: '#0ea5e9' }] : []),
      { label: 'Light Focus', hours: 0.9, color: '#6366f1' },
      { label: 'Buffer', hours: Number(Math.max(0.2, 24 - collegeHrs - 8.2 - 1 - lowAcad - 0.9).toFixed(1)), color: '#71717a' }
    ];
  } else {
    // high_energy
    summary = 'Peak-day protocol: channel high focus straight into hard interview leverage while protecting your daily academic block.';
    loadPct = 86;
    blocks = [
      { time: '06:00 – 06:40', duration: 40, title: `Morning Sharp: ${dsaTopic}`, type: 'DSA Sprint', color: '#10b981', detail: 'Tackle your hardest pending medium/hard.' },
      { time: `${collegeStart} – ${collegeEnd}`, duration: collegeMins, title: 'College', type: 'College', color: '#52525b', detail: 'Stay energized with hydration & protein.' },
      { time: '19:00 – 20:30', duration: Math.round(gym * 60), title: 'Gym — Full Intensity', type: 'Gym', color: '#10b981', detail: 'Ride high energy cleanly.' },
      ...(academic > 0
        ? [{ time: `${academicStart} – ${academicEnd}`, duration: academicMins, title: 'Academic Study (B.Tech ECE)', type: 'Academic', color: '#0ea5e9', detail: 'Stay on top of core ECE coursework so exams never surprise you.' }]
        : []),
      { time: '21:30 – 22:40', duration: 70, title: `Deep Work Sprint: ${primary}`, type: 'Deep Work', color: '#6366f1', detail: 'Stretch goal: unlock next roadmap node early.' },
      { time: '22:40 – 23:20', duration: 40, title: `Bonus Push: ${buildTopic}`, type: 'Deep Work', color: '#8b5cf6', detail: 'Only because energy is high — stop sharp at 23:20.' },
      { time: '23:20 – 23:30', duration: 10, title: 'Journal & Fast-Track Log', type: 'Journal', color: '#06b6d4', detail: 'Capture breakthroughs.' },
      { time: '23:30 – 06:00', duration: 390, title: 'Sleep (Protected)', type: 'Sleep', color: '#3f3f46', detail: 'Don’t spend tomorrow’s energy tonight.' }
    ];
    allocation = [
      { label: 'College', hours: collegeHrs, color: '#52525b' },
      { label: 'Sleep', hours: 6.5, color: '#3f3f46' },
      { label: 'Gym', hours: gym, color: '#10b981' },
      ...(academic > 0 ? [{ label: 'Academic', hours: academic, color: '#0ea5e9' }] : []),
      { label: 'Deep Work', hours: 2.5, color: '#6366f1' },
      { label: 'Buffer', hours: Number(Math.max(0.2, 24 - collegeHrs - 6.5 - gym - academic - 2.5).toFixed(1)), color: '#71717a' }
    ];
  }

  const deepWorkMinutes = blocks
    .filter((b) => ['Deep Work', 'DSA Sprint', 'Revision'].includes(b.type))
    .reduce((acc, b) => acc + b.duration, 0);

  return { mode, blocks, summary, loadPct, allocation, deepWorkHours: Number((deepWorkMinutes / 60).toFixed(1)) };
}
