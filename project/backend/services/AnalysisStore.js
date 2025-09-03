/**
 * Simple in-memory analysis store keyed by analysisId
 * Stores full parsed entries and any auxiliary indexes
 */
class AnalysisStore {
  constructor() {
    this.entriesById = new Map();
    this.indexesById = new Map();
  }

  setEntries(analysisId, entries) {
    this.entriesById.set(analysisId, entries);
  }

  getEntries(analysisId) {
    return this.entriesById.get(analysisId) || null;
  }

  hasEntries(analysisId) {
    return this.entriesById.has(analysisId);
  }

  setIndex(analysisId, index) {
    this.indexesById.set(analysisId, index);
  }

  getIndex(analysisId) {
    return this.indexesById.get(analysisId) || null;
  }

  clear(analysisId) {
    this.entriesById.delete(analysisId);
    this.indexesById.delete(analysisId);
  }
}

module.exports = new AnalysisStore();
