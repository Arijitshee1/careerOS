// CareerOS Core AI Engine — Bilingual (English + Hinglish) Natural-Language Journal Parser & Adaptive Roadmap Patch Optimizer
import { isoDateOffset } from '../data/seeds.js';
import { getPhaseById } from '../data/roadmap.js';

const ENERGY_LOW = [
  'tired', 'exhausted', 'drained', 'sleepy', 'burnout', 'burnt out', 'low energy', 'headache', 'stressed',
  'overwhelmed', 'fatigued', 'rough day',
  // Hinglish
  'thak gaya', 'thak gayi', 'thak gya', 'thakan', 'bahut thak', 'bhot thak', 'neend', 'nind', 'dimag kharab',
  'dimag thak', 'mann nahi', 'man nahi', 'mann nhi', 'man nhi', 'mood off', 'energy low', 'kam energy',
  'alsi', 'lazy', 'sar dard', 'sir dard', 'bura din', 'bekar din', 'heavy day', 'low feel', 'boring day'
];

const ENERGY_HIGH = [
  'energized', 'pumped', 'great', 'high energy', 'focused', 'locked in', 'unstoppable', 'flow state', 'amazing',
  'crushed it', 'productive', 'strong',
  // Hinglish
  'mast', 'badiya', 'badhiya', 'josh', 'full energy', 'high josh', 'maza aaya', 'maja aaya', 'mazza aaya',
  'tagda', 'zabardast', 'solid din', 'accha din', 'acha din', 'bahut accha', 'bhot acha', 'foda', 'phod diya',
  'crush kar diya', 'focus accha', 'focus acha', 'op day'
];

const EXAM_WORDS = [
  'exam', 'exams', 'midterm', 'midsem', 'endsem', 'viva', 'practical', 'internal test', 'assignment',
  'semester', 'submission', 'pariksha', 'test hai', 'quiz hai', 'paper hai'
];

const DISTRACTION_SOURCES = [
  { key: 'youtube', label: 'YouTube' },
  { key: 'yt', label: 'YouTube' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'insta', label: 'Instagram' },
  { key: 'reels', label: 'Reels' },
  { key: 'shorts', label: 'Shorts' },
  { key: 'twitter', label: 'X / Twitter' },
  { key: 'reddit', label: 'Reddit' },
  { key: 'netflix', label: 'Netflix' },
  { key: 'series', label: 'Web Series' },
  { key: 'movie', label: 'Movie' },
  { key: 'bgmi', label: 'BGMI' },
  { key: 'valorant', label: 'Valorant' },
  { key: 'gaming', label: 'Gaming' },
  { key: 'game', label: 'Gaming' },
  { key: 'social media', label: 'Social Media' },
  { key: 'phone', label: 'Phone' },
  { key: 'timepass', label: 'Timepass' }
];

const HINGLISH_MARKERS = [
  'aaj', 'kal', 'maine', 'mene', 'kiya', 'kiye', 'kar liya', 'karna hai', 'nahi', 'nhi', 'gaya', 'gya',
  'padha', 'padhna', 'padhunga', 'ghanta', 'ghante', 'thak', 'maza', 'maja', 'badiya', 'badhiya', 'chhod',
  'chod', 'sawal', 'din', 'bohot', 'bhot', 'bahut', 'kyuki', 'kyunki', 'tha', 'thi', 'hua', 'hu', 'hoon',
  'karunga', 'dekha', 'khela', 'raha', 'rahe', 'mera', 'meri', 'se', 'aur', 'par', 'pe', 'bhi', 'hai', 'hain'
];

function escapeReg(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function detectLanguage(text) {
  const lc = (text || '').toLowerCase();
  let hits = 0;
  for (const w of HINGLISH_MARKERS) {
    if (new RegExp(`(^|[^a-z])${escapeReg(w)}([^a-z]|$)`, 'i').test(lc)) hits++;
  }
  if (hits >= 2) return 'hinglish';
  if (hits === 1) return 'mixed';
  return 'english';
}

function matchTopicsInClause(clause, topics) {
  const lc = clause.toLowerCase();
  const matched = [];
  const seen = new Set();

  const candidates = [];
  for (const topic of topics) {
    const names = [topic.title, ...(topic.aliases || [])];
    for (const raw of names) {
      const n = raw.toLowerCase().trim();
      if (n.length >= 2) candidates.push({ phrase: n, topic });
    }
  }
  candidates.sort((a, b) => b.phrase.length - a.phrase.length);

  for (const { phrase, topic } of candidates) {
    if (seen.has(topic.id)) continue;
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeReg(phrase)}([^a-z0-9]|$)`, 'i');
    if (pattern.test(lc)) {
      matched.push(topic);
      seen.add(topic.id);
    }
  }
  return matched;
}

// Supports both English and Hinglish time phrases ("1 hour", "2 ghante", "aadha ghanta", "dedh ghanta", "45 min")
function parseMinutes(clause) {
  const lc = clause.toLowerCase();
  let total = 0;

  if (/\b(?:aadha|adha|half)\s*(?:ghanta|ghante|hr|hour)\b/i.test(lc)) return 30;
  if (/\b(?:dedh|ded)\s*(?:ghanta|ghante|hr|hour)\b/i.test(lc)) return 90;
  if (/\b(?:dhai)\s*(?:ghanta|ghante|hr|hour)\b/i.test(lc)) return 150;
  if (/\b(?:sava|sawa)\s*(?:ghanta|ghante|hr|hour)\b/i.test(lc)) return 75;
  if (/\b(?:ek|one)\s*(?:ghanta|ghante|hr|hour)\b/i.test(lc)) total += 60;
  if (/\b(?:do|two)\s*(?:ghanta|ghante|hrs?|hours?)\b/i.test(lc)) total += 120;
  if (/\b(?:teen|three)\s*(?:ghanta|ghante|hrs?|hours?)\b/i.test(lc)) total += 180;

  const hrMatch = lc.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr|h|ghante|ghanta|ghnt)\b/i);
  if (hrMatch) total += parseFloat(hrMatch[1]) * 60;
  const minMatch = lc.match(/(\d+)\s*(?:minutes?|mins?|min|m|mint)\b/i);
  if (minMatch) total += parseInt(minMatch[1], 10);
  return Math.round(total);
}

/**
 * Parses free-form English or Hinglish journal text into structured signals.
 * Runs 100% locally with zero API key needed.
 */
export function parseJournalEntry(text, topics) {
  const clean = (text || '').trim();
  if (!clean) {
    return {
      language: 'english',
      completedTopics: [],
      skippedTopics: [],
      tomorrowTopics: [],
      dsaCount: 0,
      studyHours: 0,
      gym: false,
      gymSkipped: false,
      distractionMinutes: 0,
      distractionSource: null,
      energy: 'moderate',
      examMention: false,
      missedDaysCount: 0,
      clausesCount: 0
    };
  }

  const language = detectLanguage(clean);
  const clauses = clean
    .split(/[\n.!?;,]+/)
    .map((c) => c.trim())
    .filter(Boolean);

  const completedMap = new Map();
  const skippedMap = new Map();
  const tomorrowMap = new Map();

  let dsaCount = 0;
  let studyHours = 0;
  let gym = false;
  let gymSkipped = false;
  let distractionMinutes = 0;
  let distractionSource = null;
  let examMention = false;
  let missedDaysCount = 0;

  const fullLower = clean.toLowerCase();

  // Energy detection (English + Hinglish)
  let energy = 'moderate';
  if (ENERGY_LOW.some((w) => fullLower.includes(w))) energy = 'low';
  if (ENERGY_HIGH.some((w) => fullLower.includes(w))) energy = energy === 'low' ? 'moderate' : 'high';
  if (/(exhausted|burnt out|burnout|bilkul thak|bahut zyada thak|bhot zyada thak|dimag fat)/i.test(fullLower)) energy = 'exhausted';

  // Exam detection
  examMention = EXAM_WORDS.some((w) => fullLower.includes(w));

  // Multi-day skip detection (English + Hinglish: "3 days skipped", "3 din nahi padha", "missed 4 days")
  const skipDaysEn = fullLower.match(/(?:skipped|missed|away|inactive|no study|off)\s+(?:for\s+)?(\d+)\s+days?/i);
  const skipDaysHi = fullLower.match(/(\d+)\s*din\s*(?:se\s*)?(?:skip|miss|nahi padha|nhi padha|study nahi|padhai nahi|chhutti|gap|off)/i);
  if (skipDaysEn) missedDaysCount = parseInt(skipDaysEn[1], 10);
  else if (skipDaysHi) missedDaysCount = parseInt(skipDaysHi[1], 10);

  // DSA count detection (English + Hinglish: "5 dsa questions", "5 sawal", "3 leetcode kiye", "4 qs")
  const dsaMatch = clean.match(/(\d+)\s*(?:dsa|leetcode|lc|coding|algorithm|algo|medium|easy|hard|gfg)?\s*(?:questions?|problems?|qs?|ques|sawal|sawaal|prashn|solves?)/i)
    || clean.match(/(?:dsa|leetcode|lc)\s*(?:ke|ka)?\s*(\d+)/i);
  if (dsaMatch) dsaCount = parseInt(dsaMatch[1], 10);

  for (const clause of clauses) {
    const lc = clause.toLowerCase();

    // Distraction detection (English + Hinglish)
    const matchedDist = DISTRACTION_SOURCES.find((d) => new RegExp(`(^|[^a-z])${escapeReg(d.key)}([^a-z]|$)`, 'i').test(lc));
    if (matchedDist && /(watch|scroll|wast|spent|binge|play|dekha|dekhi|khela|barbad|timepass|\d+\s*(h|hr|hour|m|min|ghant)|ek ghant|do ghant|aadha|dedh)/i.test(lc)) {
      distractionSource = matchedDist.label;
      const mins = parseMinutes(clause);
      distractionMinutes += mins > 0 ? mins : 45;
      continue;
    }

    // Gym detection (English + Hinglish)
    if (/\b(gym|workout|lift|training|run|running|cardio|exercise)\b/i.test(lc)) {
      if (/\b(skip|skipped|miss|missed|didn't|didnt|no|nahi|nhi|chhod|chod|rehne)\b/i.test(lc)) {
        gymSkipped = true;
      } else {
        gym = true;
      }
    }

    // Explicit study hours mention
    if (/\b(stud|cod|learn|practic|build|work|deep work|focus|padh|padhai|padha|seekh|sikha|banaya)\b/i.test(lc) && !/\b(sleep|neend|gym|college)\b/i.test(lc)) {
      const mins = parseMinutes(clause);
      if (mins > 0) studyHours += mins / 60;
    }

    // Intent classification per clause (English + Hinglish)
    const isTomorrow = /\b(tomorrow|next day|next up|want to|plan to|going to|gonna|kal|agle din|karna hai|padhna hai|padhunga|karunga|seekhna hai|sikhna hai|start karunga|complete karunga|dekhna hai|soch raha|soch rahi)\b/i.test(lc);
    const isSkip = /\b(skip|skipped|miss|missed|didn't|didnt|could not|couldn't|failed to|postpon|delay|avoid|nahi kiya|nhi kiya|nahi hua|nhi hua|nahi padha|nhi padha|chhod diya|chod diya|chhod|rehne diya|time nahi|time nhi|bhool gaya|bhul gaya|nahi kar paya|nhi kar paya|miss ho gaya)\b/i.test(lc);
    const isDone = /\b(complete|completed|finish|finished|done|mastered|learned|covered|wrapped|solved|revised|built|nailed|studied|kiya|kiye|kar liya|khatam|ho gaya|padha|padh liya|samajh liya|banaya|solve kiya|seekha|seekh liya|sikha|revise kiya|poora kiya|pura kiya|nipta diya|finish kiya|complete kiya)\b/i.test(lc);

    const foundTopics = matchTopicsInClause(clause, topics);

    if (isTomorrow) {
      foundTopics.forEach((tp) => tomorrowMap.set(tp.id, tp));
    } else if (isSkip) {
      foundTopics.forEach((tp) => skippedMap.set(tp.id, tp));
    } else if (isDone || foundTopics.length > 0) {
      foundTopics.forEach((tp) => {
        if (!skippedMap.has(tp.id)) completedMap.set(tp.id, tp);
      });
    }
  }

  // Fallback study-hour estimate from detected effort
  if (studyHours === 0) {
    studyHours = completedMap.size * 1.1 + dsaCount * 0.25;
    if (studyHours === 0 && missedDaysCount === 0 && clean.length >= 12) studyHours = 0.5;
  }

  return {
    language,
    completedTopics: Array.from(completedMap.values()),
    skippedTopics: Array.from(skippedMap.values()),
    tomorrowTopics: Array.from(tomorrowMap.values()),
    dsaCount,
    studyHours: Number(Math.min(12, studyHours).toFixed(1)),
    gym,
    gymSkipped,
    distractionMinutes,
    distractionSource,
    energy,
    examMention,
    missedDaysCount,
    clausesCount: clauses.length
  };
}

/**
 * Generates an intelligent, non-naive Roadmap Adjustment Plan (Git-diff style patches)
 */
export function buildRoadmapPatch(parsed, state, entryDate) {
  const patches = [];
  const nextTasks = [];
  const unlockedIds = [];
  const completedIds = parsed.completedTopics.map((t) => t.id);
  const skippedIds = parsed.skippedTopics.map((t) => t.id);
  const targetDate = entryDate || isoDateOffset(0);

  // 1. Completed topics + DAG downstream unlocking
  for (const tp of parsed.completedTopics) {
    if (tp.status !== 'completed') {
      patches.push({
        kind: 'add',
        label: 'COMPLETE',
        topicId: tp.id,
        field: 'status',
        before: tp.status,
        after: 'completed',
        text: `${tp.title} (${getPhaseById(tp.phaseId)?.short}) → marked completed`
      });
    }

    const downstream = state.topics.filter(
      (cand) =>
        cand.prereqs.includes(tp.id) &&
        cand.status !== 'completed' &&
        !completedIds.includes(cand.id)
    );
    for (const d of downstream) {
      const remainingPrereqs = d.prereqs.filter((pid) => {
        if (completedIds.includes(pid)) return false;
        const pTopic = state.topics.find((x) => x.id === pid);
        return pTopic && pTopic.status !== 'completed';
      });
      if (remainingPrereqs.length === 0 && !unlockedIds.includes(d.id)) {
        unlockedIds.push(d.id);
        patches.push({
          kind: 'add',
          label: 'UNLOCK',
          topicId: d.id,
          field: 'unlock',
          before: d.status,
          after: 'in_progress',
          text: `Prereq satisfied → unlocked "${d.title}" (${getPhaseById(d.phaseId)?.short}) ahead of schedule`
        });
      }
    }
  }

  // 2. High velocity → advance roadmap
  if (parsed.dsaCount >= 5 || parsed.completedTopics.length >= 2) {
    patches.push({
      kind: 'add',
      label: 'FAST-TRACK',
      topicId: null,
      field: 'advance',
      text: `High output (${parsed.dsaCount} DSA Qs, ${parsed.completedTopics.length} topic${parsed.completedTopics.length === 1 ? '' : 's'}) → pulling upcoming core topics forward by 1 day`
    });
  }

  // 3. Skipped topics → smart split micro-blocks
  for (const tp of parsed.skippedTopics) {
    const microMins = Math.min(25, Math.max(15, Math.round((tp.hours * 60) / 8)));
    patches.push({
      kind: 'move',
      label: 'RESCHEDULE',
      topicId: tp.id,
      field: 'skip',
      before: tp.status,
      after: 'rescheduled',
      text: `${tp.title} skipped → converted into ${microMins}-min recovery micro-block (instead of delaying entire roadmap)`
    });
    nextTasks.push({
      title: `Recover ${tp.title} (${microMins}-min micro-block)`,
      phaseId: tp.phaseId,
      topicId: tp.id,
      minutes: microMins,
      type: 'recovery',
      priority: 'medium'
    });
  }

  // 4. Multi-day skip → Recovery Plan compression
  if (parsed.missedDaysCount >= 2) {
    patches.push({
      kind: 'trim',
      label: 'RECOVERY PLAN',
      topicId: null,
      field: 'recovery_plan',
      text: `${parsed.missedDaysCount} days missed → compressing bonus topics, protecting only critical-path Java/DSA/Backend milestones`
    });
  }

  // 5. Exam mention → switch to Exam Week protection mode
  if (parsed.examMention) {
    patches.push({
      kind: 'warn',
      label: 'EXAM MODE',
      topicId: null,
      field: 'mode_exam',
      text: `Exam signal detected → switching routine to Exam Week (maintenance DSA + light revision only)`
    });
  }

  // 6. Tomorrow intent → check prerequisites cleanly
  for (const tp of parsed.tomorrowTopics) {
    const missingPrereqs = (tp.prereqs || [])
      .filter((pid) => !completedIds.includes(pid))
      .map((pid) => state.topics.find((x) => x.id === pid))
      .filter((p) => p && p.status !== 'completed');

    if (missingPrereqs.length > 0) {
      patches.push({
        kind: 'warn',
        label: 'PREREQ CHECK',
        topicId: tp.id,
        field: 'tomorrow_guarded',
        text: `Planned "${tp.title}" tomorrow — finish quick bridge (${missingPrereqs.map((m) => m.title).slice(0, 2).join(', ')}) first`
      });
      nextTasks.push({
        title: `Bridge prereq: ${missingPrereqs[0].title} before ${tp.title}`,
        phaseId: missingPrereqs[0].phaseId,
        topicId: missingPrereqs[0].id,
        minutes: 40,
        type: 'deep_work',
        priority: 'high'
      });
    } else {
      patches.push({
        kind: 'move',
        label: 'SCHEDULED',
        topicId: tp.id,
        field: 'tomorrow',
        text: `Tomorrow's priority locked: "${tp.title}" scheduled in prime evening Deep Work slot`
      });
      nextTasks.push({
        title: `Deep Work: ${tp.title}`,
        phaseId: tp.phaseId,
        topicId: tp.id,
        minutes: parsed.energy === 'low' || parsed.energy === 'exhausted' ? 40 : 55,
        type: 'deep_work',
        priority: 'high'
      });
    }
  }

  // 7. Fatigue & distraction guard
  if (parsed.energy === 'low' || parsed.energy === 'exhausted') {
    patches.push({
      kind: 'warn',
      label: 'FATIGUE GUARD',
      topicId: null,
      field: 'mode_low_energy',
      text: `Energy reported as "${parsed.energy}" → capping next session block load and protecting 7.5–8h sleep tonight`
    });
  }
  if (parsed.distractionMinutes >= 45) {
    patches.push({
      kind: 'warn',
      label: 'FOCUS GUARD',
      topicId: null,
      field: 'distraction',
      text: `${parsed.distractionMinutes}m drift (${parsed.distractionSource || 'distraction'}) → recommend phone-free 50/10 block after gym`
    });
  }

  // 8. Preview auto-checked Dashboard tasks for targetDate (Gym, Journal, DSA & matching Topic tasks)
  const autoCheckedTaskTitles = [];
  const autoSkippedTaskTitles = [];
  const dateTasks = (state.tasks || []).filter((tk) => tk.date === targetDate);

  for (const tk of dateTasks) {
    if (tk.done) continue;
    const tl = (tk.title || '').toLowerCase();
    const isHealth = tk.type === 'health' || /\b(gym|workout|exercise|cardio|run)\b/i.test(tl);
    const isJournal = tk.type === 'journal';
    const isDsaTask = tk.type === 'dsa' && parsed.dsaCount > 0;
    const topicCompleted =
      (tk.topicId && completedIds.includes(tk.topicId)) ||
      parsed.completedTopics.some((tp) => tl.includes(tp.title.toLowerCase()));
    const topicSkipped =
      (tk.topicId && skippedIds.includes(tk.topicId)) ||
      parsed.skippedTopics.some((tp) => tl.includes(tp.title.toLowerCase()));

    if ((isHealth && parsed.gym) || isJournal || isDsaTask || topicCompleted) {
      autoCheckedTaskTitles.push(tk.title);
    } else if ((isHealth && parsed.gymSkipped) || topicSkipped) {
      autoSkippedTaskTitles.push(tk.title);
    }
  }

  if (autoCheckedTaskTitles.length > 0) {
    patches.push({
      kind: 'add',
      label: 'AUTO-CHECK',
      topicId: null,
      field: 'auto_check_tasks',
      text: `Today's Dashboard task(s) auto-checked: ${autoCheckedTaskTitles.slice(0, 4).join(', ')}`
    });
  }
  if (autoSkippedTaskTitles.length > 0) {
    patches.push({
      kind: 'warn',
      label: 'TASK SKIPPED',
      topicId: null,
      field: 'auto_skip_tasks',
      text: `Marked skipped on Dashboard: ${autoSkippedTaskTitles.slice(0, 3).join(', ')}`
    });
  }

  return { patches, nextTasks, unlockedIds, completedIds, skippedIds };
}

/**
 * Applies a journal + roadmap patch directly to CareerOS state for a chosen date (defaults to today).
 */
export function applyJournalPatch(state, text, parsed, patchResult, entryDate) {
  const targetDate = entryDate || isoDateOffset(0);
  const today = isoDateOffset(0);
  const id = 'j-' + Date.now();

  // 1. Mutate roadmap topics
  for (const tp of state.topics) {
    if (patchResult.completedIds.includes(tp.id)) {
      tp.status = 'completed';
      tp.mastery = Math.max(tp.mastery, 88);
      tp.actualHours = Number((tp.actualHours + Math.max(0.5, parsed.studyHours / Math.max(1, patchResult.completedIds.length))).toFixed(1));
      tp.adjustmentReason = `Completed via Journal (${targetDate})`;
    }
    if (patchResult.skippedIds.includes(tp.id) && tp.status !== 'completed') {
      tp.status = 'rescheduled';
      tp.dayOffset = Math.max(0, tp.dayOffset) + 1;
      tp.adjustmentReason = `Skipped in journal (${targetDate}) → converted into micro-recovery block`;
    }
    if (patchResult.unlockedIds.includes(tp.id) && tp.status === 'planned') {
      tp.status = 'in_progress';
      tp.dayOffset = Math.min(tp.dayOffset, 1);
      tp.adjustmentReason = `Unlocked early via DAG dependency update (${targetDate})`;
    }
  }

  if (patchResult.patches.some((p) => p.field === 'advance')) {
    state.topics.forEach((tp) => {
      if (tp.status === 'planned' && tp.dayOffset > 1) tp.dayOffset -= 1;
    });
  }

  if (patchResult.patches.some((p) => p.field === 'recovery_plan')) {
    state.topics.forEach((tp) => {
      if (tp.status === 'planned' && tp.priority === 'bonus') {
        tp.dayOffset += 14;
        tp.adjustmentReason = `Deferred during recovery (${targetDate})`;
      }
    });
  }

  // Only switch today's live dayMode if journal is for today (or latest)
  if (targetDate >= today) {
    if (parsed.examMention) state.dayMode = 'exam';
    else if (parsed.energy === 'exhausted' || parsed.energy === 'low') state.dayMode = 'low_energy';
    else if (parsed.energy === 'high') state.dayMode = 'high_energy';
  }

  // 2. Update study history for the chosen targetDate
  const prev = state.studyHistory[targetDate] || { hours: 0, dsa: 0, focus: 75, wasted: 0, gym: false, missed: false };
  const hasRealActivity = parsed.studyHours > 0 || parsed.dsaCount > 0 || parsed.completedTopics.length > 0;
  state.studyHistory[targetDate] = {
    hours: Number(Math.max(prev.hours, parsed.studyHours).toFixed(1)),
    dsa: Math.max(prev.dsa, parsed.dsaCount),
    focus: parsed.distractionMinutes >= 60 ? Math.max(35, prev.focus - 15) : Math.min(98, prev.focus + (parsed.energy === 'high' ? 8 : hasRealActivity ? 4 : 0)),
    wasted: Math.max(prev.wasted, parsed.distractionMinutes),
    gym: parsed.gym || prev.gym,
    missed: !hasRealActivity && parsed.missedDaysCount > 0
  };

  // 3. Inject optimized tasks on today's list
  for (const nt of patchResult.nextTasks) {
    const exists = state.tasks.some((t) => t.title.toLowerCase() === nt.title.toLowerCase() && t.date === today);
    if (!exists) {
      state.tasks.unshift({
        id: 'tsk-' + Math.random().toString(36).slice(2, 8),
        title: nt.title,
        phaseId: nt.phaseId,
        topicId: nt.topicId,
        minutes: nt.minutes,
        type: nt.type,
        priority: nt.priority,
        done: false,
        skipped: false,
        date: today
      });
    }
  }

  // Auto-check matching tasks on targetDate (Gym, Journal, DSA, and topic-linked/name-matched tasks)
  for (const tk of state.tasks) {
    if (tk.date !== targetDate) continue;
    const tl = (tk.title || '').toLowerCase();
    const isHealth = tk.type === 'health' || /\b(gym|workout|exercise|cardio|run)\b/i.test(tl);
    const isJournal = tk.type === 'journal';
    const isDsaTask = tk.type === 'dsa' && parsed.dsaCount > 0;
    const topicCompleted =
      (tk.topicId && patchResult.completedIds.includes(tk.topicId)) ||
      parsed.completedTopics.some((tp) => tl.includes(tp.title.toLowerCase()));
    const topicSkipped =
      (tk.topicId && patchResult.skippedIds.includes(tk.topicId)) ||
      parsed.skippedTopics.some((tp) => tl.includes(tp.title.toLowerCase()));

    if (isJournal || (isHealth && parsed.gym) || isDsaTask || topicCompleted) {
      tk.done = true;
      tk.skipped = false;
    } else if ((isHealth && parsed.gymSkipped) || topicSkipped) {
      if (!tk.done) tk.skipped = true;
    }
  }

  // 4. Append journal record and sort newest date first
  state.journals.unshift({
    id,
    date: targetDate,
    text: text.trim(),
    parsed: {
      language: parsed.language,
      completed: parsed.completedTopics.map((t) => t.title),
      skipped: parsed.skippedTopics.map((t) => t.title),
      dsaCount: parsed.dsaCount,
      studyHours: parsed.studyHours,
      gym: parsed.gym,
      distractionMinutes: parsed.distractionMinutes,
      distractionSource: parsed.distractionSource,
      energy: parsed.energy,
      tomorrowIntent: parsed.tomorrowTopics.map((t) => t.title),
      examMention: parsed.examMention
    },
    adjustments: patchResult.patches.map((p) => ({ kind: p.kind, label: p.label, text: p.text })),
    applied: true
  });
  state.journals.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  // 5. Audit log
  state.adjustmentLog.unshift({
    id: 'log-' + Date.now(),
    date: targetDate,
    trigger: `Journal (${parsed.language})`,
    summary: patchResult.patches.slice(0, 2).map((p) => `${p.label}: ${p.text.split('→')[0].trim()}`).join(' · ') || `Saved journal for ${targetDate}`
  });

  // 6. Unlock real achievements when actually earned!
  const unlock = (achId) => {
    if (!state.achievements.unlockedAt[achId]) state.achievements.unlockedAt[achId] = targetDate;
  };
  if (state.journals.length >= 3) unlock('journal-3');
  if (parsed.completedTopics.some((t) => t.id === 'p2-oop')) unlock('oop-master');
  const p1 = state.topics.filter((t) => t.phaseId === 'p1');
  if (p1.length && p1.every((t) => t.status === 'completed')) unlock('first-phase');
  const p2 = state.topics.filter((t) => t.phaseId === 'p2');
  if (p2.length && p2.every((t) => t.status === 'completed')) unlock('java-done');
  const totalDsa = Object.values(state.studyHistory).reduce((sum, e) => sum + (e.dsa || 0), 0);
  if (totalDsa >= 50) unlock('dsa-50');
}

export function applyRoadmapScenario(state, scenario) {
  const today = isoDateOffset(0);
  if (scenario === 'exam_week') {
    state.dayMode = 'exam';
    let trimmed = 0;
    state.topics.forEach((tp) => {
      if (tp.status === 'planned' && tp.priority !== 'critical') {
        tp.dayOffset += 10;
        tp.adjustmentReason = 'Exam Week mode: non-critical topic deferred by 10 days';
        trimmed++;
      }
    });
    state.adjustmentLog.unshift({
      id: 'log-' + Date.now(),
      date: today,
      trigger: 'Scenario: Exam Week',
      summary: `Reduced weekday workload and deferred ${trimmed} non-critical topics by 10 days.`
    });
    return `Exam Week applied: deferred ${trimmed} non-critical topics, kept critical path intact.`;
  }

  if (scenario === 'recovery_3day') {
    let deferred = 0;
    let compressed = 0;
    state.topics.forEach((tp) => {
      if (tp.status === 'planned' && tp.priority === 'bonus') {
        tp.dayOffset += 14;
        tp.adjustmentReason = '3-Day Skip Recovery Plan: bonus topic pushed out';
        deferred++;
      } else if (tp.status === 'skipped' || tp.status === 'rescheduled') {
        tp.status = 'rescheduled';
        tp.dayOffset = 0;
        tp.adjustmentReason = '3-Day Skip Recovery Plan: converted to micro-block priority';
        compressed++;
      }
    });
    state.dayMode = 'weekday';
    state.adjustmentLog.unshift({
      id: 'log-' + Date.now(),
      date: today,
      trigger: 'Scenario: 3-Day Skip Recovery',
      summary: `Rebuilt roadmap: deferred ${deferred} bonus topics and pulled ${compressed} missed topics into micro-blocks.`
    });
    return `Recovery Plan built: ${compressed} missed topic(s) prioritized, ${deferred} bonus topic(s) trimmed.`;
  }

  if (scenario === 'fast_track') {
    let pulled = 0;
    state.topics.forEach((tp) => {
      if (tp.status === 'planned' && tp.dayOffset > 0) {
        tp.dayOffset = Math.max(0, tp.dayOffset - 5);
        tp.adjustmentReason = 'Ahead-of-schedule fast track: pulled forward by 5 days';
        pulled++;
      }
    });
    state.dayMode = 'high_energy';
    state.adjustmentLog.unshift({
      id: 'log-' + Date.now(),
      date: today,
      trigger: 'Scenario: Fast-Track Week',
      summary: `Completed week early → advanced ${pulled} scheduled roadmap nodes by 5 days.`
    });
    return `Fast-Track active: ${pulled} upcoming topics pulled forward by 5 days.`;
  }

  return 'Scenario applied.';
}

export async function optionalLLMParse(text, profile) {
  if (!profile.apiKey || profile.apiProvider === 'none') return null;
  const prompt = `Extract concise JSON from this developer daily journal (may be in English or Hinglish): {"completed":string[],"skipped":string[],"dsaCount":number,"energy":"exhausted"|"low"|"moderate"|"high","mentorTip":string}. Journal: "${text}"`;

  if (profile.apiProvider === 'gemini') {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(profile.apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } })
    });
    if (!res.ok) throw new Error('Gemini API call failed');
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return raw ? JSON.parse(raw) : null;
  }

  if (profile.apiProvider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profile.apiKey}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' } })
    });
    if (!res.ok) throw new Error('OpenAI API call failed');
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content;
    return raw ? JSON.parse(raw) : null;
  }
  return null;
}
