const winston = require('winston');

/**
 * LogAIEngineService
 * Orchestrates analytics and ML outputs into AI insights for logs: health score, RCA, recommendations, alerts, predictions
 */
class LogAIEngineService {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()],
    });
  }

  /**
   * Main entry to generate AI insights for logs
   * @param {Array<object>} entries Parsed log entries
   * @param {string} logType Detected/selected log type
   * @param {object} ctx { advancedAnalytics?, mlAnalytics?, summary? }
   */
  async generateLogAIInsights(entries, logType, ctx = {}) {
    const start = Date.now();

    const advancedAnalytics = ctx.advancedAnalytics || null;
    const mlAnalytics = ctx.mlAnalytics || null;
    const summary = ctx.summary || (await this.#buildFallbackSummary(entries, logType));

    const metrics = this.#computeBasicMetrics(entries, logType);
    const healthScore = this.#computeHealthScore(metrics, advancedAnalytics);
    const riskLevel = this.#deriveRiskLevel(healthScore);

    const anomalies = this.#extractTopAnomalies(mlAnalytics, advancedAnalytics);
    const rootCauses = this.#buildRootCauseHypotheses(metrics, advancedAnalytics, mlAnalytics);
    const recommendations = this.#recommendActions(metrics, advancedAnalytics, mlAnalytics);
    const alertSuggestions = this.#suggestAlerts(metrics, logType, advancedAnalytics);
    const predictions = this.#preparePredictions(advancedAnalytics);

    const keyFindings = this.#generateKeyFindings(metrics, anomalies, advancedAnalytics);
    const naturalLanguageSummary = this.#summarize(metrics, logType, advancedAnalytics, mlAnalytics);

    const result = {
      healthScore,
      riskLevel,
      summary: naturalLanguageSummary,
      keyFindings,
      metrics,
      anomalies,
      rootCauses,
      recommendedActions: recommendations,
      alertSuggestions,
      predictions,
      confidence: this.#estimateConfidence(metrics, advancedAnalytics, mlAnalytics),
      processingTime: Date.now() - start,
      modelVersion: 'log-ai-engine-1.0.0',
    };

    return result;
  }

  // ===================== Internal helpers =====================

  #buildFallbackSummary(entries, logType) {
    return Promise.resolve({
      totalEntries: entries.length,
      logType,
    });
  }

  #computeBasicMetrics(entries, logType) {
    const total = entries.length;
    let errorCount = 0;
    let warnCount = 0;
    let infoCount = 0;
    let errorStatusCount = 0; // HTTP status >= 400
    const ipCounts = new Map();
    const urlCounts = new Map();
    const loggerCounts = new Map();

    for (const e of entries) {
      const level = (e.parsed_level || e.level || '').toString().toUpperCase();
      if (level === 'ERROR' || level === 'CRITICAL' || level === 'FATAL') errorCount++;
      else if (level === 'WARN' || level === 'WARNING') warnCount++;
      else if (level === 'INFO') infoCount++;

      if (e.parsed_status && parseInt(e.parsed_status, 10) >= 400) errorStatusCount++;
      if (e.parsed_ip) ipCounts.set(e.parsed_ip, (ipCounts.get(e.parsed_ip) || 0) + 1);

      // Extract URL from parsed_request if present: "METHOD /path HTTP/x.y"
      if (e.parsed_request) {
        const m = String(e.parsed_request).match(/^[A-Z]+\s+([^\s]+)\s+/);
        if (m && m[1]) urlCounts.set(m[1], (urlCounts.get(m[1]) || 0) + 1);
      } else if (e.parsed_url) {
        urlCounts.set(e.parsed_url, (urlCounts.get(e.parsed_url) || 0) + 1);
      }

      if (e.parsed_logger) loggerCounts.set(e.parsed_logger, (loggerCounts.get(e.parsed_logger) || 0) + 1);
    }

    const httpErrorRate = total > 0 ? (errorStatusCount / total) * 100 : 0;
    const appErrorRate = total > 0 ? (errorCount / total) * 100 : 0;

    return {
      total,
      errorCount,
      warnCount,
      infoCount,
      httpErrorRate: Number(httpErrorRate.toFixed(2)),
      appErrorRate: Number(appErrorRate.toFixed(2)),
      uniqueIPs: ipCounts.size,
      topIPs: this.#topN(ipCounts, 10),
      topURLs: this.#topN(urlCounts, 10),
      topLoggers: this.#topN(loggerCounts, 10),
      logType,
    };
  }

  #computeHealthScore(metrics, advancedAnalytics) {
    let score = 100;

    // Penalize by error rates
    score -= Math.min(metrics.appErrorRate * 1.5, 40); // up to -40
    score -= Math.min(metrics.httpErrorRate, 30); // up to -30

    // Warnings impact
    const warnPct = metrics.total > 0 ? (metrics.warnCount / metrics.total) * 100 : 0;
    score -= Math.min(warnPct * 0.5, 10); // up to -10

    // Advanced analytics impact
    if (advancedAnalytics) {
      const anomalyHigh = (advancedAnalytics.anomalyDetection?.summary?.highSeverity || 0);
      const totalAnomalies = advancedAnalytics.anomalyDetection?.summary?.totalAnomalies || 0;
      if (anomalyHigh > 0) score -= Math.min(anomalyHigh * 5, 15);
      if (totalAnomalies > 0) score -= Math.min(totalAnomalies * 0.5, 10);

      // Security risk
      const threatRisk = advancedAnalytics.securityAnalysis?.threatDetection?.riskLevel;
      if (threatRisk === 'high') score -= 15;
      else if (threatRisk === 'medium') score -= 7;

      // Bottlenecks
      if (advancedAnalytics.performanceAnalysis?.bottleneckDetection?.detected) score -= 10;
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  #deriveRiskLevel(healthScore) {
    if (healthScore >= 80) return 'low';
    if (healthScore >= 60) return 'medium';
    if (healthScore >= 40) return 'high';
    return 'critical';
  }

  #extractTopAnomalies(mlAnalytics, advancedAnalytics) {
    const list = [];

    // ML anomalies
    if (mlAnalytics?.anomalyDetection?.algorithms) {
      const algos = mlAnalytics.anomalyDetection.algorithms;
      if (algos.isolationForest?.anomalies) {
        list.push(
          ...algos.isolationForest.anomalies.slice(0, 10).map((a) => ({
            source: 'ml:isolationForest',
            score: a.score,
            severity: a.severity || (a.score > 0.8 ? 'high' : 'medium'),
            message: (a.entry?.parsed_message || a.entry?.raw_message || '').toString().slice(0, 160),
            timestamp: a.entry?.timestamp,
          }))
        );
      }
      if (algos.densityBased?.anomalies) {
        list.push(
          ...algos.densityBased.anomalies.slice(0, 10).map((a) => ({
            source: 'ml:density',
            score: a.isolation || 0.7,
            severity: 'medium',
            message: (a.entry?.parsed_message || a.entry?.raw_message || '').toString().slice(0, 160),
            timestamp: a.entry?.timestamp,
          }))
        );
      }
    }

    // Advanced temporal/pattern anomalies
    if (advancedAnalytics?.anomalyDetection?.summary) {
      const ad = advancedAnalytics.anomalyDetection;
      (ad.temporal?.anomalies || []).slice(0, 5).forEach((a) => {
        list.push({ source: 'analytics:temporal', score: Math.min(Math.abs(a.change || 0), 5), severity: a.severity || 'high', message: a.description, timestamp: a.timestamp });
      });
      (ad.pattern?.anomalies || []).slice(0, 5).forEach((a) => {
        list.push({ source: 'analytics:pattern', score: 0.7, severity: a.severity || 'medium', message: a.description || 'Pattern anomaly', timestamp: a.entry?.timestamp });
      });
    }

    return list.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 15);
  }

  #buildRootCauseHypotheses(metrics, advancedAnalytics, mlAnalytics) {
    const hypotheses = [];

    // Hypothesis: Specific endpoint causing majority of errors
    if (metrics.topURLs.length > 0 && metrics.httpErrorRate > 1) {
      const topUrl = metrics.topURLs[0];
      hypotheses.push({
        hypothesis: `Endpoint ${topUrl.item} likely contributes to elevated error rate`,
        evidence: [
          `HTTP error rate ${metrics.httpErrorRate}%`,
          `Top URL by frequency`,
        ],
        confidence: metrics.httpErrorRate > 5 ? 0.8 : 0.6,
        category: 'application',
      });
    }

    // Hypothesis: A single IP is causing anomalies (potential attack/bot)
    if (metrics.topIPs.length > 0) {
      const [first, second] = metrics.topIPs;
      if (first && (!second || first.count > (second.count * 3 || 1))) {
        hypotheses.push({
          hypothesis: `Single IP ${first.item} dominates traffic; potential abuse or bot`,
          evidence: [`Top IP count ${first.count}`],
          confidence: 0.7,
          category: 'security',
        });
      }
    }

    // Hypothesis: Bottlenecks reported by advanced analytics
    const bottlenecks = advancedAnalytics?.performanceAnalysis?.bottleneckDetection;
    if (bottlenecks?.detected && bottlenecks.components?.length) {
      hypotheses.push({
        hypothesis: `Performance bottlenecks in components: ${bottlenecks.components.map((c) => c.name).join(', ')}`,
        evidence: bottlenecks.components.map((c) => `${c.name} (${c.severity})`),
        confidence: 0.75,
        category: 'performance',
      });
    }

    // Hypothesis: Security threats patterns detected
    const threatDet = advancedAnalytics?.securityAnalysis?.threatDetection;
    if (threatDet?.threats?.length) {
      hypotheses.push({
        hypothesis: 'Suspicious security patterns present in logs',
        evidence: threatDet.threats.slice(0, 3).map((t) => `${t.type}: ${t.pattern}`),
        confidence: threatDet.riskLevel === 'high' ? 0.85 : 0.65,
        category: 'security',
      });
    }

    return hypotheses.slice(0, 6);
  }

  #recommendActions(metrics, advancedAnalytics, mlAnalytics) {
    const actions = [];

    // Error rate mitigation
    if (metrics.appErrorRate > 1 || metrics.httpErrorRate > 1) {
      actions.push({
        title: 'Reduce error rates',
        priority: metrics.appErrorRate > 5 || metrics.httpErrorRate > 5 ? 'high' : 'medium',
        impact: 'high',
        steps: [
          'Investigate top failing endpoints and exceptions',
          'Add defensive error handling and retries',
          'Implement circuit breakers for flaky dependencies',
        ],
      });
    }

    // Rate limiting / WAF for abusive IPs
    if (metrics.topIPs.length && metrics.topIPs[0].count > (metrics.total * 0.1)) {
      actions.push({
        title: 'Mitigate abusive traffic',
        priority: 'medium',
        impact: 'medium',
        steps: [
          `Add rate limiting for IP ${metrics.topIPs[0].item}`,
          'Enable/adjust WAF rules for suspicious patterns',
          'Monitor access logs for spikes',
        ],
      });
    }

    // Address bottlenecks
    if (advancedAnalytics?.performanceAnalysis?.bottleneckDetection?.detected) {
      actions.push({
        title: 'Resolve performance bottlenecks',
        priority: 'high',
        impact: 'high',
        steps: [
          'Optimize the identified components/functions',
          'Add caching for hot endpoints',
          'Profile slow operations; fix N+1 or expensive queries',
        ],
      });
    }

    // Security
    const threats = advancedAnalytics?.securityAnalysis?.threatDetection;
    if (threats?.threats?.length) {
      actions.push({
        title: 'Investigate security threats',
        priority: threats.riskLevel === 'high' ? 'high' : 'medium',
        impact: 'high',
        steps: [
          'Review suspicious log entries and IPs',
          'Harden authentication and input validation',
          'Enable additional security monitoring',
        ],
      });
    }

    return actions.slice(0, 8);
  }

  #suggestAlerts(metrics, logType, advancedAnalytics) {
    const suggestions = [];

    // Error rate alerting
    const baseline = Math.max(metrics.appErrorRate, metrics.httpErrorRate);
    if (baseline >= 1) {
      suggestions.push({
        metric: 'error_rate',
        threshold: Math.max(5, Math.ceil(baseline * 1.5)),
        window: '5m',
        condition: '>=',
        severity: baseline > 5 ? 'high' : 'medium',
        description: 'Alert when error rate spikes above baseline',
      });
    }

    // 5xx ratio for web logs
    if ((metrics.logType === 'apache' || metrics.logType === 'nginx') && metrics.httpErrorRate > 0.5) {
      suggestions.push({
        metric: 'http_5xx_rate',
        threshold: Math.max(1, Math.ceil(metrics.httpErrorRate * 1.2)),
        window: '5m',
        condition: '>=',
        severity: metrics.httpErrorRate > 5 ? 'high' : 'medium',
        description: 'Alert when server error rate increases',
      });
    }

    // Traffic spike detection via analytics
    const temporal = advancedAnalytics?.timeSeriesAnalysis?.changePoints || [];
    if (Array.isArray(temporal) && temporal.length > 0) {
      suggestions.push({
        metric: 'traffic_spike',
        threshold: 'auto',
        window: '1m',
        condition: 'spike',
        severity: 'medium',
        description: 'Alert on sudden traffic spikes or drops',
      });
    }

    return suggestions;
  }

  #preparePredictions(advancedAnalytics) {
    const list = [];
    const pred = advancedAnalytics?.predictiveInsights || {};

    if (pred.errorPrediction) {
      list.push({
        type: 'error',
        probability: Number(pred.errorPrediction.probability || 0),
        timeframe: pred.errorPrediction.timeframe || '1h',
        confidence: Number(pred.errorPrediction.confidence || 0.7),
        description: 'Predicted error occurrence probability',
      });
    }
    if (pred.loadPrediction?.forecast?.length) {
      const next = pred.loadPrediction.forecast[0];
      list.push({
        type: 'load',
        probability: 0,
        timeframe: `${next.hour}:00`,
        confidence: Number(next.confidence || 0.7),
        description: `Predicted load ${next.predictedLoad}`,
      });
    }
    if (pred.failurePrediction) {
      list.push({
        type: 'failure',
        probability: pred.failurePrediction.risk === 'high' ? 0.8 : pred.failurePrediction.risk === 'medium' ? 0.5 : 0.2,
        timeframe: '24-48h',
        confidence: 0.7,
        description: `Failure risk ${pred.failurePrediction.risk}`,
      });
    }

    return list.slice(0, 6);
  }

  #generateKeyFindings(metrics, anomalies, advancedAnalytics) {
    const findings = [];
    findings.push(`Processed ${metrics.total} entries (${metrics.logType}).`);
    if (metrics.appErrorRate > 0) findings.push(`Application error rate: ${metrics.appErrorRate}%.`);
    if (metrics.httpErrorRate > 0) findings.push(`HTTP error rate: ${metrics.httpErrorRate}%.`);
    if (metrics.topURLs[0]) findings.push(`Top endpoint: ${metrics.topURLs[0].item} (${metrics.topURLs[0].count}).`);
    if (metrics.topIPs[0]) findings.push(`Top IP: ${metrics.topIPs[0].item} (${metrics.topIPs[0].count}).`);

    const bottlenecks = advancedAnalytics?.performanceAnalysis?.bottleneckDetection;
    if (bottlenecks?.detected) findings.push('Performance bottlenecks detected.');

    if (anomalies.length > 0) findings.push(`${anomalies.length} notable anomalies identified.`);

    return findings;
  }

  #summarize(metrics, logType, advancedAnalytics, mlAnalytics) {
    const parts = [];
    parts.push(`Analyzed ${metrics.total} ${logType} log entries.`);

    if (metrics.httpErrorRate > 0) parts.push(`HTTP error rate is ${metrics.httpErrorRate}%.`);
    if (metrics.appErrorRate > 0) parts.push(`Application error rate is ${metrics.appErrorRate}%.`);

    const perf = advancedAnalytics?.performanceAnalysis;
    if (perf?.throughputAnalysis?.rps) parts.push(`Average throughput ~${perf.throughputAnalysis.rps} rps.`);

    const sec = advancedAnalytics?.securityAnalysis?.threatDetection;
    if (sec?.threats?.length) parts.push(`Detected ${sec.threats.length} suspicious security patterns.`);

    return parts.join(' ');
  }

  #estimateConfidence(metrics, advancedAnalytics, mlAnalytics) {
    let c = 0.75;
    if (metrics.total > 1000) c += 0.05;
    if (advancedAnalytics) c += 0.05;
    if (mlAnalytics) c += 0.05;
    return Math.min(0.95, c);
  }

  #topN(map, n) {
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([item, count]) => ({ item, count }));
  }
}

module.exports = LogAIEngineService;
