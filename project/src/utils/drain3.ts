import { LogEntry } from '../types';

// Drain3 Node types
interface DrainNode {
  depth: number;
  keyToken?: string;
  parentNode?: DrainNode;
  childNodes: Map<string, DrainNode>;
  clusterIds: Set<number>;
}

interface LogCluster {
  clusterId: number;
  logTemplateTokens: string[];
  logIds: number[];
  size: number;
}

interface Drain3Config {
  depth: number;
  simTh: number; // similarity threshold
  maxChildren: number;
  maxClusters: number;
}

class Drain3 {
  private config: Drain3Config;
  private rootNode: DrainNode;
  private logClusters: Map<number, LogCluster>;
  private clusterId: number;
  private logId: number;

  constructor(config: Partial<Drain3Config> = {}) {
    this.config = {
      depth: 4,
      simTh: 0.4,
      maxChildren: 100,
      maxClusters: 1000,
      ...config
    };
    
    this.rootNode = {
      depth: 0,
      childNodes: new Map(),
      clusterIds: new Set()
    };
    
    this.logClusters = new Map();
    this.clusterId = 0;
    this.logId = 0;
  }

  // Add a log message to the tree
  addLogMessage(logMessage: string): { clusterId: number; template: string } {
    const contentTokens = this.preprocess(logMessage);
    const matchCluster = this.treeSearch(this.rootNode, contentTokens);
    
    if (matchCluster === null) {
      this.clusterId++;
      const clusterIds = this.addSeqToPrefixTree(this.rootNode, contentTokens);
      const newCluster: LogCluster = {
        clusterId: this.clusterId,
        logTemplateTokens: [...contentTokens],
        logIds: [this.logId],
        size: 1
      };
      
      this.logClusters.set(this.clusterId, newCluster);
      clusterIds.add(this.clusterId);
      
      this.logId++;
      return {
        clusterId: this.clusterId,
        template: this.getTemplate(newCluster.logTemplateTokens)
      };
    } else {
      // Add the new log message to the existing cluster
      const newTemplate = this.createTemplate(contentTokens, matchCluster.logTemplateTokens);
      matchCluster.logTemplateTokens = newTemplate;
      matchCluster.logIds.push(this.logId);
      matchCluster.size++;
      
      this.logId++;
      return {
        clusterId: matchCluster.clusterId,
        template: this.getTemplate(matchCluster.logTemplateTokens)
      };
    }
  }

  // Preprocess log message
  private preprocess(logMessage: string): string[] {
    if (!logMessage || typeof logMessage !== 'string') {
      return [];
    }
    
    // Remove timestamps, IPs, numbers, and other variable parts
    let processed = logMessage
      .replace(/\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:\d{2})?/g, '<TIMESTAMP>')
      .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '<IP>')
      .replace(/\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g, '<UUID>')
      .replace(/\b\d+\b/g, '<NUM>')
      .replace(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, '<EMAIL>')
      .replace(/\b(https?:\/\/[^\s]+)/g, '<URL>')
      .replace(/\b[A-Z0-9]{8,}\b/g, '<ID>');
    
    // Split into tokens and filter
    return processed
      .split(/\s+/)
      .filter(token => token.length > 0)
      .map(token => token.toLowerCase());
  }

  // Search the tree for matching cluster
  private treeSearch(rootNode: DrainNode, contentTokens: string[]): LogCluster | null {
    // First level: group by log message length
    const firstLayerKey = contentTokens.length.toString();
    let parentNode = rootNode.childNodes.get(firstLayerKey);
    
    if (!parentNode) {
      return null;
    }

    // Traverse the tree based on tokens
    let currentDepth = 1;
    let currentNode = parentNode;
    
    while (currentDepth < this.config.depth && currentDepth < contentTokens.length) {
      const keyToken = contentTokens[currentDepth - 1];
      
      if (currentNode.childNodes.has(keyToken)) {
        currentNode = currentNode.childNodes.get(keyToken)!;
      } else if (currentNode.childNodes.has('<*>')) {
        currentNode = currentNode.childNodes.get('<*>')!;
      } else {
        return null;
      }
      
      currentDepth++;
    }

    // Find the best matching cluster
    let bestCluster: LogCluster | null = null;
    let maxSim = -1;
    
    for (const clusterId of currentNode.clusterIds) {
      const cluster = this.logClusters.get(clusterId);
      if (cluster) {
        const sim = this.seqDist(cluster.logTemplateTokens, contentTokens);
        if (sim > maxSim) {
          maxSim = sim;
          bestCluster = cluster;
        }
      }
    }
    
    if (maxSim >= this.config.simTh) {
      return bestCluster;
    }
    
    return null;
  }

  // Add sequence to prefix tree
  private addSeqToPrefixTree(rootNode: DrainNode, contentTokens: string[]): Set<number> {
    const firstLayerKey = contentTokens.length.toString();
    let firstLayerNode = rootNode.childNodes.get(firstLayerKey);
    
    if (!firstLayerNode) {
      firstLayerNode = {
        depth: 1,
        keyToken: firstLayerKey,
        parentNode: rootNode,
        childNodes: new Map(),
        clusterIds: new Set()
      };
      rootNode.childNodes.set(firstLayerKey, firstLayerNode);
    }

    let currentNode = firstLayerNode;
    let currentDepth = 1;
    
    while (currentDepth < this.config.depth && currentDepth < contentTokens.length) {
      const keyToken = contentTokens[currentDepth - 1];
      
      if (!currentNode.childNodes.has(keyToken)) {
        const newNode: DrainNode = {
          depth: currentDepth + 1,
          keyToken,
          parentNode: currentNode,
          childNodes: new Map(),
          clusterIds: new Set()
        };
        currentNode.childNodes.set(keyToken, newNode);
      }
      
      currentNode = currentNode.childNodes.get(keyToken)!;
      currentDepth++;
    }
    
    return currentNode.clusterIds;
  }

  // Calculate sequence distance (similarity)
  private seqDist(seq1: string[], seq2: string[]): number {
    if (seq1.length !== seq2.length) {
      return 0;
    }
    
    let matchCount = 0;
    for (let i = 0; i < seq1.length; i++) {
      if (seq1[i] === seq2[i]) {
        matchCount++;
      }
    }
    
    return matchCount / seq1.length;
  }

  // Create template from two sequences
  private createTemplate(seq1: string[], seq2: string[]): string[] {
    if (seq1.length !== seq2.length) {
      return seq1;
    }
    
    const template: string[] = [];
    for (let i = 0; i < seq1.length; i++) {
      if (seq1[i] === seq2[i]) {
        template.push(seq1[i]);
      } else {
        template.push('<*>');
      }
    }
    
    return template;
  }

  // Get template string
  private getTemplate(tokens: string[]): string {
    return tokens.join(' ');
  }

  // Get all clusters
  getClusters(): LogCluster[] {
    return Array.from(this.logClusters.values());
  }

  // Get cluster statistics
  getClusterStats(): { totalClusters: number; totalLogs: number; avgClusterSize: number } {
    const clusters = this.getClusters();
    const totalLogs = clusters.reduce((sum, cluster) => sum + cluster.size, 0);
    const avgClusterSize = clusters.length > 0 ? totalLogs / clusters.length : 0;
    
    return {
      totalClusters: clusters.length,
      totalLogs,
      avgClusterSize
    };
  }

  // Process multiple log entries
  processLogEntries(logEntries: LogEntry[]): {
    clusters: LogCluster[];
    templates: Map<number, string>;
    logToCluster: Map<number, number>;
  } {
    const templates = new Map<number, string>();
    const logToCluster = new Map<number, number>();
    
    logEntries.forEach((entry, index) => {
      const result = this.addLogMessage(entry.message);
      templates.set(result.clusterId, result.template);
      logToCluster.set(index, result.clusterId);
    });
    
    return {
      clusters: this.getClusters(),
      templates,
      logToCluster
    };
  }
}

export { Drain3, LogCluster, Drain3Config };
export type { DrainNode };