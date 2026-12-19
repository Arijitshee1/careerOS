import { icon } from '../ui/icons.js';
import { buildMentorBrief, replyAsMentor } from '../engine/mentor.js';
import { renderMarkdown } from '../ui/markdown.js';

const PROMPTS = [
  'Am I ready for a Java internship?',
  'How do I balance college 7–7 with System Design?',
  'Should I skip Dynamic Programming for now?',
  'Build a 48-hour recovery plan for fatigue',
  'How should I sequence Agentic AI & Spring AI?'
];

export function renderMentor(container, { store, state }) {
  const brief = buildMentorBrief(state);

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">AI Senior Engineer Mentor</h1>
        <p class="page-subtitle">Honest, practical, zero-fluff engineering coaching grounded in your live telemetry.</p>
      </div>
      <span class="badge ${brief.stats.burnoutRisk.level === 'Low' ? 'badge-green' : brief.stats.burnoutRisk.level === 'Moderate' ? 'badge-amber' : 'badge-red'}">
        Burnout Risk: ${brief.stats.burnoutRisk.level} (${brief.stats.burnoutRisk.score}/100)
      </span>
    </div>

    <div class="grid grid-dash-asymmetric mb-4">
      <!-- Daily Honest Review -->
      <div class="flex-col gap-4">
        <div class="card card-glass">
          <div class="section-label mb-1">Today's Engineering Readout</div>
          <h2 style="margin:0 0 12px;font-size:18px;letter-spacing:-0.02em;">${brief.headline}</h2>
          <div style="padding:11px 13px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);font-size:12.5px;">
            <strong style="color:var(--accent);">Today's Challenge:</strong> ${renderMarkdown(brief.challenge).replace(/^<p>|<\/p>$/g, '')}
          </div>
        </div>

        <div class="grid grid-2 gap-3">
          <div class="card">
            <h3 class="card-title mb-2" style="color:var(--green);">${icon('check', 14)} Working Well</h3>
            <ul style="margin:0;padding-left:16px;font-size:12.5px;color:var(--text-secondary);line-height:1.6;">
              ${brief.strengths.map((s) => `<li>${s}</li>`).join('')}
            </ul>
          </div>
          <div class="card">
            <h3 class="card-title mb-2" style="color:var(--amber);">${icon('alert', 14)} Honest Blind Spots</h3>
            <ul style="margin:0;padding-left:16px;font-size:12.5px;color:var(--text-secondary);line-height:1.6;">
              ${brief.weaknesses.map((w) => `<li>${w}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${brief.warnings.length
          ? `<div class="card" style="border-color:var(--red-border);background:var(--red-soft);">
            <h3 class="card-title mb-2" style="color:var(--red);">${icon('alert', 14)} Active Warnings</h3>
            <ul style="margin:0;padding-left:16px;font-size:12.5px;color:var(--text);line-height:1.6;">
              ${brief.warnings.map((w) => `<li>${w}</li>`).join('')}
            </ul>
          </div>`
          : ''}

        <div class="card">
          <h3 class="card-title mb-3">${icon('target', 14)} Top 3 Next Priorities</h3>
          <div class="flex-col gap-2">
            ${brief.priorities
              .map(
                (p, i) => `<div class="flex items-center justify-between gap-3" style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--surface-inset);border:1px solid var(--border-subtle);">
              <div class="flex items-center gap-3">
                <span class="phase-num" style="width:24px;height:24px;font-size:11px;">${i + 1}</span>
                <div>
                  <div style="font-size:13px;font-weight:600;">${p.title}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);">${p.reason}</div>
                </div>
              </div>
              <span class="badge">${p.phase}</span>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Interactive Mentor Chat -->
      <div class="card flex-col" style="min-height:520px;">
        <div class="card-header">
          <h2 class="card-title">${icon('sparkles', 15)} Ask Your Mentor</h2>
          <span class="badge badge-green"><span class="badge-dot"></span>Context-Aware</span>
        </div>

        <div class="chip-row mb-3">
          ${PROMPTS.map((pr) => `<button class="chip" data-mentor-prompt="${pr}">${pr}</button>`).join('')}
        </div>

        <div class="chat-stream flex-1 mb-3" id="mentor-stream">
          ${state.mentorMessages
            .map((m) => `<div class="chat-msg ${m.role}">${m.role === 'assistant' ? `<div class="md-body">${renderMarkdown(m.content)}</div>` : m.content}</div>`)
            .join('')}
        </div>

        <form id="mentor-form" class="flex gap-2">
          <input class="input" id="mentor-input" placeholder="Ask about DSA, internships, Java, System Design, recovery..." required />
          <button class="btn btn-primary" type="submit">${icon('send', 14)} Send</button>
        </form>
      </div>
    </div>
  </div>`;

  const stream = container.querySelector('#mentor-stream');
  stream.scrollTop = stream.scrollHeight;

  const send = (text) => {
    const q = text.trim();
    if (!q) return;
    const reply = replyAsMentor(q, store.getState());
    store.update((s) => {
      s.mentorMessages.push({ role: 'user', ts: Date.now(), content: q });
      s.mentorMessages.push({ role: 'assistant', ts: Date.now(), content: reply });
    });
  };

  container.querySelectorAll('[data-mentor-prompt]').forEach((btn) => {
    btn.onclick = () => send(btn.dataset.mentorPrompt);
  });

  container.querySelector('#mentor-form').onsubmit = (e) => {
    e.preventDefault();
    const inp = container.querySelector('#mentor-input');
    send(inp.value);
    inp.value = '';
  };
}
