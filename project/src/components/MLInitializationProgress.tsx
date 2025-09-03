import React, { useState, useEffect } from 'react';
import { Brain, CheckCircle, Clock, Zap } from 'lucide-react';
import { optimizedMLEngine } from '../utils/optimizedMLEngine';

interface MLInitializationProgressProps {
  onComplete?: () => void;
}

export const MLInitializationProgress: React.FC<MLInitializationProgressProps> = ({ onComplete }) => {
  const [status, setStatus] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const checkStatus = () => {
      const currentStatus = optimizedMLEngine.getInitializationStatus();
      setStatus(currentStatus);
      
      if (currentStatus.isReady) {
        setTimeout(() => {
          setIsVisible(false);
          onComplete?.();
        }, 1000);
      }
    };

    // Check status immediately
    checkStatus();
    
    // Check status every 100ms
    const interval = setInterval(checkStatus, 100);
    
    return () => clearInterval(interval);
  }, [onComplete]);

  if (!isVisible) return null;

  const progress = status ? (status.initialized.length / status.totalModels) * 100 : 0;
  const isInitializing = status?.initializing.length > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <Brain className={`w-8 h-8 ${isInitializing ? 'text-blue-600 animate-pulse' : 'text-green-600'}`} />
            {!isInitializing && <CheckCircle className="w-4 h-4 text-green-600 absolute -top-1 -right-1" />}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isInitializing ? 'Initializing ML Models' : 'ML Models Ready!'}
            </h3>
            <p className="text-sm text-gray-600">
              {isInitializing ? 'Preparing AI analysis engines...' : 'All models loaded successfully'}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Model Status */}
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700 mb-2">Model Status:</div>
          
          {['lstm_forecaster', 'isolation_forest', 'performance_classifier', 'capacity_planner', 'neural_network'].map((model) => {
            const isInitialized = status?.initialized.includes(model);
            const isInitializing = status?.initializing.includes(model);
            
            return (
              <div key={model} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 capitalize">
                  {model.replace('_', ' ')}
                </span>
                <div className="flex items-center gap-2">
                  {isInitialized ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : isInitializing ? (
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-blue-600 animate-spin" />
                      <span className="text-blue-600">Loading...</span>
                    </div>
                  ) : (
                    <div className="w-4 h-4 border-2 border-gray-300 rounded-full" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Performance Indicator */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-blue-800">
            <Zap className="w-4 h-4" />
            <span>Optimized for speed - models initialize on-demand</span>
          </div>
        </div>

        {/* Completion Message */}
        {!isInitializing && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-green-800">
              <CheckCircle className="w-4 h-4" />
              <span>Ready to analyze your JMeter data!</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MLInitializationProgress;
