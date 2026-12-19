import { icon } from '../ui/icons.js';
import { renderMarkdown } from '../ui/markdown.js';
import { toast } from '../ui/toast.js';

let activeTab = 'notes'; // notes | resources
let activeFolder = 'All';
let selectedNoteId = null;
let editMode = false;
let resTypeFilter = 'All';

export function renderNotes(container, { store, state, params }) {
  if (params?.noteId) {
    activeTab = 'notes';
    selectedNoteId = params.noteId;
    editMode = false;
  }

  const folders = ['All', ...new Set(state.notes.map((n) => n.folder))];
  const visibleNotes = activeFolder === 'All' ? state.notes : state.notes.filter((n) => n.folder === activeFolder);
  const currentNote = visibleNotes.find((n) => n.id === selectedNoteId) || visibleNotes[0] || null;
  if (currentNote) selectedNoteId = currentNote.id;

  // Gather all resources across roadmap + custom
  const allResources = [
    ...state.customResources,
    ...state.topics.flatMap((t) => (t.resources || []).map((r) => ({ ...r, topic: t.title })))
  ];
  const resTypes = ['All', ...new Set(allResources.map((r) => r.type))];
  const filteredRes = resTypeFilter === 'All' ? allResources : allResources.filter((r) => r.type === resTypeFilter);

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Notes & Learning Resources</h1>
        <p class="page-subtitle">Markdown engineering second brain with syntax highlighting, folders, tags, and curated study links.</p>
      </div>
      <div class="flex items-center gap-2">
        <div class="tabs">
          <button class="tab-btn ${activeTab === 'notes' ? 'active' : ''}" data-nr-tab="notes">Notes (${state.notes.length})</button>
          <button class="tab-btn ${activeTab === 'resources' ? 'active' : ''}" data-nr-tab="resources">Resources (${allResources.length})</button>
        </div>
        ${activeTab === 'notes' ? `<button class="btn btn-primary btn-sm" id="note-new-btn">${icon('plus', 14)} New Note</button>` : ''}
      </div>
    </div>

    ${activeTab === 'notes'
      ? `<div class="grid grid-notes gap-4">
        <div class="card card-compact flex-col gap-3">
          <div class="section-label">Folders</div>
          <div class="flex-col gap-1">
            ${folders
              .map((f) => `<button class="nav-item ${activeFolder === f ? 'active' : ''}" data-folder="${f}" style="width:100%;text-align:left;">
              <span class="left">${icon('folder', 14)}<span>${f}</span></span>
              <span class="nav-badge">${f === 'All' ? state.notes.length : state.notes.filter((n) => n.folder === f).length}</span>
            </button>`)
              .join('')}
          </div>
          <div class="divider" style="margin:6px 0;"></div>
          <div class="section-label">Notes</div>
          <div class="flex-col gap-1" style="max-height:360px;overflow-y:auto;">
            ${visibleNotes
              .map((n) => `<button class="nav-item ${currentNote?.id === n.id ? 'active' : ''}" data-select-note="${n.id}" style="width:100%;text-align:left;padding:8px;">
              <span class="min-w-0" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.title}</span>
            </button>`)
              .join('')}
          </div>
        </div>

        <div class="card" style="min-height:520px;">
          ${currentNote
            ? `<div class="flex items-center justify-between wrap gap-2 pb-3 mb-3" style="border-bottom:1px solid var(--border-subtle);padding-bottom:12px;">
              <div class="min-w-0">
                <div class="flex items-center gap-2 wrap">
                  <h2 style="margin:0;font-size:18px;letter-spacing:-0.02em;">${currentNote.title}</h2>
                  <span class="badge">${currentNote.folder}</span>
                </div>
                <div class="chip-row mt-2">${currentNote.tags.map((t) => `<span class="badge badge-accent">#${t}</span>`).join('')}</div>
              </div>
              <div class="flex items-center gap-2">
                <button class="btn btn-secondary btn-sm" id="note-mode-btn">${editMode ? 'Preview' : 'Edit Markdown'}</button>
                <button class="btn btn-ghost btn-icon-sm" id="note-del-btn" title="Delete note">${icon('trash', 14)}</button>
              </div>
            </div>
            ${editMode
              ? `<div class="flex-col gap-2">
                <div class="grid grid-2 gap-2">
                  <input class="input" id="ne-title" value="${currentNote.title}" placeholder="Note title" />
                  <input class="input" id="ne-tags" value="${currentNote.tags.join(', ')}" placeholder="tags, comma, separated" />
                </div>
                <textarea class="textarea mono" id="ne-content" rows="16" style="font-size:12.5px;">${currentNote.content}</textarea>
                <div class="flex justify-end"><button class="btn btn-primary btn-sm" id="ne-save">Save Note</button></div>
              </div>`
              : `<div class="md-body">${renderMarkdown(currentNote.content)}</div>`}`
            : `<div class="empty-state">Select a note or create a new Markdown note.</div>`}
        </div>
      </div>`
      : `<div class="card">
        <div class="flex items-center justify-between wrap gap-3 mb-4">
          <div class="chip-row">
            ${resTypes.map((rt) => `<button class="chip ${resTypeFilter === rt ? 'active' : ''}" data-rt-filter="${rt}">${rt}</button>`).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" id="res-add-toggle">${icon('plus', 13)} Add Resource</button>
        </div>
        <form id="res-add-form" class="grid grid-4 gap-2 mb-4" style="display:none;">
          <input class="input" id="res-title" placeholder="Title" required />
          <input class="input" id="res-url" type="url" placeholder="https://..." required />
          <select class="select" id="res-type"><option>YouTube</option><option>Documentation</option><option>Book</option><option>Article</option><option>Practice</option><option>Cheat Sheet</option><option>Interview Questions</option></select>
          <button class="btn btn-primary" type="submit">Save Resource</button>
        </form>
        <div class="grid grid-3 gap-3">
          ${filteredRes
            .map(
              (r) => `<a href="${r.url}" target="_blank" rel="noopener noreferrer" class="card card-compact card-hover flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-accent">${r.type}</span>
              <span style="color:var(--text-muted);">${icon('external', 13)}</span>
            </div>
            <div style="font-weight:600;font-size:13px;color:var(--text);">${r.title}</div>
            <div style="font-size:11.5px;color:var(--text-muted);">${r.topic || 'General'}</div>
          </a>`
            )
            .join('')}
        </div>
      </div>`}
  </div>`;

  container.querySelectorAll('[data-nr-tab]').forEach((b) => {
    b.onclick = () => { activeTab = b.dataset.nrTab; renderNotes(container, { store, state, params: null }); };
  });
  container.querySelectorAll('[data-folder]').forEach((b) => {
    b.onclick = () => { activeFolder = b.dataset.folder; renderNotes(container, { store, state, params: null }); };
  });
  container.querySelectorAll('[data-select-note]').forEach((b) => {
    b.onclick = () => { selectedNoteId = b.dataset.selectNote; editMode = false; renderNotes(container, { store, state, params: null }); };
  });
  container.querySelectorAll('[data-rt-filter]').forEach((b) => {
    b.onclick = () => { resTypeFilter = b.dataset.rtFilter; renderNotes(container, { store, state, params: null }); };
  });

  const newBtn = container.querySelector('#note-new-btn');
  if (newBtn) {
    newBtn.onclick = () => {
      const id = 'n-' + Date.now();
      store.update((s) => {
        s.notes.unshift({ id, folder: activeFolder === 'All' ? 'General' : activeFolder, title: 'Untitled Engineering Note', tags: ['draft'], updatedAt: new Date().toISOString().slice(0, 10), content: '# New Note\n\nWrite key takeaways, code snippets, or interview notes here.' });
      });
      selectedNoteId = id;
      editMode = true;
    };
  }

  const modeBtn = container.querySelector('#note-mode-btn');
  if (modeBtn) modeBtn.onclick = () => { editMode = !editMode; renderNotes(container, { store, state, params: null }); };

  const delBtn = container.querySelector('#note-del-btn');
  if (delBtn && currentNote) {
    delBtn.onclick = () => {
      store.update((s) => { s.notes = s.notes.filter((x) => x.id !== currentNote.id); });
      selectedNoteId = null;
      toast('Note deleted.', 'info');
    };
  }

  const saveBtn = container.querySelector('#ne-save');
  if (saveBtn && currentNote) {
    saveBtn.onclick = () => {
      store.update((s) => {
        const n = s.notes.find((x) => x.id === currentNote.id);
        if (!n) return;
        n.title = container.querySelector('#ne-title').value.trim() || n.title;
        n.tags = container.querySelector('#ne-tags').value.split(',').map((x) => x.trim()).filter(Boolean);
        n.content = container.querySelector('#ne-content').value;
        n.updatedAt = new Date().toISOString().slice(0, 10);
      });
      editMode = false;
      toast('Note saved.', 'success');
    };
  }

  const resToggle = container.querySelector('#res-add-toggle');
  const resForm = container.querySelector('#res-add-form');
  if (resToggle && resForm) {
    resToggle.onclick = () => { resForm.style.display = resForm.style.display === 'none' ? 'grid' : 'none'; };
    resForm.onsubmit = (e) => {
      e.preventDefault();
      store.update((s) => {
        s.customResources.unshift({
          id: 'cr-' + Date.now(),
          title: container.querySelector('#res-title').value.trim(),
          url: container.querySelector('#res-url').value.trim(),
          type: container.querySelector('#res-type').value,
          topic: 'Custom'
        });
      });
      toast('Resource saved to library.', 'success');
    };
  }
}
