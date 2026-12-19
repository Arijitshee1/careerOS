import { icon } from '../ui/icons.js';
import { toast } from '../ui/toast.js';

export function renderSettings(container, { store, state, toggleTheme }) {
  const p = state.profile;

  container.innerHTML = `<div class="view-enter">
    <div class="page-header">
      <div>
        <h1 class="page-title">Settings & Constraints</h1>
        <p class="page-subtitle">Configure your daily hard constraints, optional LLM enhancement key, theme, and local-first backups.</p>
      </div>
      <button class="btn btn-secondary btn-sm" id="set-theme">${icon(state.theme === 'dark' ? 'sun' : 'moon', 14)} Switch to ${state.theme === 'dark' ? 'Light' : 'Dark'} Mode</button>
    </div>

    <div class="grid grid-2 gap-4">
      <form class="card flex-col gap-3" id="set-profile-form">
        <h2 class="card-title mb-1">${icon('clock', 15)} Profile & Daily Constraints</h2>
        <div class="grid grid-2 gap-3">
          <div><label class="field-label">Name</label><input class="input" id="sp-name" value="${p.name}" /></div>
          <div><label class="field-label">Education</label><input class="input" id="sp-degree" value="${p.degree}" /></div>
        </div>
        <div><label class="field-label">Target Role</label><input class="input" id="sp-role" value="${p.targetRole}" /></div>
        <div class="grid grid-2 gap-3">
          <div><label class="field-label">College Start</label><input class="input mono" id="sp-cs" type="time" value="${p.collegeStart}" /></div>
          <div><label class="field-label">College End</label><input class="input mono" id="sp-ce" type="time" value="${p.collegeEnd}" /></div>
        </div>
        <div class="grid grid-2 gap-3">
          <div><label class="field-label">Academic Study Start</label><input class="input mono" id="sp-as" type="time" value="${p.academicStart || '20:30'}" /></div>
          <div><label class="field-label">Academic Study End</label><input class="input mono" id="sp-ae" type="time" value="${p.academicEnd || '21:30'}" /></div>
        </div>
        <div class="grid grid-3 gap-3">
          <div><label class="field-label">Academic (hrs/day)</label><input class="input mono" id="sp-acad" type="number" step="0.5" min="0" max="6" value="${p.academicHours ?? 1}" /></div>
          <div><label class="field-label">Daily Gym (hrs)</label><input class="input mono" id="sp-gym" type="number" step="0.5" min="0" max="4" value="${p.gymHours}" /></div>
          <div><label class="field-label">Sleep Target (hrs)</label><input class="input mono" id="sp-sleep" type="number" step="0.5" min="5" max="10" value="${p.sleepHours}" /></div>
        </div>
        <div class="flex justify-end mt-2"><button class="btn btn-primary btn-sm" type="submit">Save Constraints</button></div>
      </form>

      <div class="flex-col gap-4">
        <form class="card flex-col gap-3" id="set-ai-form">
          <h2 class="card-title mb-1">${icon('sparkles', 15)} Optional Live AI Provider</h2>
          <p style="margin:0;font-size:12px;color:var(--text-muted);">CareerOS works 100% locally offline with its built-in NLP adaptive engine. Optionally add a Gemini or OpenAI key for extra LLM commentary (stored only in your browser).</p>
          <div>
            <label class="field-label">Provider</label>
            <select class="select" id="sa-provider">
              <option value="none" ${p.apiProvider === 'none' ? 'selected' : ''}>Local Adaptive Engine Only (Default)</option>
              <option value="gemini" ${p.apiProvider === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
              <option value="openai" ${p.apiProvider === 'openai' ? 'selected' : ''}>OpenAI API</option>
            </select>
          </div>
          <div>
            <label class="field-label">API Key (stored locally)</label>
            <input class="input mono" id="sa-key" type="password" value="${p.apiKey || ''}" placeholder="Optional key..." />
          </div>
          <div class="flex justify-end"><button class="btn btn-secondary btn-sm" type="submit">Save AI Config</button></div>
        </form>

        <div class="card flex-col gap-3">
          <h2 class="card-title mb-1">${icon('shield', 15)} Data, Offline PWA & Keyboard Shortcuts</h2>
          <div class="flex wrap gap-2">
            <button class="btn btn-secondary btn-sm" id="set-export">${icon('download', 14)} Export JSON Backup</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">${icon('upload', 14)} Import Backup<input type="file" id="set-import" accept="application/json" hidden /></label>
            <button class="btn btn-danger btn-sm" id="set-reset">${icon('rotateCcw', 14)} Reset Demo Data</button>
          </div>
          <div class="divider" style="margin:4px 0;"></div>
          <div class="flex wrap gap-2" style="font-size:11.5px;color:var(--text-secondary);">
            <span><span class="kbd">Ctrl+K</span> Search</span>
            <span><span class="kbd">T</span> Timer</span>
            <span><span class="kbd">Shift+J</span> Journal</span>
            <span><span class="kbd">G</span>+<span class="kbd">D/R/M/A/P/I/N/C</span> Navigate</span>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  container.querySelector('#set-theme').onclick = () => toggleTheme();

  container.querySelector('#set-profile-form').onsubmit = (e) => {
    e.preventDefault();
    store.update((s) => {
      s.profile.name = container.querySelector('#sp-name').value.trim() || 'Engineer';
      s.profile.degree = container.querySelector('#sp-degree').value.trim();
      s.profile.targetRole = container.querySelector('#sp-role').value.trim();
      s.profile.collegeStart = container.querySelector('#sp-cs').value;
      s.profile.collegeEnd = container.querySelector('#sp-ce').value;
      s.profile.academicStart = container.querySelector('#sp-as').value || '20:30';
      s.profile.academicEnd = container.querySelector('#sp-ae').value || '21:30';
      const acadVal = parseFloat(container.querySelector('#sp-acad').value);
      s.profile.academicHours = Number.isNaN(acadVal) ? 1 : acadVal;
      s.profile.gymHours = parseFloat(container.querySelector('#sp-gym').value) || 1.5;
      s.profile.sleepHours = parseFloat(container.querySelector('#sp-sleep').value) || 7.5;
    });
    toast('Constraints saved — routine & dashboards updated.', 'success');
  };

  container.querySelector('#set-ai-form').onsubmit = (e) => {
    e.preventDefault();
    store.update((s) => {
      s.profile.apiProvider = container.querySelector('#sa-provider').value;
      s.profile.apiKey = container.querySelector('#sa-key').value.trim();
    });
    toast('AI configuration saved locally.', 'success');
  };

  container.querySelector('#set-export').onclick = () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `careeros-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('Exported CareerOS backup JSON.', 'success');
  };

  container.querySelector('#set-import').onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJSON(String(reader.result));
        toast('Backup imported successfully.', 'success');
      } catch (err) {
        toast('Invalid backup JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  container.querySelector('#set-reset').onclick = () => {
    if (confirm('Reset all CareerOS data to initial demo state?')) {
      store.reset();
      toast('CareerOS reset to fresh demo state.', 'info');
    }
  };
}
