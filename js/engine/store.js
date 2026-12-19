import { createInitialTopics } from '../data/roadmap.js';
import { createInitialState } from '../data/seeds.js';

const STORAGE_KEY = 'careeros_state_v3';
const LEGACY_KEYS = ['careeros_state_v1', 'careeros_state_v2'];

class CareerOSStore {
  constructor() {
    this.listeners = new Set();
    this.clearLegacy();
    this.state = this.load();
  }

  clearLegacy() {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch (_) {}
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.topics && parsed.tasks && parsed.profile) {
          // Ensure newly added academic study timing fields default cleanly without wiping user data
          if (parsed.profile.academicHours === undefined) parsed.profile.academicHours = 1;
          if (!parsed.profile.academicStart) parsed.profile.academicStart = '20:30';
          if (!parsed.profile.academicEnd) parsed.profile.academicEnd = '21:30';
          return parsed;
        }
      }
    } catch (e) {
      console.warn('CareerOS store load fallback:', e);
    }
    const fresh = createInitialState();
    fresh.topics = createInitialTopics();
    return fresh;
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('CareerOS store save failed:', e);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(change = 'update') {
    this.save();
    this.listeners.forEach((fn) => {
      try { fn(this.state, change); } catch (err) { console.error(err); }
    });
  }

  update(mutator, change = 'update') {
    mutator(this.state);
    this.emit(change);
  }

  getState() {
    return this.state;
  }

  reset() {
    this.clearLegacy();
    const fresh = createInitialState();
    fresh.topics = createInitialTopics();
    this.state = fresh;
    this.emit('reset');
  }

  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  }

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.topics) || !parsed.profile) {
      throw new Error('Invalid CareerOS backup file.');
    }
    this.state = parsed;
    this.emit('import');
  }
}

export const store = new CareerOSStore();
