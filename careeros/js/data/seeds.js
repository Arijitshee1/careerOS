// Clean Day-0 initial state for CareerOS — zero fake progress, ready to track from scratch

export function isoDateOffset(daysOffset = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export function createInitialState() {
  const today = isoDateOffset(0);

  return {
    version: 2,
    theme: 'dark',
    dayMode: 'weekday', // weekday | weekend | exam | vacation | low_energy | high_energy
    profile: {
      name: 'Arijit',
      degree: 'B.Tech ECE Student',
      collegeStart: '07:00',
      collegeEnd: '19:00',
      academicStart: '20:30',
      academicEnd: '21:30',
      academicHours: 1,
      gymHours: 1.5,
      sleepHours: 7.5,
      commuteMinutes: 30,
      targetRole: 'Java Full Stack & AI Systems Engineer',
      targetDate: isoDateOffset(180),
      goalSummary: 'Internship → Product Company → Top Software Companies',
      apiProvider: 'none', // none | gemini | openai
      apiKey: ''
    },
    studyHistory: {},
    examDates: [],
    tasks: [
      { id: 'tsk-1', title: 'Start Phase 1: Computer Fundamentals & Git setup', phaseId: 'p1', topicId: 'p1-cf', minutes: 45, type: 'deep_work', priority: 'high', done: false, skipped: false, date: today },
      { id: 'tsk-2', title: 'Gym — Daily Training (1.5h)', phaseId: null, topicId: null, minutes: 90, type: 'health', priority: 'high', done: false, skipped: false, date: today },
      { id: 'tsk-3', title: 'Write Day 1 Journal (English or Hinglish)', phaseId: null, topicId: null, minutes: 10, type: 'journal', priority: 'medium', done: false, skipped: false, date: today }
    ],
    journals: [],
    adjustmentLog: [],
    mentorMessages: [
      {
        role: 'assistant',
        ts: Date.now(),
        content: `**Day 0 — Clean Slate Ready.**\n\nAll progress, streaks, hours, and metrics start at **0** so everything you see here is 100% earned by you.\n\n**First concrete move:**\n1. Open **Adaptive Journal** and write what you studied today (English ya Hinglish — dono chalega).\n2. Check off **Phase 1** topics as you finish them.\n3. Stick to your realistic weekday rhythm around **7 AM–7 PM college**, **1.5h gym**, and **7–8h sleep**.\n\nAsk me anything anytime — zero fake motivation, only practical engineering steps.`
      }
    ],
    projects: [],
    interviews: {
      checklist: [
        { id: 'ic-1', category: 'Assets', label: 'ATS-friendly 1-page Software Engineer Resume', done: false, progress: 0, notes: '' },
        { id: 'ic-2', category: 'Assets', label: 'LinkedIn Profile & Featured Projects', done: false, progress: 0, notes: '' },
        { id: 'ic-3', category: 'Assets', label: 'Personal Engineering Portfolio Site', done: false, progress: 0, notes: '' },
        { id: 'ic-4', category: 'DSA & Contests', label: 'Weekly LeetCode / Biweekly Contests', done: false, progress: 0, notes: '' },
        { id: 'ic-5', category: 'Practice', label: 'Mock Technical Interviews', done: false, progress: 0, notes: '' },
        { id: 'ic-6', category: 'Behavioral', label: 'HR Preparation & STAR Stories', done: false, progress: 0, notes: '' },
        { id: 'ic-7', category: 'CS Fundamentals', label: 'Operating Systems (Processes, Deadlocks, Memory)', done: false, progress: 0, notes: '' },
        { id: 'ic-8', category: 'CS Fundamentals', label: 'DBMS (ACID, Indexing, Normalization, SQL)', done: false, progress: 0, notes: '' },
        { id: 'ic-9', category: 'CS Fundamentals', label: 'Computer Networks (TCP/UDP, HTTP/2, DNS, TLS)', done: false, progress: 0, notes: '' },
        { id: 'ic-10', category: 'CS Fundamentals', label: 'OOP & Design Patterns verbal fluency', done: false, progress: 0, notes: '' }
      ],
      companies: [],
      contests: []
    },
    notes: [],
    customResources: [],
    notificationsDismissed: [],
    timer: {
      mode: '50-10',
      sessionsToday: 0,
      minutesToday: 0
    },
    achievements: {
      unlockedAt: {}
    }
  };
}
