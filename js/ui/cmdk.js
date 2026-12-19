// Raycast / Linear-style Ctrl+K AI Search & Command Palette
import { icon } from './icons.js';
import { getPhaseById } from '../data/roadmap.js';

export function openCommandPalette({ state, navigate, toggleTheme, toggleTimer }) {
  const root = document.getElementById('cmdk-root');
  if (!root) return;

  let query = '';
  let activeIdx = 0;

  const buildItems = () => {
    const q = query.trim().toLowerCase();
    const groups = [];

    const commands = [
      { id: 'c-dash', group: 'Quick Commands', title: 'Go to Dashboard', sub: 'G D', ic: 'home', run: () => navigate('dashboard') },
      { id: 'c-road', group: 'Quick Commands', title: 'Go to Roadmap (8 Phases)', sub: 'G R', ic: 'map', run: () => navigate('roadmap') },
      { id: 'c-jour', group: 'Quick Commands', title: 'Write Adaptive Journal', sub: 'Shift+J', ic: 'journal', run: () => navigate('journal') },
      { id: 'c-ment', group: 'Quick Commands', title: 'Ask AI Senior Mentor', sub: 'G M', ic: 'sparkles', run: () => navigate('mentor') },
      { id: 'c-rout', group: 'Quick Commands', title: 'Adaptive Daily Routine', sub: 'G U', ic: 'clock', run: () => navigate('routine') },
      { id: 'c-anal', group: 'Quick Commands', title: 'Analytics & Readiness', sub: 'G A', ic: 'barChart', run: () => navigate('analytics') },
      { id: 'c-proj', group: 'Quick Commands', title: 'Project Tracker', sub: 'G P', ic: 'folder', run: () => navigate('projects') },
      { id: 'c-int', group: 'Quick Commands', title: 'Interview Prep Hub', sub: 'G I', ic: 'briefcase', run: () => navigate('interviews') },
      { id: 'c-note', group: 'Quick Commands', title: 'Notes & Resources', sub: 'G N', ic: 'fileText', run: () => navigate('notes') },
      { id: 'c-cal', group: 'Quick Commands', title: 'Interactive Calendar', sub: 'G C', ic: 'calendar', run: () => navigate('calendar') },
      { id: 'c-timer', group: 'Quick Commands', title: 'Toggle Deep Work Timer', sub: 'T', ic: 'play', run: () => toggleTimer() },
      { id: 'c-theme', group: 'Quick Commands', title: 'Switch Dark / Light Theme', sub: 'UI', ic: state.theme === 'dark' ? 'sun' : 'moon', run: () => toggleTheme() }
    ];

    const topics = state.topics.map((t) => ({
      id: `tp-${t.id}`,
      group: 'Roadmap Topics',
      title: t.title,
      sub: `${getPhaseById(t.phaseId)?.short || ''} · ${t.status.replace('_', ' ')}`,
      ic: 'map',
      search: `${t.title} ${(t.aliases || []).join(' ')} ${getPhaseById(t.phaseId)?.title || ''}`,
      run: () => navigate('roadmap', { topicId: t.id, phaseId: t.phaseId })
    }));

    const notes = state.notes.map((n) => ({
      id: `nt-${n.id}`,
      group: 'Notes & Cheat Sheets',
      title: n.title,
      sub: `${n.folder} · #${n.tags.join(' #')}`,
      ic: 'fileText',
      search: `${n.title} ${n.folder} ${n.tags.join(' ')} ${n.content}`,
      run: () => navigate('notes', { noteId: n.id })
    }));

    const projects = state.projects.map((p) => ({
      id: `pr-${p.id}`,
      group: 'Projects',
      title: p.title,
      sub: `${p.completion}% · ${p.difficulty}`,
      ic: 'folder',
      search: `${p.title} ${p.description} ${p.techStack.join(' ')}`,
      run: () => navigate('projects')
    }));

    const journals = state.journals.map((j) => ({
      id: `jr-${j.id}`,
      group: 'Journal Entries',
      title: j.text.slice(0, 68) + (j.text.length > 68 ? '…' : ''),
      sub: `${j.date} · Energy: ${j.parsed?.energy || 'moderate'}`,
      ic: 'journal',
      search: j.text,
      run: () => navigate('journal')
    }));

    const resources = [];
    state.customResources.forEach((r) => {
      resources.push({ id: `rs-${r.id}`, group: 'Resources', title: r.title, sub: `${r.type} · ${r.topic}`, ic: 'external', search: `${r.title} ${r.type} ${r.topic}`, run: () => window.open(r.url, '_blank', 'noopener') });
    });
    state.topics.forEach((t) => {
      (t.resources || []).forEach((r) => {
        resources.push({ id: `tr-${t.id}-${r.id}`, group: 'Resources', title: r.title, sub: `${r.type} · ${t.title}`, ic: 'external', search: `${r.title} ${r.type} ${t.title}`, run: () => window.open(r.url, '_blank', 'noopener') });
      });
    });

    const match = (item) => {
      if (!q) return true;
      const hay = (item.search || `${item.title} ${item.sub}`).toLowerCase();
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    };

    const all = [
      { name: 'Quick Commands', items: commands.filter(match).slice(0, q ? 6 : 7) },
      { name: 'Roadmap Topics', items: topics.filter(match).slice(0, q ? 8 : 4) },
      { name: 'Notes & Cheat Sheets', items: notes.filter(match).slice(0, q ? 5 : 2) },
      { name: 'Projects', items: projects.filter(match).slice(0, q ? 4 : 2) },
      { name: 'Journal Entries', items: journals.filter(match).slice(0, q ? 4 : 1) },
      { name: 'Resources', items: resources.filter(match).slice(0, q ? 6 : 0) }
    ];

    all.forEach((g) => {
      if (g.items.length > 0) groups.push(g);
    });
    return groups;
  };

  const close = () => {
    root.innerHTML = '';
    root.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKey);
  };

  const render = () => {
    const groups = buildItems();
    const flat = groups.flatMap((g) => g.items);
    if (activeIdx >= flat.length) activeIdx = 0;

    let counter = 0;
    const listHtml = groups.length
      ? groups
          .map((g) => {
            const rows = g.items
              .map((it) => {
                const idx = counter++;
                return `<button class="cmdk-item ${idx === activeIdx ? 'active' : ''}" data-idx="${idx}" type="button">
                  <span class="flex items-center gap-2 min-w-0">
                    <span style="color:var(--text-muted);display:grid;place-items:center;">${icon(it.ic, 14)}</span>
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.title}</span>
                  </span>
                  <span style="font-size:11px;color:var(--text-faint);white-space:nowrap;">${it.sub || ''}</span>
                </button>`;
              })
              .join('');
            return `<div class="cmdk-group">${g.name}</div>${rows}`;
          })
          .join('')
      : `<div class="empty-state">No matches found for “${query}”. Try searching Java, Spring Boot, SQL, or Rate Limiter.</div>`;

    const existingInput = root.querySelector('.cmdk-input');
    if (existingInput) {
      root.querySelector('.cmdk-list').innerHTML = listHtml;
    } else {
      root.setAttribute('aria-hidden', 'false');
      root.innerHTML = `<div class="overlay-backdrop" id="cmdk-backdrop">
        <div class="cmdk-panel" role="dialog" aria-modal="true" aria-label="AI Search and Command Palette">
          <div class="cmdk-input-wrap">
            <span style="color:var(--accent);display:grid;place-items:center;">${icon('search', 17)}</span>
            <input type="text" class="cmdk-input" placeholder="Search topics, notes, projects, journals, resources, or commands..." value="${query}" autocomplete="off" />
            <span class="kbd">ESC</span>
          </div>
          <div class="cmdk-list">${listHtml}</div>
          <div class="flex items-center justify-between" style="padding:8px 14px;border-top:1px solid var(--border);font-size:11px;color:var(--text-faint);">
            <span>AI semantic lookup across your entire CareerOS</span>
            <span class="flex items-center gap-2"><span class="kbd">↑↓</span> navigate <span class="kbd">↵</span> open</span>
          </div>
        </div>
      </div>`;

      const input = root.querySelector('.cmdk-input');
      input.focus();
      input.addEventListener('input', (e) => {
        query = e.target.value;
        activeIdx = 0;
        render();
      });
      root.querySelector('#cmdk-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'cmdk-backdrop') close();
      });
    }

    root.querySelectorAll('.cmdk-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        const item = flat[idx];
        close();
        if (item) item.run();
      });
    });

    root._flat = flat;
  };

  const onKey = (e) => {
    const flat = root._flat || [];
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % Math.max(1, flat.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + Math.max(1, flat.length)) % Math.max(1, flat.length); render(); }
    else if (e.key === 'Enter' && flat[activeIdx]) {
      e.preventDefault();
      const target = flat[activeIdx];
      close();
      target.run();
    }
  };

  document.addEventListener('keydown', onKey);
  render();
}
