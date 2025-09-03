import React, { useState } from 'react';
import { Brain, Play, Download, RefreshCw } from 'lucide-react';
import AILogAnalysisDashboard from './AILogAnalysisDashboard';
import { LogAnalysisResponse } from '../services/logAnalysisApi';

export const AILogAnalysisDemo: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);

  // Generate comprehensive demo data
  const generateDemoData = (): LogAnalysisResponse => {
    const now = new Date();
    const analysisId = `demo-${Date.now()}`;

    return {
      success: true,
      analysisId,
      detectedLogType: 'apache',
      result: {
        totalEntries: 15420,
        timeRange: {
          start: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
          end: now.toISOString()
        },
        logType: 'apache',
        entries: Array.from({ length: 100 }, (_, i) => ({
          timestamp: new Date(now.getTime() - (100 - i) * 1000).toISOString(),
          level: i % 20 === 0 ? 'error' : i % 5 === 0 ? 'warn' : 'info',
          message: `Sample log entry ${i + 1}`,
          ip: `192.168.1.${(i % 255) + 1}`,
          status: i % 20 === 0 ? 500 : i % 5 === 0 ? 404 : 200,
          responseTime: 100 + Math.random() * 1000
        })),
        summary: {
          totalEntries: 15420,
          timeRange: {
            start: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
            end: now.toISOString()
          },
          topItems: {
            ips: [
              { item: '192.168.1.100', count: 1250 },
              { item: '192.168.1.101', count: 980 },
              { item: '192.168.1.102', count: 750 }
            ],
            urls: [
              { item: '/api/users', count: 3200 },
              { item: '/api/products', count: 2800 },
              { item: '/api/orders', count: 2100 }
            ]
          },
          statistics: {
            errorCount: 1542,
            warningCount: 3084,
            infoCount: 10794,
            errorRate: 10.0,
            averageResponseTime: 245,
            uniqueIPs: 1250,
            uniqueUsers: 890
          }
        },
        aiInsights: {
          healthScore: 78,
          riskLevel: 'medium',
          confidence: 0.87,
          summary: 'AI analysis reveals moderate system health with elevated error rates and potential security concerns. Performance is generally stable but shows signs of degradation during peak hours.',
          keyFindings: [
            'Error rate increased by 15% compared to previous period',
            'Unusual traffic patterns detected from specific IP ranges',
            'Response time degradation observed during peak hours',
            'Multiple failed authentication attempts detected',
            'Database connection pool reaching capacity limits'
          ],
          anomalies: [
            {
              type: 'Volume Spike',
              severity: 'high',
              description: 'Unusual 300% increase in request volume at 14:30',
              timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString()
            },
            {
              type: 'Error Pattern',
              severity: 'medium',
              description: 'Repeated 500 errors from /api/payment endpoint',
              timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString()
            },
            {
              type: 'Security Alert',
              severity: 'high',
              description: 'Multiple failed login attempts from suspicious IP',
              timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString()
            }
          ],
          predictions: [
            {
              type: 'Error Trend',
              description: 'Error rate expected to increase by 25% in next 6 hours',
              confidence: 0.82,
              timeframe: 'Next 6 hours'
            },
            {
              type: 'Performance Forecast',
              description: 'Response time likely to exceed 500ms during peak hours',
              confidence: 0.75,
              timeframe: 'Next 12 hours'
            },
            {
              type: 'Capacity Planning',
              description: 'Server capacity may be reached within 48 hours',
              confidence: 0.68,
              timeframe: 'Next 48 hours'
            }
          ],
          recommendedActions: [
            {
              title: 'Investigate Payment API Errors',
              description: 'Review /api/payment endpoint for potential issues',
              priority: 'high',
              impact: 'high',
              effort: 'medium'
            },
            {
              title: 'Implement Rate Limiting',
              description: 'Add rate limiting for suspicious IP addresses',
              priority: 'medium',
              impact: 'medium',
              effort: 'low'
            },
            {
              title: 'Scale Database Connections',
              description: 'Increase database connection pool size',
              priority: 'medium',
              impact: 'high',
              effort: 'low'
            }
          ],
          alertSuggestions: [
            {
              metric: 'Error Rate',
              condition: 'exceeds',
              threshold: '5%',
              window: '5 minutes',
              severity: 'high'
            },
            {
              metric: 'Response Time',
              condition: 'exceeds',
              threshold: '500ms',
              window: '10 minutes',
              severity: 'medium'
            },
            {
              metric: 'Failed Logins',
              condition: 'exceeds',
              threshold: '10',
              window: '1 minute',
              severity: 'high'
            }
          ],
          security: {
            riskScore: 65,
            threats: [
              {
                type: 'Brute Force Attack',
                severity: 'high',
                description: 'Multiple failed login attempts from 192.168.1.200'
              },
              {
                type: 'SQL Injection Attempt',
                severity: 'medium',
                description: 'Suspicious query patterns detected'
              }
            ],
            vulnerabilities: [
              {
                type: 'Weak Authentication',
                severity: 'medium',
                description: 'No rate limiting on login endpoints'
              }
            ],
            recommendations: [
              {
                title: 'Implement WAF Rules',
                description: 'Add Web Application Firewall rules for SQL injection protection',
                priority: 'high'
              },
              {
                title: 'Enable Rate Limiting',
                description: 'Add rate limiting for authentication endpoints',
                priority: 'medium'
              }
            ]
          },
          performance: {
            performanceScore: 82,
            bottlenecks: [
              {
                component: 'Database',
                description: 'Slow query execution on user table',
                impact: 'High response time degradation'
              },
              {
                component: 'Payment API',
                description: 'External payment service timeout',
                impact: 'Increased error rates'
              }
            ],
            optimizationOpportunities: [
              {
                area: 'Database Queries',
                description: 'Add indexes on frequently queried columns',
                potentialGain: '30% response time improvement'
              },
              {
                area: 'Caching',
                description: 'Implement Redis caching for user data',
                potentialGain: '50% reduction in database load'
              }
            ],
            trends: [
              {
                metric: 'Response Time',
                trend: 'increasing',
                value: '+15% over last hour'
              },
              {
                metric: 'Throughput',
                trend: 'stable',
                value: 'No significant change'
              }
            ]
          }
        }
      },
      metadata: {
        originalFilename: 'demo-apache-logs.log',
        fileSize: 2048576,
        processingTime: 1250,
        analyticsEnabled: {
          advanced: true,
          machineLearning: true,
          ai: true
        }
      }
    };
  };

  const [demoData] = useState<LogAnalysisResponse>(generateDemoData());

  const handleRefresh = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
    }, 2000);
  };

  const handleExport = (format: string) => {
    console.log(`Exporting demo data to ${format}...`);
    // Simulate export
    setTimeout(() => {
      alert(`Demo data exported to ${format} successfully!`);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Demo Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">AI Log Analysis Demo</h1>
              </div>
              <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Demo Mode
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRefresh}
                disabled={isRunning}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} />
                <span>{isRunning ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            This demo showcases the AI-powered log analysis dashboard with realistic sample data. 
            The AI engine analyzes log patterns, detects anomalies, provides security insights, and generates actionable recommendations.
          </div>
        </div>
      </div>

      {/* AI Dashboard */}
      <AILogAnalysisDashboard 
        analysis={demoData}
        onRefresh={handleRefresh}
        onExport={handleExport}
      />
    </div>
  );
};

export default AILogAnalysisDemo;
