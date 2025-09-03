import React, { useState, useEffect } from 'react';
import { getMemoryUsage } from '../utils/performance';

const PerformanceMonitor: React.FC = () => {
  const [memoryUsage, setMemoryUsage] = useState<any>(null);
  const [fps, setFps] = useState<number>(0);
  const [frameCount, setFrameCount] = useState<number>(0);
  const [lastTime, setLastTime] = useState<number>(performance.now());

  useEffect(() => {
    const updateFPS = (currentTime: number) => {
      setFrameCount(prev => prev + 1);

      if (currentTime - lastTime >= 1000) {
        setFps(Math.round(frameCount * 1000 / (currentTime - lastTime)));
        setFrameCount(0);
        setLastTime(currentTime);
      }

      requestAnimationFrame(updateFPS);
    };

    requestAnimationFrame(updateFPS);

    const memoryInterval = setInterval(() => {
      setMemoryUsage(getMemoryUsage());
    }, 5000);

    return () => {
      clearInterval(memoryInterval);
    };
  }, [frameCount, lastTime]);

  if (!memoryUsage) return null;

  const memoryPercent = (memoryUsage.used / memoryUsage.limit * 100).toFixed(1);
  const memoryColor = memoryPercent > 80 ? 'text-red-600' : memoryPercent > 60 ? 'text-yellow-600' : 'text-green-600';
  const fpsColor = fps < 30 ? 'text-red-600' : fps < 50 ? 'text-yellow-600' : 'text-green-600';

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-3 rounded-lg text-xs">
      <div className="space-y-1">
        <div>FPS: <span className={fpsColor}>{fps}</span></div>
        <div>Memory: <span className={memoryColor}>{memoryPercent}%</span></div>
        <div>Used: {(memoryUsage.used / 1024 / 1024).toFixed(1)} MB</div>
      </div>
    </div>
  );
};

export default PerformanceMonitor;
