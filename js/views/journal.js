import { icon } from '../ui/icons.js';
import { parseJournalEntry, buildRoadmapPatch, applyJournalPatch, optionalLLMParse } from '../engine/adaptive.js';
import { isoDateOffset } from '../data/seeds.js';
import { toast } from '../ui/toast.js';

const SAMPLES = [
  {
    label: 'Hinglish Example',
    text: 'Aaj maine Git aur Linux Basics complete kiya. 3 DSA sawal solve kiye. SQL skip ho gaya. Gym gaya. 1 ghanta YouTube dekha. Thoda thak gaya hu. Kal Java Variables aur OOP padhna hai.'
  },
  {
    label: 'English Example',
    text: 'Today I completed Java OOP. Solved 5 DSA questions. Skipped SQL. Went to gym. Watched YouTube for 1 hour. Feeling tired. Tomorrow I want to complete Spring Boot.'
  },
  {
    label: 'Multi-Day Skip (Hinglish)',
    text: 'Pichle 3 din skip ho gaye college assignment aur lab ki wajah se. Energy low hai. Kal se wapas start karunga.'
  },
  {
    label: 'Exam Week Signal',
    text: 'Midsem exam aa raha hai. Sirf 1 easy DSA question kiya streak ke liye. Thakan hai.'
  }
];

let draftText = '';
let selectedDate = isoDateOffset(0);

export function renderJournal(container, { store, state, navigate }) {
  const today = isoDateOffset(0);
  const yesterday = isoDateOffset(-1);

  const renderSignals = () => {
    const p = parseJournalEntry(draftText, state.topics);
    const pt = buildRoadmapPatch(p, state, selectedDate);
    const energyBadge =
      p.energy === 'high' ? 'badge-green' : p.energy === 'moderate' ? 'badge-accent' : p.energy === 'exhausted' ? 'badge-red' : 'badge-amber';
    const langLabel = p.language === 'hinglish' ? 'Hinglish' : p.language === 'mixed' ? 'English + Hinglish' : 'English';

    return `
      <div class="mb-4">
        <div class="flex items-center justify-between mb-2">
          <div class="section-label">Extracted Signals</div>
          <span class="badge">${langLabel}</span>
        </div>
        <div class="chip-row">
          <span class="badge ${energyBadge}">Energy: ${p.energy}</span>
          <span class="badge badge-green">DSA: ${p.dsaCount} Qs</span>
          <span class="badge">Est. Study: ${p.studyHours}h</span>
          ${p.gym ? `<span class="badge badge-green">Gym ✓</span>` : ''}
          ${p.gymSkipped ? `<span class="badge badge-amber">Gym skipped</span>` : ''}
          ${p.distractionMinutes > 0 ? `<span class="badge badge-red">${p.distractionSource || 'Drift'}: ${p.distractionMinutes}m</span>` : ''}
          ${p.examMention ? `<span class="badge badge-amber">Exam Signal</span>` : ''}
          ${p.missedDaysCount >= 2 ? `<span class="badge badge-red">${p.missedDaysCount} Days Missed</span>` : ''}
        </div>
        ${p.completedTopics.length ? `<div class="mt-2" style="font-size:12px;color:var(--text-secondary);"><strong style="color:var(--green);">Completed:</strong> ${p.completedTopics.map((t) => t.title).join(', ')}</div>` : ''}
        ${p.skippedTopics.length ? `<div class="mt-1" style="font-size:12px;color:var(--text-secondary);"><strong style="color:var(--amber);">Skipped:</strong> ${p.skippedTopics.map((t) => t.title).join(', ')}</div>` : ''}
        ${p.tomorrowTopics.length ? `<div class="mt-1" style="font-size:12px;color:var(--text-secondary);"><strong style="color:var(--accent);">Tomorrow Intent:</strong> ${p.tomorrowTopics.map((t) => t.title).join(', ')}</div>` : ''}
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="section-label">Proposed Roadmap Patch (Git-Diff)</span>
          <span class="badge badge-accent">${pt.patches.length} change${pt.patches.length === 1 ? '' : 's'}</span>
        </div>
        <div class="diff-box">
          ${pt.patches.length
            ? pt.patches
                .map((row) => {
                  const sigColor = row.kind === 'add' ? 'var(--green)' : row.kind === 'trim' ? 'var(--red)' : row.kind === 'warn' ? 'var(--amber)' : 'var(--accent)';
                  const sigBg = row.kind === 'add' ? 'var(--green-soft)' : row.kind === 'trim' ? 'var(--red-soft)' : row.kind === 'warn' ? 'var(--amber-soft)' : 'var(--accent-soft)';
                  return `<div class="diff-row ${row.kind}">
                    <span class="diff-sig" style="color:${sigColor};background:${sigBg};">${row.label}</span>
                    <span style="color:var(--text);">${row.text}</span>
                  </div>`;
                })
                .join('')
            : `<div class="diff-row"><span style="color:var(--text-muted);">Write in English or Hinglish — CareerOS detects topics, DSA sawal, gym, distractions, energy, and updates your roadmap live.</span></div>`}
        </div>
      </div>

      ${pt.nextTasks.length ? `<div class="mt-4">
        <div class="section-label mb-2">Tasks Auto-Scheduled</div>
        <div class="flex-col gap-2">
          ${pt.nextTasks.map((t) => `<div class="card card-compact flex items-center justify-between" style="background:var(--surface-inset);">
            <span style="font-size:12.5px;font-weight:500;">${t.title}</span>
            <span class="badge mono">${t.minutes}m</span>
          </div>`).join('')}
        </div>
      </div>` : ''}
    `;
  };

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">AI Adaptive Journal</h1>
        <p class="page-subtitle">Write freely in <strong style="color:var(--text);">English or Hinglish</strong> — no fixed format. Save entries for today or any previous day.</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge ${state.profile.apiProvider !== 'none' && state.profile.apiKey ? 'badge-green' : 'badge-accent'}">
          ${state.profile.apiProvider !== 'none' && state.profile.apiKey ? `Hybrid ${state.profile.apiProvider.toUpperCase()} + Local NLP` : 'English + Hinglish NLP Active'}
        </span>
      </div>
    </div>

    <div class="grid grid-journal mb-5">
      <!-- Composer -->
      <div class="card flex-col gap-3">
        <div class="flex items-center justify-between wrap gap-2">
          <h2 class="card-title">${icon('journal', 15)} Daily Log Composer</h2>
          <div class="flex items-center gap-2 wrap">
            <button class="chip ${selectedDate === today ? 'active' : ''}" data-pick-date="${today}">Today</button>
            <button class="chip ${selectedDate === yesterday ? 'active' : ''}" data-pick-date="${yesterday}">Yesterday</button>
            <input type="date" id="jr-date" class="input mono" value="${selectedDate}" max="${today}" style="width:auto;padding:4px 8px;font-size:12px;" />
          </div>
        </div>

        <div class="chip-row">
          ${SAMPLES.map((s, i) => `<button class="chip" data-sample-idx="${i}">${s.label}</button>`).join('')}
        </div>

        <textarea id="jr-textarea" class="textarea" rows="8" placeholder="Write naturally in English or Hinglish...&#10;Example: Aaj maine Git complete kiya. 2 DSA sawal solve kiye. Gym gaya. 30 min YouTube dekha. Kal Java Variables padhna hai.">${draftText}</textarea>

        <div class="flex items-center justify-between wrap gap-2">
          <button class="btn btn-ghost btn-sm" id="jr-clear">Clear</button>
          <div class="flex items-center gap-2">
            <button class="btn btn-secondary btn-sm" id="jr-goto-roadmap">View Roadmap</button>
            <button class="btn btn-accent" id="jr-apply">${icon('sparkles', 15)} Save & Update Roadmap</button>
          </div>
        </div>
      </div>

      <!-- Live Patch Preview -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('gitBranch', 15)} Live AI Interpretation</h2>
          <span style="font-size:11px;color:var(--text-faint);">Updates as you type</span>
        </div>
        <div id="jr-preview-body">${renderSignals()}</div>
      </div>
    </div>

    <!-- History Timeline -->
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('clock', 15)} Saved Journal History</h2>
        <span class="badge">${state.journals.length} ${state.journals.length === 1 ? 'entry' : 'entries'}</span>
      </div>
      <div class="flex-col gap-3">
        ${state.journals.length
          ? state.journals
              .map(
                (j) => `<div class="card card-compact" style="background:var(--surface-inset);">
              <div class="flex items-center justify-between wrap gap-2 mb-2">
                <div class="flex items-center gap-2 wrap">
                  <span class="mono" style="font-size:12px;font-weight:600;">${j.date}</span>
                  ${j.parsed?.language ? `<span class="badge" style="text-transform:capitalize;">${j.parsed.language}</span>` : ''}
                  <span class="badge ${j.parsed?.energy === 'high' ? 'badge-green' : j.parsed?.energy === 'low' || j.parsed?.energy === 'exhausted' ? 'badge-amber' : 'badge-accent'}">Energy: ${j.parsed?.energy || 'moderate'}</span>
                  ${j.parsed?.dsaCount ? `<span class="badge">${j.parsed.dsaCount} DSA</span>` : ''}
                  ${j.parsed?.gym ? `<span class="badge badge-green">Gym ✓</span>` : ''}
                  ${j.parsed?.distractionMinutes ? `<span class="badge badge-red">${j.parsed.distractionMinutes}m drift</span>` : ''}
                </div>
                <div class="flex items-center gap-2">
                  <span class="badge badge-green">${icon('check', 11)} Saved</span>
                  <button class="btn btn-ghost btn-icon-sm" data-del-journal="${j.id}" title="Delete entry">${icon('trash', 13)}</button>
                </div>
              </div>
              <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary);line-height:1.55;">${j.text}</p>
              ${(j.adjustments || []).length
                ? `<div class="diff-box">${j.adjustments.map((a) => `<div class="diff-row ${a.kind}"><span class="diff-sig">${a.label}</span><span>${a.text}</span></div>`).join('')}</div>`
                : ''}
            </div>`
              )
              .join('')
          : `<div class="empty-state">No journal entries yet — start Day 1 above in English or Hinglish. Every entry saves permanently in your browser.</div>`}
      </div>
    </div>
  </div>`;

  const ta = container.querySelector('#jr-textarea');
  const prev = container.querySelector('#jr-preview-body');
  const dateInput = container.querySelector('#jr-date');

  dateInput.addEventListener('change', (e) => {
    selectedDate = e.target.value || today;
    renderJournal(container, { store, state, navigate });
  });

  container.querySelectorAll('[data-pick-date]').forEach((btn) => {
    btn.onclick = () => {
      selectedDate = btn.dataset.pickDate;
      renderJournal(container, { store, state, navigate });
    };
  });

  ta.addEventListener('input', () => {
    draftText = ta.value;
    prev.innerHTML = renderSignals();
  });

  container.querySelectorAll('[data-sample-idx]').forEach((btn) => {
    btn.onclick = () => {
      draftText = SAMPLES[parseInt(btn.dataset.sampleIdx, 10)].text;
      ta.value = draftText;
      prev.innerHTML = renderSignals();
    };
  });

  container.querySelector('#jr-clear').onclick = () => {
    draftText = '';
    ta.value = '';
    prev.innerHTML = renderSignals();
    ta.focus();
  };

  container.querySelector('#jr-goto-roadmap').onclick = () => navigate('roadmap');

  container.querySelectorAll('[data-del-journal]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.delJournal;
      store.update((s) => { s.journals = s.journals.filter((j) => j.id !== id); });
      toast('Journal entry deleted.', 'info');
    };
  });

  container.querySelector('#jr-apply').onclick = async () => {
    const val = ta.value.trim();
    if (!val) { toast('Write your daily update first (English ya Hinglish).', 'warn'); return; }
    const p = parseJournalEntry(val, state.topics);
    const pt = buildRoadmapPatch(p, state, selectedDate);
    if (state.profile.apiKey && state.profile.apiProvider !== 'none') {
      try {
        const llm = await optionalLLMParse(val, state.profile);
        if (llm?.mentorTip) toast(llm.mentorTip, 'info', 'AI Mentor Insight');
      } catch (e) {
        toast('LLM API unavailable — saved with local English/Hinglish NLP engine.', 'warn');
      }
    }
    store.update((s) => applyJournalPatch(s, val, p, pt, selectedDate));
    draftText = '';
    toast(`Saved journal for ${selectedDate} (${pt.patches.length} roadmap update${pt.patches.length === 1 ? '' : 's'}).`, 'success', 'Journal Saved');
  };
}
