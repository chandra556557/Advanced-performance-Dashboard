import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle, CheckCircle, Clock, Settings, Plus, X, Save, Trash2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'greater_than' | 'less_than' | 'equals';
  threshold: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  description: string;
}

interface Alert {
  id: string;
  ruleId: string;
  ruleName: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  acknowledged: boolean;
  value: number;
  threshold: number;
}

const defaultRules: AlertRule[] = [
  {
    id: '1',
    name: 'High Response Time',
    metric: 'response_time',
    condition: 'greater_than',
    threshold: 1000,
    severity: 'high',
    enabled: true,
    description: 'Alert when response time exceeds 1000ms'
  },
  {
    id: '2',
    name: 'High Error Rate',
    metric: 'error_rate',
    condition: 'greater_than',
    threshold: 5,
    severity: 'critical',
    enabled: true,
    description: 'Alert when error rate exceeds 5%'
  },
  {
    id: '3',
    name: 'Low Throughput',
    metric: 'throughput',
    condition: 'less_than',
    threshold: 10,
    severity: 'medium',
    enabled: true,
    description: 'Alert when throughput drops below 10 req/s'
  }
];

export const AlertSystem: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [rules, setRules] = useState<AlertRule[]>(defaultRules);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);
  const [newRule, setNewRule] = useState<Partial<AlertRule>>({
    name: '',
    metric: 'response_time',
    condition: 'greater_than',
    threshold: 0,
    severity: 'medium',
    enabled: true,
    description: ''
  });

  // Simulate alert generation
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate metric values
      const metrics = {
        response_time: 500 + Math.random() * 1000,
        error_rate: Math.random() * 10,
        throughput: 5 + Math.random() * 20,
        cpu_usage: 30 + Math.random() * 60,
        memory_usage: 40 + Math.random() * 50
      };

      // Check rules against metrics
      rules.forEach(rule => {
        if (!rule.enabled) return;

        const metricValue = metrics[rule.metric as keyof typeof metrics];
        if (!metricValue) return;

        let shouldAlert = false;
        switch (rule.condition) {
          case 'greater_than':
            shouldAlert = metricValue > rule.threshold;
            break;
          case 'less_than':
            shouldAlert = metricValue < rule.threshold;
            break;
          case 'equals':
            shouldAlert = Math.abs(metricValue - rule.threshold) < 0.1;
            break;
        }

        if (shouldAlert) {
          // Check if we already have a recent alert for this rule
          const recentAlert = alerts.find(a => 
            a.ruleId === rule.id && 
            Date.now() - a.timestamp < 30000 // 30 seconds
          );

          if (!recentAlert) {
            const newAlert: Alert = {
              id: `${Date.now()}-${rule.id}-${Math.random().toString(36).substr(2, 9)}`,
              ruleId: rule.id,
              ruleName: rule.name,
              message: `${rule.name}: ${metricValue.toFixed(2)} ${rule.condition.replace('_', ' ')} ${rule.threshold}`,
              severity: rule.severity,
              timestamp: Date.now(),
              acknowledged: false,
              value: metricValue,
              threshold: rule.threshold
            };

            setAlerts(prev => [newAlert, ...prev.slice(0, 49)]); // Keep last 50 alerts

            // Show toast notification
            const toastOptions = {
              duration: 5000,
              style: {
                background: getSeverityColor(rule.severity),
                color: 'white',
              },
            };

            toast(newAlert.message, toastOptions);
          }
        }
      });
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [rules, alerts]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#059669';
      default: return '#3b82f6';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-800';
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'low': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
    toast.success('Alert acknowledged');
  };

  const deleteAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const saveRule = () => {
    if (!newRule.name || !newRule.description || newRule.threshold === undefined) {
      toast.error('Please fill in all required fields');
      return;
    }

    const rule: AlertRule = {
      id: editingRule?.id || `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: newRule.name!,
      metric: newRule.metric!,
      condition: newRule.condition!,
      threshold: newRule.threshold!,
      severity: newRule.severity!,
      enabled: newRule.enabled!,
      description: newRule.description!
    };

    if (editingRule) {
      setRules(prev => prev.map(r => r.id === rule.id ? rule : r));
      toast.success('Alert rule updated');
    } else {
      setRules(prev => [...prev, rule]);
      toast.success('Alert rule created');
    }

    setShowRuleForm(false);
    setEditingRule(null);
    setNewRule({
      name: '',
      metric: 'response_time',
      condition: 'greater_than',
      threshold: 0,
      severity: 'medium',
      enabled: true,
      description: ''
    });
  };

  const editRule = (rule: AlertRule) => {
    setEditingRule(rule);
    setNewRule(rule);
    setShowRuleForm(true);
  };

  const deleteRule = (ruleId: string) => {
    setRules(prev => prev.filter(r => r.id !== ruleId));
    toast.success('Alert rule deleted');
  };

  const toggleRule = (ruleId: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg relative">
              <Bell className="w-6 h-6 text-white" />
              {unacknowledgedCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unacknowledgedCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                Alert System
              </h1>
              <p className="text-gray-600">Real-time monitoring and alerting</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowRuleForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            New Rule
          </button>
        </div>
      </div>

      {/* Alert Rules */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-lg">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Alert Rules</h2>
          </div>
          
          <div className="space-y-3">
            {rules.map((rule) => (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleRule(rule.id)}
                      className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                        rule.enabled ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                        rule.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                    
                    <div>
                      <h3 className="font-medium text-gray-900">{rule.name}</h3>
                      <p className="text-sm text-gray-500">{rule.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSeverityBg(rule.severity)}`}>
                          {rule.severity}
                        </span>
                        <span className="text-xs text-gray-500">
                          {rule.metric.replace('_', ' ')} {rule.condition.replace('_', ' ')} {rule.threshold}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => editRule(rule)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Alerts */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-red-400 to-pink-500 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Active Alerts ({alerts.length})</h2>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {alerts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-600">No active alerts</p>
                </motion.div>
              ) : (
                alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`p-4 rounded-lg border-l-4 ${getSeverityBg(alert.severity)} ${
                      alert.acknowledged ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{alert.ruleName}</h3>
                          {alert.acknowledged && (
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                              Acknowledged
                            </span>
                          )}
                        </div>
                        <p className="text-sm opacity-90">{alert.message}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs opacity-75">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(alert.timestamp).toLocaleTimeString()}
                          </span>
                          <span>Value: {alert.value.toFixed(2)}</span>
                          <span>Threshold: {alert.threshold}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {!alert.acknowledged && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="px-3 py-1 bg-white bg-opacity-50 hover:bg-opacity-75 rounded text-xs font-medium transition-colors duration-200"
                          >
                            Acknowledge
                          </button>
                        )}
                        <button
                          onClick={() => deleteAlert(alert.id)}
                          className="p-1 hover:bg-white hover:bg-opacity-25 rounded transition-colors duration-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Rule Form Modal */}
      <AnimatePresence>
        {showRuleForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingRule ? 'Edit Alert Rule' : 'Create Alert Rule'}
                </h3>
                <button
                  onClick={() => {
                    setShowRuleForm(false);
                    setEditingRule(null);
                    setNewRule({
                      name: '',
                      metric: 'response_time',
                      condition: 'greater_than',
                      threshold: 0,
                      severity: 'medium',
                      enabled: true,
                      description: ''
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rule Name</label>
                  <input
                    type="text"
                    value={newRule.name || ''}
                    onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter rule name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Metric</label>
                  <select
                    value={newRule.metric || 'response_time'}
                    onChange={(e) => setNewRule(prev => ({ ...prev, metric: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="response_time">Response Time</option>
                    <option value="error_rate">Error Rate</option>
                    <option value="throughput">Throughput</option>
                    <option value="cpu_usage">CPU Usage</option>
                    <option value="memory_usage">Memory Usage</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                    <select
                      value={newRule.condition || 'greater_than'}
                      onChange={(e) => setNewRule(prev => ({ ...prev, condition: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="greater_than">Greater Than</option>
                      <option value="less_than">Less Than</option>
                      <option value="equals">Equals</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Threshold</label>
                    <input
                      type="number"
                      value={newRule.threshold || 0}
                      onChange={(e) => setNewRule(prev => ({ ...prev, threshold: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
                  <select
                    value={newRule.severity || 'medium'}
                    onChange={(e) => setNewRule(prev => ({ ...prev, severity: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newRule.description || ''}
                    onChange={(e) => setNewRule(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Describe when this alert should trigger"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowRuleForm(false);
                    setEditingRule(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={saveRule}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                >
                  <Save className="w-4 h-4 inline mr-2" />
                  Save Rule
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};