import { icon } from '../ui/icons.js';
import { toast } from '../ui/toast.js';

export function renderProjects(container, { store, state }) {
  const diffBadge = (d) =>
    d === 'Staff-Level' ? 'badge-red' : d === 'Advanced' ? 'badge-violet' : d === 'Intermediate' ? 'badge-accent' : 'badge-green';

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Project Portfolio Tracker</h1>
        <p class="page-subtitle">Ship portfolio-grade Java, Full Stack, System Design & Agentic AI systems that win interviews.</p>
      </div>
      <button class="btn btn-primary btn-sm" id="proj-new-btn">${icon('plus', 14)} New Project</button>
    </div>

    <div class="grid grid-2 gap-4">
      ${state.projects.length
        ? state.projects
        .map(
          (p) => `<div class="card flex-col gap-3">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2 wrap mb-1">
              <h2 style="margin:0;font-size:16px;font-weight:600;letter-spacing:-0.015em;">${p.title}</h2>
              <span class="badge ${diffBadge(p.difficulty)}">${p.difficulty}</span>
            </div>
            <p style="margin:0;font-size:12.5px;color:var(--text-secondary);line-height:1.5;">${p.description}</p>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-ghost btn-icon-sm" data-proj-edit="${p.id}" title="Edit">${icon('settings', 13)}</button>
            <button class="btn btn-ghost btn-icon-sm" data-proj-del="${p.id}" title="Delete">${icon('trash', 13)}</button>
          </div>
        </div>

        <div>
          <div class="flex justify-between mb-1" style="font-size:11.5px;">
            <span style="color:var(--text-muted);">Completion</span>
            <strong class="mono">${p.completion}%</strong>
          </div>
          <div class="progress progress-sm"><div class="progress-fill ${p.completion >= 80 ? 'green' : ''}" style="width:${p.completion}%"></div></div>
        </div>

        <div class="chip-row">
          ${p.techStack.map((tk) => `<span class="badge">${tk}</span>`).join('')}
        </div>

        <div>
          <div class="section-label mb-1">Features</div>
          <div class="flex-col gap-1">
            ${(p.features || [])
              .map(
                (f, fi) => `<div class="flex items-center gap-2" style="font-size:12.5px;">
              <button class="check-btn ${f.done ? 'done' : ''}" style="width:15px;height:15px;" data-feat-proj="${p.id}" data-feat-idx="${fi}">${f.done ? icon('check', 10) : ''}</button>
              <span class="${f.done ? 'task-title done' : ''}" style="font-size:12.5px;font-weight:400;">${f.text}</span>
            </div>`
              )
              .join('')}
          </div>
        </div>

        ${p.learning ? `<div style="font-size:12px;color:var(--text-secondary);padding:8px 10px;border-radius:var(--radius-xs);background:var(--surface-inset);border:1px solid var(--border-subtle);"><strong style="color:var(--text);">Key Learning:</strong> ${p.learning}</div>` : ''}
        ${p.improvements ? `<div style="font-size:11.5px;color:var(--text-muted);"><strong>Next Upgrade:</strong> ${p.improvements}</div>` : ''}

        <div class="flex items-center justify-between wrap gap-2" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border-subtle);">
          <div class="flex gap-2">
            ${p.github ? `<a href="${p.github}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">${icon('gitBranch', 13)} GitHub</a>` : ''}
            ${p.deployment ? `<a href="${p.deployment}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">${icon('external', 13)} Live Demo</a>` : ''}
          </div>
          <span style="font-size:11px;color:var(--text-faint);">${(p.requirements || []).length} requirements</span>
        </div>
      </div>`
        )
        .join('')
        : `<div class="card empty-state" style="grid-column:1 / -1;">No projects yet. Click <strong>New Project</strong> to add your first Java, Full Stack, or AI build.</div>`}
    </div>
  </div>`;

  container.querySelector('#proj-new-btn').onclick = () => openProjectModal(null, store);
  container.querySelectorAll('[data-proj-edit]').forEach((b) => {
    b.onclick = () => openProjectModal(state.projects.find((x) => x.id === b.dataset.projEdit), store);
  });
  container.querySelectorAll('[data-proj-del]').forEach((b) => {
    b.onclick = () => {
      store.update((s) => { s.projects = s.projects.filter((x) => x.id !== b.dataset.projDel); });
      toast('Project removed.', 'info');
    };
  });
  container.querySelectorAll('[data-feat-proj]').forEach((b) => {
    b.onclick = () => {
      const pid = b.dataset.featProj;
      const fi = parseInt(b.dataset.featIdx, 10);
      store.update((s) => {
        const proj = s.projects.find((x) => x.id === pid);
        if (!proj || !proj.features[fi]) return;
        proj.features[fi].done = !proj.features[fi].done;
        const done = proj.features.filter((f) => f.done).length;
        proj.completion = Math.round((done / Math.max(1, proj.features.length)) * 100);
      });
    };
  });
}

function openProjectModal(existing, store) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const isNew = !existing;
  const p = existing || {
    title: '',
    description: '',
    github: '',
    deployment: '',
    techStack: ['Java', 'Spring Boot', 'React'],
    difficulty: 'Intermediate',
    completion: 0,
    requirements: [],
    features: [{ text: 'Design database schema & API contract', done: false }],
    notes: '',
    learning: '',
    improvements: ''
  };

  root.setAttribute('aria-hidden', 'false');
  root.innerHTML = `<div class="modal-backdrop" id="pm-bg">
    <div class="modal-panel" role="dialog" aria-modal="true">
      <div class="flex items-center justify-between mb-4">
        <h2 style="margin:0;font-size:18px;">${isNew ? 'New Engineering Project' : 'Edit Project'}</h2>
        <button class="btn btn-ghost btn-icon" id="pm-close" aria-label="Close project modal">${icon('x', 16)}</button>
      </div>
      <form id="pm-form" class="flex-col gap-3">
        <div><label class="field-label">Project Title</label><input class="input" id="pm-title" value="${p.title}" required /></div>
        <div><label class="field-label">Description</label><textarea class="textarea" id="pm-desc" rows="2">${p.description}</textarea></div>
        <div class="grid grid-2 gap-3">
          <div><label class="field-label">Difficulty</label><select class="select" id="pm-diff">${['Beginner', 'Intermediate', 'Advanced', 'Staff-Level'].map((d) => `<option ${p.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
          <div><label class="field-label">Completion %</label><input class="input mono" id="pm-pct" type="number" min="0" max="100" value="${p.completion}" /></div>
        </div>
        <div><label class="field-label">Tech Stack (comma separated)</label><input class="input" id="pm-stack" value="${p.techStack.join(', ')}" /></div>
        <div class="grid grid-2 gap-3">
          <div><label class="field-label">GitHub URL</label><input class="input" id="pm-gh" value="${p.github || ''}" placeholder="https://github.com/..." /></div>
          <div><label class="field-label">Deployment URL</label><input class="input" id="pm-dep" value="${p.deployment || ''}" placeholder="https://..." /></div>
        </div>
        <div><label class="field-label">Requirements (comma separated)</label><input class="input" id="pm-req" value="${(p.requirements || []).join(', ')}" /></div>
        <div><label class="field-label">Key Learnings</label><textarea class="textarea" id="pm-learn" rows="2">${p.learning || ''}</textarea></div>
        <div><label class="field-label">Future Improvements</label><input class="input" id="pm-imp" value="${p.improvements || ''}" /></div>
        <div class="flex justify-end gap-2 mt-2">
          <button type="button" class="btn btn-secondary" id="pm-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">${isNew ? 'Create Project' : 'Save Changes'}</button>
        </div>
      </form>
    </div>
  </div>`;

  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const close = () => {
    document.removeEventListener('keydown', onKey);
    root.innerHTML = '';
    root.setAttribute('aria-hidden', 'true');
  };
  document.addEventListener('keydown', onKey);
  root.querySelector('#pm-close').onclick = close;
  root.querySelector('#pm-cancel').onclick = close;
  root.querySelector('#pm-bg').onclick = (e) => { if (e.target.id === 'pm-bg') close(); };
  root.querySelector('#pm-form').onsubmit = (e) => {
    e.preventDefault();
    const updated = {
      id: isNew ? 'proj-' + Date.now() : p.id,
      title: root.querySelector('#pm-title').value.trim(),
      description: root.querySelector('#pm-desc').value.trim(),
      difficulty: root.querySelector('#pm-diff').value,
      completion: Math.min(100, Math.max(0, parseInt(root.querySelector('#pm-pct').value, 10) || 0)),
      techStack: root.querySelector('#pm-stack').value.split(',').map((s) => s.trim()).filter(Boolean),
      github: root.querySelector('#pm-gh').value.trim(),
      deployment: root.querySelector('#pm-dep').value.trim(),
      requirements: root.querySelector('#pm-req').value.split(',').map((s) => s.trim()).filter(Boolean),
      features: p.features || [],
      notes: p.notes || '',
      learning: root.querySelector('#pm-learn').value.trim(),
      improvements: root.querySelector('#pm-imp').value.trim()
    };
    store.update((s) => {
      if (isNew) s.projects.unshift(updated);
      else {
        const idx = s.projects.findIndex((x) => x.id === updated.id);
        if (idx >= 0) s.projects[idx] = updated;
      }
    });
    close();
    toast(isNew ? 'Project added to portfolio.' : 'Project updated.', 'success');
  };
}
