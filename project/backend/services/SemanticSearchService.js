const crypto = require('crypto');

class SemanticSearchService {
  constructor() {
    this.indices = new Map(); // analysisId -> { docs: [], vocab: Map, idf: Map, vectors: [] }
  }

  buildIndex(analysisId, entries, options = {}) {
    const docs = entries.map((e, i) => ({
      id: i,
      text: this.extractText(e),
      meta: {
        timestamp: e.timestamp || e.parsed_timestamp,
        level: e.parsed_level || e.level,
        status: e.parsed_status || e.status
      }
    }));

    const vocab = new Map();
    const docFreq = new Map();
    const tokenized = docs.map(d => this.tokenize(d.text));

    // Build vocabulary and document frequencies
    tokenized.forEach(tokens => {
      const seen = new Set();
      tokens.forEach(t => {
        if (!vocab.has(t)) vocab.set(t, vocab.size);
        if (!seen.has(t)) {
          seen.add(t);
          docFreq.set(t, (docFreq.get(t) || 0) + 1);
        }
      });
    });

    const N = docs.length;
    const idf = new Map();
    for (const [term, df] of docFreq.entries()) {
      idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
    }

    // Build TF-IDF vectors
    const vectors = tokenized.map(tokens => this.toVector(tokens, vocab, idf));

    this.indices.set(analysisId, { docs, vocab, idf, vectors });
    return { totalDocs: docs.length, vocabSize: vocab.size };
  }

  search(analysisId, query, topK = 10) {
    const index = this.indices.get(analysisId);
    if (!index) return [];

    const qTokens = this.tokenize(query);
    const qVec = this.toVector(qTokens, index.vocab, index.idf);

    const scores = index.vectors.map((vec, i) => ({ i, score: this.cosineSim(qVec, vec) }));
    scores.sort((a, b) => b.score - a.score);

    return scores.slice(0, topK).map(({ i, score }) => ({ score, ...index.docs[i] }));
  }

  extractText(entry) {
    const fields = [
      entry.parsed_message, entry.raw_message,
      entry.parsed_logger, entry.parsed_level,
      entry.parsed_request, entry.parsed_url,
    ];
    return fields.filter(Boolean).join(' ').toLowerCase();
  }

  tokenize(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[^a-z0-9_\-\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1);
  }

  toVector(tokens, vocab, idf) {
    const vec = new Float32Array(vocab.size);
    const tf = new Map();
    tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    for (const [term, count] of tf.entries()) {
      const idx = vocab.get(term);
      if (idx !== undefined) {
        const tfVal = 1 + Math.log(count);
        const idfVal = idf.get(term) || 0;
        vec[idx] = tfVal * idfVal;
      }
    }
    const norm = Math.hypot(...vec);
    if (norm > 0) {
      for (let i = 0; i < vec.length; i++) vec[i] /= norm;
    }
    return vec;
  }

  cosineSim(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
    return sum;
  }
}

module.exports = new SemanticSearchService();
