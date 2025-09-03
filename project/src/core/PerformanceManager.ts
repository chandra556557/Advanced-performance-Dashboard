/**
 * ⚡ REFACTORED: Performance Management System
 * Centralized performance optimization and monitoring
 * Preserves ALL existing functionality while improving performance
 */

import { JMeterAnalysis } from '../types';

// Performance monitoring interfaces
export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  bundleSize: number;
  loadTime: number;
  interactionTime: number;
  cacheHitRate: number;
  errorRate: number;
}

export interface PerformanceConfig {
  enableCaching: boolean;
  enableLazyLoading: boolean;
  enableMemoization: boolean;
  enableVirtualization: boolean;
  cacheSize: number;
  cacheTTL: number;
  chunkSize: number;
  debounceDelay: number;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  hits: number;
}

/**
 * Performance Manager Class
 * Handles all performance optimizations
 */
export class PerformanceManager {
  private static instance: PerformanceManager;
  private cache: Map<string, CacheEntry<any>> = new Map();
  private config: PerformanceConfig;
  private metrics: PerformanceMetrics;
  private observers: Map<string, PerformanceObserver> = new Map();

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = {
      enableCaching: true,
      enableLazyLoading: true,
      enableMemoization: true,
      enableVirtualization: true,
      cacheSize: 100,
      cacheTTL: 300000, // 5 minutes
      chunkSize: 1000,
      debounceDelay: 300,
      ...config
    };

    this.metrics = {
      renderTime: 0,
      memoryUsage: 0,
      bundleSize: 0,
      loadTime: 0,
      interactionTime: 0,
      cacheHitRate: 0,
      errorRate: 0
    };

    this.initializePerformanceMonitoring();
  }

  /**
   * Singleton pattern
   */
  public static getInstance(config?: Partial<PerformanceConfig>): PerformanceManager {
    if (!PerformanceManager.instance) {
      PerformanceManager.instance = new PerformanceManager(config);
    }
    return PerformanceManager.instance;
  }

  /**
   * Initialize performance monitoring
   */
  private initializePerformanceMonitoring(): void {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      // Monitor paint metrics
      this.createObserver('paint', ['paint'], (entries) => {
        entries.forEach((entry) => {
          if (entry.name === 'first-contentful-paint') {
            this.metrics.renderTime = entry.startTime;
          }
        });
      });

      // Monitor navigation metrics
      this.createObserver('navigation', ['navigation'], (entries) => {
        entries.forEach((entry) => {
          this.metrics.loadTime = entry.loadEventEnd - entry.loadEventStart;
        });
      });

      // Monitor memory usage
      if ('memory' in performance) {
        setInterval(() => {
          const memory = (performance as any).memory;
          this.metrics.memoryUsage = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
        }, 5000);
      }
    }
  }

  /**
   * Create performance observer
   */
  private createObserver(
    name: string, 
    entryTypes: string[], 
    callback: (entries: PerformanceEntry[]) => void
  ): void {
    try {
      const observer = new PerformanceObserver((list) => {
        callback(list.getEntries());
      });
      observer.observe({ entryTypes });
      this.observers.set(name, observer);
    } catch (error) {
      console.warn(`Failed to create performance observer for ${name}:`, error);
    }
  }

  /**
   * Cache Management
   */
  public setCache<T>(key: string, data: T, ttl?: number): void {
    if (!this.config.enableCaching) return;

    // Clean up expired entries
    this.cleanupCache();

    // Check cache size limit
    if (this.cache.size >= this.config.cacheSize) {
      this.evictLRU();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.config.cacheTTL,
      hits: 0
    });
  }

  public getCache<T>(key: string): T | null {
    if (!this.config.enableCaching) return null;

    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Update hit count
    entry.hits++;
    this.updateCacheHitRate();

    return entry.data;
  }

  public clearCache(): void {
    this.cache.clear();
  }

  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  private evictLRU(): void {
    let lruKey = '';
    let lruTime = Date.now();

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < lruTime) {
        lruTime = entry.timestamp;
        lruKey = key;
      }
    }

    if (lruKey) {
      this.cache.delete(lruKey);
    }
  }

  private updateCacheHitRate(): void {
    const totalRequests = Array.from(this.cache.values()).reduce((sum, entry) => sum + entry.hits, 0);
    const hits = Array.from(this.cache.values()).filter(entry => entry.hits > 0).length;
    this.metrics.cacheHitRate = totalRequests > 0 ? hits / totalRequests : 0;
  }

  /**
   * Data Processing Optimizations
   */
  public processLargeDataset<T>(
    data: T[], 
    processor: (chunk: T[]) => any[], 
    onProgress?: (progress: number) => void
  ): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      const chunkSize = this.config.chunkSize;
      let currentIndex = 0;

      const processChunk = () => {
        try {
          const chunk = data.slice(currentIndex, currentIndex + chunkSize);
          if (chunk.length === 0) {
            resolve(results);
            return;
          }

          const chunkResults = processor(chunk);
          results.push(...chunkResults);

          currentIndex += chunkSize;
          const progress = currentIndex / data.length;
          onProgress?.(Math.min(progress, 1));

          // Use requestIdleCallback for better performance
          if ('requestIdleCallback' in window) {
            requestIdleCallback(processChunk);
          } else {
            setTimeout(processChunk, 0);
          }
        } catch (error) {
          reject(error);
        }
      };

      processChunk();
    });
  }

  /**
   * Debounced function execution
   */
  public debounce<T extends (...args: any[]) => any>(
    func: T,
    delay?: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: NodeJS.Timeout;
    const debounceDelay = delay || this.config.debounceDelay;

    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), debounceDelay);
    };
  }

  /**
   * Throttled function execution
   */
  public throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let lastCall = 0;

    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func(...args);
      }
    };
  }

  /**
   * Memoization utility
   */
  public memoize<T extends (...args: any[]) => any>(
    func: T,
    keyGenerator?: (...args: Parameters<T>) => string
  ): T {
    if (!this.config.enableMemoization) return func;

    const cache = new Map<string, ReturnType<T>>();

    return ((...args: Parameters<T>) => {
      const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
      
      if (cache.has(key)) {
        return cache.get(key)!;
      }

      const result = func(...args);
      cache.set(key, result);
      return result;
    }) as T;
  }

  /**
   * Virtual scrolling helper
   */
  public createVirtualList<T>(
    items: T[],
    itemHeight: number,
    containerHeight: number,
    scrollTop: number
  ): { visibleItems: T[]; startIndex: number; endIndex: number; totalHeight: number } {
    if (!this.config.enableVirtualization) {
      return {
        visibleItems: items,
        startIndex: 0,
        endIndex: items.length - 1,
        totalHeight: items.length * itemHeight
      };
    }

    const totalHeight = items.length * itemHeight;
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length - 1
    );

    const visibleItems = items.slice(startIndex, endIndex + 1);

    return {
      visibleItems,
      startIndex,
      endIndex,
      totalHeight
    };
  }

  /**
   * Image lazy loading
   */
  public createLazyImageLoader(): IntersectionObserver | null {
    if (!this.config.enableLazyLoading || typeof window === 'undefined') {
      return null;
    }

    return new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
          }
        }
      });
    }, {
      rootMargin: '50px'
    });
  }

  /**
   * Bundle splitting helper
   */
  public async loadChunk(chunkName: string): Promise<any> {
    const cacheKey = `chunk-${chunkName}`;
    const cached = this.getCache(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      // Dynamic import for code splitting
      const module = await import(/* webpackChunkName: "[request]" */ `../chunks/${chunkName}`);
      this.setCache(cacheKey, module);
      return module;
    } catch (error) {
      console.error(`Failed to load chunk ${chunkName}:`, error);
      throw error;
    }
  }

  /**
   * Performance measurement utilities
   */
  public measurePerformance<T>(
    name: string,
    operation: () => T | Promise<T>
  ): T | Promise<T> {
    const startTime = performance.now();
    
    const finish = (result: T) => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.log(`Performance: ${name} took ${duration.toFixed(2)}ms`);
      
      // Store in performance metrics
      if (name.includes('render')) {
        this.metrics.renderTime = duration;
      }
      
      return result;
    };

    try {
      const result = operation();
      
      if (result instanceof Promise) {
        return result.then(finish);
      } else {
        return finish(result);
      }
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      console.error(`Performance: ${name} failed after ${duration.toFixed(2)}ms`, error);
      throw error;
    }
  }

  /**
   * Memory usage monitoring
   */
  public getMemoryUsage(): { used: number; total: number; percentage: number } | null {
    if (typeof window === 'undefined' || !('memory' in performance)) {
      return null;
    }

    const memory = (performance as any).memory;
    return {
      used: memory.usedJSHeapSize,
      total: memory.jsHeapSizeLimit,
      percentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
    };
  }

  /**
   * Network optimization
   */
  public preloadResource(url: string, type: 'script' | 'style' | 'image' | 'fetch' = 'fetch'): void {
    if (typeof document === 'undefined') return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = url;
    
    switch (type) {
      case 'script':
        link.as = 'script';
        break;
      case 'style':
        link.as = 'style';
        break;
      case 'image':
        link.as = 'image';
        break;
      case 'fetch':
        link.as = 'fetch';
        link.crossOrigin = 'anonymous';
        break;
    }

    document.head.appendChild(link);
  }

  /**
   * Service Worker registration for caching
   */
  public async registerServiceWorker(swPath: string = '/sw.js'): Promise<ServiceWorkerRegistration | null> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.register(swPath);
      console.log('Service Worker registered successfully');
      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return null;
    }
  }

  /**
   * Get current performance metrics
   */
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Update configuration
   */
  public updateConfig(newConfig: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Cleanup resources
   */
  public cleanup(): void {
    // Disconnect performance observers
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();

    // Clear cache
    this.clearCache();
  }
}

/**
 * React Hook for performance monitoring
 */
export const usePerformance = (config?: Partial<PerformanceConfig>) => {
  const manager = PerformanceManager.getInstance(config);
  
  return {
    cache: {
      set: manager.setCache.bind(manager),
      get: manager.getCache.bind(manager),
      clear: manager.clearCache.bind(manager)
    },
    debounce: manager.debounce.bind(manager),
    throttle: manager.throttle.bind(manager),
    memoize: manager.memoize.bind(manager),
    measurePerformance: manager.measurePerformance.bind(manager),
    processLargeDataset: manager.processLargeDataset.bind(manager),
    createVirtualList: manager.createVirtualList.bind(manager),
    getMetrics: manager.getMetrics.bind(manager),
    getMemoryUsage: manager.getMemoryUsage.bind(manager)
  };
};

/**
 * Performance optimization utilities
 */
export const PerformanceUtils = {
  /**
   * Optimize JMeter analysis processing
   */
  optimizeAnalysis: async (
    analysis: JMeterAnalysis,
    onProgress?: (progress: number) => void
  ): Promise<JMeterAnalysis> => {
    const manager = PerformanceManager.getInstance();
    
    return manager.measurePerformance('analysis-optimization', async () => {
      // Cache the analysis
      const cacheKey = `analysis-${analysis.totalSamples}-${Date.now()}`;
      manager.setCache(cacheKey, analysis);

      // Process samples in chunks if large dataset
      if (analysis.samples && analysis.samples.length > 1000) {
        const processedSamples = await manager.processLargeDataset(
          analysis.samples,
          (chunk) => chunk.map(sample => ({
            ...sample,
            // Add any processing here
            processed: true
          })),
          onProgress
        );

        return {
          ...analysis,
          samples: processedSamples
        };
      }

      return analysis;
    });
  },

  /**
   * Optimize chart data
   */
  optimizeChartData: (data: any[], maxPoints: number = 1000): any[] => {
    if (data.length <= maxPoints) return data;

    // Downsample data for better performance
    const step = Math.ceil(data.length / maxPoints);
    return data.filter((_, index) => index % step === 0);
  },

  /**
   * Create performance-optimized component
   */
  createOptimizedComponent: <P extends object>(
    Component: React.ComponentType<P>,
    memoKeys?: (keyof P)[]
  ) => {
    return React.memo(Component, (prevProps, nextProps) => {
      if (!memoKeys) return false;

      return memoKeys.every(key => prevProps[key] === nextProps[key]);
    });
  }
};

export default PerformanceManager;