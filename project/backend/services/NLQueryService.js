class NLQueryService {
  /**
   * Convert natural language into a simple filter function on entries
   * Supports keywords: error, warning, info, 4xx, 5xx, status:NNN, logger:NAME, contains:TEXT
   */
  parseQuery(nl) {
    const q = (nl || '').toLowerCase();
    const filters = [];

    if (q.includes('error')) filters.push(e => ('' + (e.parsed_level || e.level)).toLowerCase() === 'error');
    if (q.includes('warning') || q.includes('warn')) filters.push(e => ('' + (e.parsed_level || e.level)).toLowerCase().startsWith('warn'));
    if (q.includes('info')) filters.push(e => ('' + (e.parsed_level || e.level)).toLowerCase() === 'info');

    if (q.includes('5xx')) filters.push(e => parseInt(e.parsed_status || e.status) >= 500);
    if (q.includes('4xx')) filters.push(e => parseInt(e.parsed_status || e.status) >= 400 && parseInt(e.parsed_status || e.status) < 500);

    const statusMatch = q.match(/status\s*:\s*(\d{3})/);
    if (statusMatch) {
      const code = parseInt(statusMatch[1]);
      filters.push(e => parseInt(e.parsed_status || e.status) === code);
    }

    const loggerMatch = q.match(/logger\s*:\s*([\w.\-]+)/);
    if (loggerMatch) {
      const logger = loggerMatch[1].toLowerCase();
      filters.push(e => ('' + (e.parsed_logger || e.logger || '')).toLowerCase().includes(logger));
    }

    const containsMatch = q.match(/contains\s*:\s*"([^"]+)"/);
    if (containsMatch) {
      const term = containsMatch[1].toLowerCase();
      filters.push(e => ('' + (e.parsed_message || e.raw_message || '')).toLowerCase().includes(term));
    }

    const combined = (e) => filters.every(f => f(e));
    return combined;
  }

  summarize(entries) {
    const total = entries.length;
    const errors = entries.filter(e => ('' + (e.parsed_level || e.level)).toUpperCase() === 'ERROR').length;
    const warns = entries.filter(e => ('' + (e.parsed_level || e.level)).toUpperCase().startsWith('WARN')).length;
    const infos = entries.filter(e => ('' + (e.parsed_level || e.level)).toUpperCase() === 'INFO').length;
    const http5xx = entries.filter(e => parseInt(e.parsed_status || e.status) >= 500).length;

    const topLoggers = this.topItems(entries, 'parsed_logger');
    const topMessages = this.topText(entries, 'parsed_message');

    return {
      total,
      errors,
      warns,
      infos,
      http5xx,
      topLoggers: topLoggers.slice(0, 5),
      topMessages: topMessages.slice(0, 5)
    };
  }

  topItems(entries, field) {
    const m = new Map();
    entries.forEach(e => {
      const v = e[field];
      if (v) m.set(v, (m.get(v) || 0) + 1);
    });
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([item, count]) => ({ item, count }));
  }

  topText(entries, field) {
    const m = new Map();
    entries.forEach(e => {
      const v = (e[field] || '').toString().toLowerCase();
      if (v) m.set(v, (m.get(v) || 0) + 1);
    });
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([text, count]) => ({ text, count }));
  }
}

module.exports = new NLQueryService();
