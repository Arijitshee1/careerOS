// Honest Senior Software Engineer Mentor Engine — zero fluff, telemetry-grounded
import { PHASES } from '../data/roadmap.js';
import { computeAnalytics } from './analytics.js';

export function buildMentorBrief(state) {
  const stats = computeAnalytics(state);
  const latest = state.journals[0];
  const skippedTopics = state.topics.filter((t) => t.status === 'skipped' || t.status === 'rescheduled');
  const nextCritical = state.topics
    .filter((t) => t.status !== 'completed' && t.priority === 'critical')
    .sort((a, b) => a.dayOffset - b.dayOffset)
    .slice(0, 3);

  // Find weakest core phase
  const phaseStats = PHASES.map((p) => {
    const items = state.topics.filter((t) => t.phaseId === p.id);
    const done = items.filter((t) => t.status === 'completed').length;
    return { ...p, done, total: items.length, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  });

  const weakestCore = phaseStats.filter((p) => ['p2', 'p3', 'p4', 'p6'].includes(p.id)).sort((a, b) => a.pct - b.pct)[0];
  const warnings = [];
  if (skippedTopics.length > 0) warnings.push(`${skippedTopics.length} skipped/deferred topic(s): ${skippedTopics.map((t) => t.title).slice(0, 2).join(', ')}. Clear micro-blocks before they snowball.`);
  if (stats.wastedLast7Days >= 240) warnings.push(`You lost ${(stats.wastedLast7Days / 60).toFixed(1)}h to distractions over the last 7 days. That's nearly 2 full Java/DSA sessions.`);
  if (stats.burnoutRisk.level !== 'Low') warnings.push(`Burnout risk is ${stats.burnoutRisk.level} (${stats.burnoutRisk.score}/100). Protect sleep tonight before pushing volume.`);

  const strengths = [];
  if (stats.streak >= 5) strengths.push(`${stats.streak}-day active streak while juggling a 12h college schedule.`);
  if (stats.dsaLast7 >= 15) strengths.push(`${stats.dsaLast7} DSA problems solved in the past 7 days — solid compounding cadence.`);
  if (latest?.parsed?.gym) strengths.push(`Gym consistency stayed intact even on tired days.`);
  if (strengths.length === 0) strengths.push(`You're showing up and tracking honestly — that's the foundation for fixing velocity.`);

  const challenge =
    nextCritical[0]
      ? `Complete 1 timed 50-min block on **${nextCritical[0].title}** before touching YouTube, then write a 3-line journal diff.`
      : `Solve 3 medium DSA problems strictly under 45 minutes with zero solution peeks.`;

  const hasActivity = stats.completedTopics > 0 || stats.totalHoursAllTime > 0 || (state.journals || []).length > 0;
  return {
    headline: !hasActivity
      ? 'Day 0 — clean slate. Log your first real session today.'
      : stats.burnoutRisk.level === 'High'
        ? 'Slow down to speed up. Protect recovery tonight.'
        : skippedTopics.length > 0
          ? `Momentum is real — now close the ${skippedTopics[0].title} leak.`
          : `Clean execution. Time to push deeper into ${nextCritical[0]?.title || 'Backend & System Design'}.`,
    strengths,
    weaknesses: [
      weakestCore ? `${weakestCore.title} is at ${weakestCore.pct}% (${weakestCore.done}/${weakestCore.total}) — your highest-ROI bottleneck right now.` : 'Keep balancing backend and DSA.',
      latest?.parsed?.distractionMinutes >= 30
        ? `Fatigue → ${latest.parsed.distractionSource || 'screen'} drift (${latest.parsed.distractionMinutes}m). Put the phone in another room post-gym.`
        : 'Avoid passive tutorial watching; write code for 70% of every session.'
    ],
    warnings,
    priorities: nextCritical.map((t) => ({ title: t.title, phase: PHASES.find((p) => p.id === t.phaseId)?.short || '', reason: t.status === 'in_progress' ? 'Already started — finish for momentum' : 'Critical-path interview skill' })),
    challenge,
    motivation: 'Don’t aim for heroic 6-hour weekdays. Aim for 2 undeniable hours every weekday + 6 crisp weekend hours. That alone beats 90% of B.Tech applicants.',
    stats
  };
}

export function replyAsMentor(question, state) {
  const q = (question || '').toLowerCase();
  const stats = computeAnalytics(state);
  const brief = buildMentorBrief(state);

  if (q.includes('internship') || q.includes('ready') || q.includes('placement')) {
    return `**Straight answer on readiness:**\n\n- **Internship Readiness:** \`${stats.internshipReadiness}%\`\n- **Placement Readiness:** \`${stats.placementReadiness}%\`\n- **Projected Job Readiness:** \`${stats.jobReadiness}%\`\n\nYou're currently strongest in **Foundation & Core Java**, and your biggest blockers to passing product-company internship screens are **SQL/PostgreSQL**, **Spring Boot + REST APIs**, and **Trees/Graphs/DP**.\n\n**Fastest path to internship-ready (6–8 weeks):**\n1. Finish Java Collections, Streams, Multithreading basics.\n2. Hit 100+ curated LeetCode mediums (Arrays → Sliding Window → Binary Search → Trees → Graphs).\n3. Ship **1 deployed full-stack Spring Boot + React + PostgreSQL** project (CareerOS counts!).`;
  }

  if (q.includes('system design') || q.includes('7') || q.includes('balance') || q.includes('college')) {
    return `With **7 AM–7 PM college**, don't try to study System Design *every* weekday night — you'll burn out.\n\n**Do this split instead:**\n- **Weekdays (2.1h):** 55m Java/Backend + 50m DSA + 20m recovery micro-block.\n- **Weekends (6h):** Dedicate **90 mins Sunday** to LLD/HLD (SOLID → Design Patterns → Redis/Caching → URL Shortener).\n\nRight now your **consistency score is \`${stats.consistencyScore}%\`**. Protect that rhythm first.`;
  }

  if (q.includes('dp') || q.includes('dynamic programming') || q.includes('skip')) {
    return `Don't jump into DP before **Recursion + Trees + Backtracking** feel natural. Skipping prerequisites is the #1 reason students memorize DP instead of understanding it.\n\nFollow the roadmap order: finish **Stack → Queue → Binary Search → Recursion → Trees → Backtracking → DP**. That cuts DP frustration in half.`;
  }

  if (q.includes('recovery') || q.includes('behind') || q.includes('tired') || q.includes('burnout')) {
    return `Your current Burnout Risk is **${stats.burnoutRisk.level} (${stats.burnoutRisk.score}/100)**.\n\n**48-hour reset plan:**\n1. Switch your day mode to **Low Energy** for today.\n2. Do just **1 recovery micro-block (20m)** + **1 easy DSA warmup**.\n3. Sleep **8 hours tonight** — cognitive fatigue costs way more hours than one lighter day.\n4. Run **3-Day Skip Recovery** on the Roadmap page if you missed multiple sessions.`;
  }

  if (q.includes('ai') || q.includes('agent') || q.includes('mcp') || q.includes('spring ai')) {
    return `Agentic AI is your **unfair differentiator** as a Java engineer. Most freshers build generic CRUD apps.\n\n**Optimal sequence:**\n1. Solidify **Spring Boot + REST + PostgreSQL** first.\n2. Add **Spring AI + Gemini/OpenAI API** with structured tool calling.\n3. Build an **MCP server** wrapping your backend domain + **pgvector RAG** over notes/journals.\n\nThat immediately positions you for **Product + AI-native engineering roles**.`;
  }

  return `Here's the honest read from your live telemetry:\n\n- **Streak:** \`${stats.streak} days\` · **Avg Study:** \`${stats.avgDailyHours}h/day\` · **Focus:** \`${stats.focusScore}%\`\n- **Top Priority Now:** ${brief.priorities.map((p) => `**${p.title}**`).join(' → ')}\n- **Watch Out:** ${brief.warnings[0] || 'Keep distraction time under 30m post-gym.'}\n\n**Next concrete step:** ${brief.challenge}`;
}
