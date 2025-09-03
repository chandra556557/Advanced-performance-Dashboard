import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { ChartLoadingSpinner } from './LoadingSpinner';

interface LazyChartProps {
  children: ReactNode;
  height?: number;
  className?: string;
  threshold?: number;
}

export const LazyChart: React.FC<LazyChartProps> = ({ 
  children, 
  height = 400, 
  className = '',
  threshold = 0.1 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasLoaded) {
          setIsVisible(true);
          setHasLoaded(true);
          observer.disconnect();
        }
      },
      { 
        threshold,
        rootMargin: '50px' // Start loading slightly before the chart becomes visible
      }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
      observer.disconnect();
    };
  }, [threshold, hasLoaded]);

  return (
    <div 
      ref={ref} 
      className={className}
      style={{ minHeight: height }}
    >
      {isVisible ? children : <ChartLoadingSpinner />}
    </div>
  );
};

// Specialized lazy chart for Recharts
export const LazyReChart: React.FC<{ 
  children: ReactNode;
  height?: number;
  className?: string;
}> = ({ children, height = 400, className = '' }) => {
  return (
    <LazyChart height={height} className={className}>
      <div style={{ width: '100%', height }}>
        {children}
      </div>
    </LazyChart>
  );
};

export default LazyChart;