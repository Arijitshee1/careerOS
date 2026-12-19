import { icon } from '../ui/icons.js';
import { isoDateOffset } from '../data/seeds.js';
import { toast } from '../ui/toast.js';

let viewYear = new Date().getFullYear();
let viewMonth = new Date().getMonth();
let selectedDate = isoDateOffset(0);

export function renderCalendar(container, { store, state }) {
  const today = isoDateOffset(0);
  const firstDay = new Date(viewYear, viewMonth, 1);
  const startDow = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const examSet = new Set(state.examDates || []);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dayNum = i - startDow + 1;
    const dObj = new Date(viewYear, viewMonth, dayNum, 12);
    const iso = dObj.toISOString().slice(0, 10);
    const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
    const hist = state.studyHistory[iso];
    const hasJournal = state.journals.some((j) => j.date === iso);
    const isExam = examSet.has(iso);
    const isToday = iso === today;
    const isSel = iso === selectedDate;
    const completed = hist && hist.hours > 0 && !hist.missed;
    const missed = hist && hist.missed && iso < today;

    const dots = [];
    if (completed) dots.push('<span class="cal-dot" style="background:var(--green);" title="Completed study day"></span>');
    if (missed) dots.push('<span class="cal-dot" style="background:var(--red);" title="Missed day"></span>');
    if (hasJournal) dots.push('<span class="cal-dot" style="background:var(--accent);" title="Journal entry"></span>');
    if (isExam) dots.push('<span class="cal-dot" style="background:var(--amber);" title="Exam day"></span>');

    cells.push(`<button class="cal-cell ${inMonth ? '' : 'other-month'} ${isToday ? 'today' : ''} ${isExam ? 'exam' : ''} ${isSel ? 'selected' : ''}" data-cal-date="${iso}">
      <div class="flex items-center justify-between w-full">
        <span class="mono" style="font-size:12px;font-weight:${isToday ? 700 : 500};">${dObj.getDate()}</span>
        ${hist?.hours ? `<span class="mono" style="font-size:10px;color:var(--text-muted);">${hist.hours}h</span>` : ''}
      </div>
      <div class="cal-dots">${dots.join('')}</div>
    </button>`);
  }

  const selHist = state.studyHistory[selectedDate];
  const selJournals = state.journals.filter((j) => j.date === selectedDate);
  const selIsExam = examSet.has(selectedDate);

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Adaptive Calendar</h1>
        <p class="page-subtitle">Study sessions, journals, missed days, milestones, and exam days in one timeline.</p>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn btn-secondary btn-icon" id="cal-prev" aria-label="Previous month">${icon('chevronLeft', 15)}</button>
        <span class="mono" style="min-width:140px;text-align:center;font-weight:600;">${monthLabel}</span>
        <button class="btn btn-secondary btn-icon" id="cal-next" aria-label="Next month">${icon('chevronRight', 15)}</button>
      </div>
    </div>

    <div class="grid grid-dash-main gap-4">
      <div class="card">
        <div class="flex items-center gap-4 wrap mb-3" style="font-size:11.5px;color:var(--text-muted);">
          <span class="flex items-center gap-1"><span class="cal-dot" style="background:var(--green);"></span>Completed</span>
          <span class="flex items-center gap-1"><span class="cal-dot" style="background:var(--accent);"></span>Journal</span>
          <span class="flex items-center gap-1"><span class="cal-dot" style="background:var(--amber);"></span>Exam Day</span>
          <span class="flex items-center gap-1"><span class="cal-dot" style="background:var(--red);"></span>Missed</span>
        </div>
        <div class="cal-grid">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="cal-dow">${d}</div>`).join('')}
          ${cells.join('')}
        </div>
      </div>

      <div class="card flex-col gap-3">
        <div class="flex items-center justify-between">
          <div>
            <div class="section-label">Selected Date</div>
            <h2 class="mono" style="margin:2px 0 0;font-size:18px;">${selectedDate}</h2>
          </div>
          <button class="btn ${selIsExam ? 'btn-danger' : 'btn-secondary'} btn-sm" id="cal-toggle-exam">
            ${selIsExam ? 'Unmark Exam Day' : 'Mark Exam Day'}
          </button>
        </div>

        <div class="grid grid-2 gap-2">
          <div class="card card-compact" style="background:var(--surface-inset);"><div class="section-label">Study</div><div class="mono" style="font-size:18px;font-weight:600;margin-top:2px;">${selHist?.hours || 0}h</div></div>
          <div class="card card-compact" style="background:var(--surface-inset);"><div class="section-label">DSA Solved</div><div class="mono" style="font-size:18px;font-weight:600;margin-top:2px;">${selHist?.dsa || 0}</div></div>
        </div>

        <div class="flex gap-2 wrap">
          <span class="badge ${selHist?.gym ? 'badge-green' : ''}">${selHist?.gym ? 'Gym Completed ✓' : 'No gym logged'}</span>
          <span class="badge ${selHist?.focus >= 75 ? 'badge-accent' : ''}">Focus: ${selHist?.focus || 0}%</span>
          ${selIsExam ? `<span class="badge badge-amber">Exam Protection Day</span>` : ''}
        </div>

        <div class="divider" style="margin:4px 0;"></div>
        <div class="section-label">Journal Entries (${selJournals.length})</div>
        ${selJournals.length
          ? selJournals.map((j) => `<div class="card card-compact" style="background:var(--surface-inset);font-size:12.5px;color:var(--text-secondary);line-height:1.5;">${j.text}</div>`).join('')
          : `<div style="font-size:12.5px;color:var(--text-faint);">No journal logged on this day.</div>`}
      </div>
    </div>
  </div>`;

  container.querySelector('#cal-prev').onclick = () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar(container, { store, state });
  };
  container.querySelector('#cal-next').onclick = () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar(container, { store, state });
  };
  container.querySelectorAll('[data-cal-date]').forEach((btn) => {
    btn.onclick = () => { selectedDate = btn.dataset.calDate; renderCalendar(container, { store, state }); };
  });
  container.querySelector('#cal-toggle-exam').onclick = () => {
    store.update((s) => {
      if (s.examDates.includes(selectedDate)) s.examDates = s.examDates.filter((d) => d !== selectedDate);
      else s.examDates.push(selectedDate);
    });
    toast(selIsExam ? 'Exam day removed.' : 'Exam day marked — routine engine alerted.', 'success');
  };
}
