/**
 * Chart Capture Utility
 * Converts chart components to images for PDF export
 */

import html2canvas from 'html2canvas';

export interface ChartCaptureOptions {
  width?: number;
  height?: number;
  backgroundColor?: string;
  scale?: number;
  useCORS?: boolean;
  allowTaint?: boolean;
}

export interface CapturedChart {
  id: string;
  title: string;
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Captures a chart element as a base64 image
 */
export async function captureChart(
  element: HTMLElement,
  options: ChartCaptureOptions = {}
): Promise<string> {
  const defaultOptions: ChartCaptureOptions = {
    width: 800,
    height: 400,
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
    allowTaint: false,
    ...options
  };

  try {
    const canvas = await html2canvas(element, {
      width: defaultOptions.width,
      height: defaultOptions.height,
      backgroundColor: defaultOptions.backgroundColor,
      scale: defaultOptions.scale,
      useCORS: defaultOptions.useCORS,
      allowTaint: defaultOptions.allowTaint,
      logging: false,
      removeContainer: true
    });

    return canvas.toDataURL('image/png', 0.95);
  } catch (error) {
    console.error('Error capturing chart:', error);
    throw new Error(`Failed to capture chart: ${error.message}`);
  }
}

/**
 * Captures multiple charts from the dashboard
 */
export async function captureDashboardCharts(
  chartSelectors: { id: string; title: string; selector: string }[],
  options: ChartCaptureOptions = {}
): Promise<CapturedChart[]> {
  const capturedCharts: CapturedChart[] = [];

  for (const chartConfig of chartSelectors) {
    try {
      const element = document.querySelector(chartConfig.selector) as HTMLElement;
      if (!element) {
        console.warn(`Chart element not found: ${chartConfig.selector}`);
        continue;
      }

      // Wait for chart to render
      await new Promise(resolve => setTimeout(resolve, 500));

      const dataUrl = await captureChart(element, options);
      const rect = element.getBoundingClientRect();

      capturedCharts.push({
        id: chartConfig.id,
        title: chartConfig.title,
        dataUrl,
        width: rect.width,
        height: rect.height
      });
    } catch (error) {
      console.error(`Failed to capture chart ${chartConfig.id}:`, error);
    }
  }

  return capturedCharts;
}

/**
 * Captures charts specifically for AI dashboard
 */
export async function captureAIDashboardCharts(): Promise<CapturedChart[]> {
  const chartConfigs = [
    {
      id: 'response-time-chart',
      title: 'Response Time Analysis',
      selector: '[data-chart="response-time"]'
    },
    {
      id: 'throughput-chart',
      title: 'Throughput Analysis',
      selector: '[data-chart="throughput"]'
    },
    {
      id: 'error-rate-chart',
      title: 'Error Rate Analysis',
      selector: '[data-chart="error-rate"]'
    },
    {
      id: 'performance-overview',
      title: 'Performance Overview',
      selector: '[data-chart="performance-overview"]'
    }
  ];

  return captureDashboardCharts(chartConfigs, {
    width: 800,
    height: 400,
    scale: 2
  });
}

/**
 * Captures charts for log analysis dashboard
 */
export async function captureLogAnalysisCharts(): Promise<CapturedChart[]> {
  const chartConfigs = [
    {
      id: 'log-volume-chart',
      title: 'Log Volume Over Time',
      selector: '[data-chart="log-volume"]'
    },
    {
      id: 'error-distribution',
      title: 'Error Distribution',
      selector: '[data-chart="error-distribution"]'
    },
    {
      id: 'security-events',
      title: 'Security Events',
      selector: '[data-chart="security-events"]'
    },
    {
      id: 'performance-metrics',
      title: 'Performance Metrics',
      selector: '[data-chart="performance-metrics"]'
    }
  ];

  return captureDashboardCharts(chartConfigs, {
    width: 800,
    height: 400,
    scale: 2
  });
}

/**
 * Utility to wait for charts to fully render
 */
export function waitForChartsToRender(timeout: number = 3000): Promise<void> {
  return new Promise((resolve) => {
    const checkCharts = () => {
      const charts = document.querySelectorAll('[data-chart]');
      const allRendered = Array.from(charts).every(chart => {
        const svg = chart.querySelector('svg');
        const canvas = chart.querySelector('canvas');
        return svg || canvas;
      });

      if (allRendered || timeout <= 0) {
        resolve();
      } else {
        setTimeout(() => {
          timeout -= 100;
          checkCharts();
        }, 100);
      }
    };

    checkCharts();
  });
}

/**
 * Converts captured charts to a format suitable for PDF templates
 */
export function formatChartsForPDF(charts: CapturedChart[]): Record<string, string> {
  const chartImages: Record<string, string> = {};
  
  charts.forEach(chart => {
    chartImages[chart.id] = chart.dataUrl;
  });

  return chartImages;
}