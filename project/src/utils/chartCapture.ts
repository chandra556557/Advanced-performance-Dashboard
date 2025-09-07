import html2canvas from 'html2canvas';

export interface ChartCaptureOptions {
  scale?: number;
  quality?: number;
  backgroundColor?: string;
  width?: number;
  height?: number;
}

export const captureChartElement = async (
  element: HTMLElement,
  options: ChartCaptureOptions = {}
): Promise<string> => {
  const {
    scale = 2,
    quality = 0.9,
    backgroundColor = '#ffffff',
    width,
    height
  } = options;

  try {
    console.log('Capturing chart element...');
    
    // Wait for any animations to complete
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor,
      width,
      height,
      logging: false,
      removeContainer: false,
      foreignObjectRendering: false,
      imageTimeout: 15000,
      onclone: (clonedDoc) => {
        // Remove any interactive elements from the cloned document
        const clonedElement = clonedDoc.querySelector('[data-chart]') || clonedDoc.body;
        const interactiveElements = clonedElement.querySelectorAll('button, input, select, .hover\\:shadow-lg');
        interactiveElements.forEach(el => {
          if (el instanceof HTMLElement) {
            el.style.display = 'none';
          }
        });
      }
    });

    console.log('Chart captured successfully');
    return canvas.toDataURL('image/png', quality);
  } catch (error) {
    console.error('Error capturing chart:', error);
    throw new Error(`Failed to capture chart: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const captureMultipleCharts = async (
  chartElements: HTMLElement[],
  options: ChartCaptureOptions = {}
): Promise<string[]> => {
  const capturedImages: string[] = [];
  
  for (let i = 0; i < chartElements.length; i++) {
    try {
      console.log(`Capturing chart ${i + 1} of ${chartElements.length}...`);
      const imageData = await captureChartElement(chartElements[i], options);
      capturedImages.push(imageData);
    } catch (error) {
      console.error(`Failed to capture chart ${i + 1}:`, error);
      // Continue with other charts even if one fails
    }
  }
  
  return capturedImages;
};

export const findChartElements = (container: HTMLElement): HTMLElement[] => {
  // Look for charts with data-chart attributes first (most specific)
  const dataChartElements = container.querySelectorAll('[data-chart]');
  console.log(`Found ${dataChartElements.length} elements with data-chart attribute`);
  
  const chartElements: HTMLElement[] = [];
  const seenChartTypes = new Set<string>();
  
  // Process data-chart elements first (these are the main charts we want)
  dataChartElements.forEach(element => {
    if (element instanceof HTMLElement) {
      const chartType = element.getAttribute('data-chart');
      const rect = element.getBoundingClientRect();
      
      if (rect.width > 0 && rect.height > 0 && chartType && !seenChartTypes.has(chartType)) {
        console.log(`Adding chart: ${chartType}, size: ${rect.width}x${rect.height}`);
        chartElements.push(element);
        seenChartTypes.add(chartType);
      }
    }
  });
  
  // If we found data-chart elements, use only those to avoid duplicates
  if (chartElements.length > 0) {
    console.log(`Using ${chartElements.length} data-chart elements to avoid duplicates`);
    return chartElements;
  }
  
  // Fallback: Look for Recharts components only if no data-chart elements found
  console.log('No data-chart elements found, falling back to Recharts detection');
  const rechartsElements = container.querySelectorAll('.recharts-wrapper');
  console.log(`Found ${rechartsElements.length} Recharts elements`);
  
  rechartsElements.forEach(element => {
    if (element instanceof HTMLElement) {
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        // Generate a unique identifier for this chart
        const chartId = `recharts-chart-${chartElements.length + 1}`;
        console.log(`Adding Recharts chart: ${chartId}, size: ${rect.width}x${rect.height}`);
        chartElements.push(element);
      }
    }
  });
  
  console.log(`Total unique chart elements found: ${chartElements.length}`);
  return chartElements;
};

export const waitForChartsToRender = async (timeout: number = 5000): Promise<void> => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkCharts = () => {
      const charts = document.querySelectorAll('.recharts-wrapper, [data-chart]');
      const allRendered = Array.from(charts).every(chart => {
        const rect = chart.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
      
      if (allRendered || Date.now() - startTime > timeout) {
        resolve();
      } else {
        setTimeout(checkCharts, 100);
      }
    };
    
    checkCharts();
  });
};
