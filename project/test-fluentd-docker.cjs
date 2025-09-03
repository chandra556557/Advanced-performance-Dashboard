#!/usr/bin/env node

/**
 * Docker-based Fluentd Service Test
 * Tests Fluentd integration when running in Docker
 */

const path = require('path');
const fs = require('fs-extra');
const { exec } = require('child_process');
const util = require('util');
const axios = require('axios');

// Import the FluentdService
const FluentdService = require('./backend/services/FluentdService');

const execAsync = util.promisify(exec);

class DockerFluentdTester {
  constructor() {
    this.fluentdService = new FluentdService();
    this.testResults = {
      passed: 0,
      failed: 0,
      tests: []
    };
  }

  /**
   * Log test result
   */
  logTest(testName, passed, message = '', details = {}) {
    const result = {
      test: testName,
      passed,
      message,
      details,
      timestamp: new Date().toISOString()
    };

    this.testResults.tests.push(result);
    
    if (passed) {
      this.testResults.passed++;
      console.log(`✅ ${testName}: ${message}`);
    } else {
      this.testResults.failed++;
      console.log(`❌ ${testName}: ${message}`);
      if (Object.keys(details).length > 0) {
        console.log(`   Details:`, details);
      }
    }
  }

  /**
   * Test 1: Check if Docker is available
   */
  async testDockerAvailability() {
    console.log('\n🐳 Testing Docker Availability...');
    
    try {
      const { stdout } = await execAsync('docker --version');
      
      if (stdout.includes('Docker version')) {
        this.logTest(
          'Docker Availability',
          true,
          'Docker is available',
          { version: stdout.trim() }
        );
        return true;
      } else {
        this.logTest(
          'Docker Availability',
          false,
          'Docker version not detected',
          { stdout }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Docker Availability',
        false,
        'Docker is not available',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 2: Check if Fluentd Docker container is running
   */
  async testFluentdContainer() {
    console.log('\n📦 Testing Fluentd Container Status...');
    
    try {
      const { stdout } = await execAsync('docker ps --filter name=jmeter-fluentd --format "{{.Names}}\t{{.Status}}\t{{.Ports}}"');
      
      if (stdout.includes('jmeter-fluentd') && stdout.includes('Up')) {
        this.logTest(
          'Fluentd Container Status',
          true,
          'Fluentd container is running',
          { containerInfo: stdout.trim() }
        );
        return true;
      } else {
        // Try to check if container exists but is stopped
        const { stdout: allContainers } = await execAsync('docker ps -a --filter name=jmeter-fluentd --format "{{.Names}}\t{{.Status}}"');
        
        if (allContainers.includes('jmeter-fluentd')) {
          this.logTest(
            'Fluentd Container Status',
            false,
            'Fluentd container exists but is not running',
            { containerInfo: allContainers.trim() }
          );
        } else {
          this.logTest(
            'Fluentd Container Status',
            false,
            'Fluentd container not found',
            { availableContainers: allContainers.trim() }
          );
        }
        return false;
      }
    } catch (error) {
      this.logTest(
        'Fluentd Container Status',
        false,
        'Failed to check container status',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 3: Test Fluentd HTTP endpoint
   */
  async testFluentdHttpEndpoint() {
    console.log('\n🌐 Testing Fluentd HTTP Endpoint...');
    
    try {
      const response = await axios.get('http://localhost:9880/api/plugins.json', {
        timeout: 5000
      });
      
      if (response.status === 200) {
        this.logTest(
          'Fluentd HTTP Endpoint',
          true,
          'HTTP endpoint is accessible',
          { 
            status: response.status,
            contentType: response.headers['content-type']
          }
        );
        return true;
      } else {
        this.logTest(
          'Fluentd HTTP Endpoint',
          false,
          'HTTP endpoint returned unexpected status',
          { status: response.status }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Fluentd HTTP Endpoint',
        false,
        'HTTP endpoint is not accessible',
        { 
          error: error.message,
          suggestion: 'Check if Fluentd container is running and port 9880 is exposed'
        }
      );
      return false;
    }
  }

  /**
   * Test 4: Test Fluentd Forward port
   */
  async testFluentdForwardPort() {
    console.log('\n📡 Testing Fluentd Forward Port...');
    
    try {
      // Use netstat to check if port 24224 is listening
      const { stdout } = await execAsync('netstat -an | findstr :24224');
      
      if (stdout.includes('24224') && stdout.includes('LISTENING')) {
        this.logTest(
          'Fluentd Forward Port',
          true,
          'Forward port 24224 is listening',
          { netstatOutput: stdout.trim() }
        );
        return true;
      } else {
        this.logTest(
          'Fluentd Forward Port',
          false,
          'Forward port 24224 is not listening',
          { netstatOutput: stdout.trim() }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Fluentd Forward Port',
        false,
        'Failed to check forward port',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 5: Test configuration generation
   */
  async testConfigGeneration() {
    console.log('\n⚙️ Testing Configuration Generation...');
    
    const testConfig = {
      logType: 'apache',
      inputFile: '/tmp/test-apache.log',
      outputFormat: 'json',
      analysisId: 'docker-test-001'
    };

    try {
      const result = await this.fluentdService.generateConfig(testConfig);
      
      // Check if config file was created
      const configExists = await fs.pathExists(result.configPath);
      
      if (configExists && result.config && result.config.length > 0) {
        this.logTest(
          'Config Generation',
          true,
          'Configuration generated successfully',
          {
            configPath: result.configPath,
            configLength: result.config.length
          }
        );

        // Clean up test config
        await fs.remove(result.configPath).catch(() => {});
        return true;
      } else {
        this.logTest(
          'Config Generation',
          false,
          'Configuration file not created or empty',
          { configExists, configLength: result.config?.length || 0 }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Config Generation',
        false,
        'Configuration generation failed',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 6: Test log sending to Fluentd
   */
  async testLogSending(fluentdRunning) {
    console.log('\n📤 Testing Log Sending to Fluentd...');
    
    if (!fluentdRunning) {
      this.logTest(
        'Log Sending',
        false,
        'Skipped - Fluentd container not running',
        { reason: 'Fluentd container test failed' }
      );
      return false;
    }

    try {
      // Send a test log entry via HTTP
      const testLogData = {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Test log entry from Docker Fluentd test',
        source: 'docker-test'
      };

      const response = await axios.post('http://localhost:9880/test.log', testLogData, {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200) {
        this.logTest(
          'Log Sending',
          true,
          'Successfully sent test log to Fluentd',
          { 
            status: response.status,
            logData: testLogData
          }
        );
        return true;
      } else {
        this.logTest(
          'Log Sending',
          false,
          'Failed to send log to Fluentd',
          { status: response.status }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Log Sending',
        false,
        'Error sending log to Fluentd',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 7: Test Docker container logs
   */
  async testContainerLogs() {
    console.log('\n📋 Testing Container Logs...');
    
    try {
      const { stdout } = await execAsync('docker logs --tail 10 jmeter-fluentd');
      
      if (stdout.length > 0) {
        this.logTest(
          'Container Logs',
          true,
          'Container logs are accessible',
          { 
            logLines: stdout.split('\n').length,
            recentLogs: stdout.split('\n').slice(-3).join('\n')
          }
        );
        return true;
      } else {
        this.logTest(
          'Container Logs',
          false,
          'No logs found in container',
          { stdout }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Container Logs',
        false,
        'Failed to retrieve container logs',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('🚀 Starting Docker-based Fluentd Service Test Suite');
    console.log('=' .repeat(60));

    const startTime = Date.now();

    // Run tests in sequence
    const dockerAvailable = await this.testDockerAvailability();
    const fluentdRunning = await this.testFluentdContainer();
    await this.testFluentdHttpEndpoint();
    await this.testFluentdForwardPort();
    await this.testConfigGeneration();
    await this.testLogSending(fluentdRunning);
    await this.testContainerLogs();

    const endTime = Date.now();
    const duration = endTime - startTime;

    // Print summary
    console.log('\n' + '=' .repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`✅ Passed: ${this.testResults.passed}`);
    console.log(`❌ Failed: ${this.testResults.failed}`);
    console.log(`⏱️  Duration: ${duration}ms`);
    console.log(`📈 Success Rate: ${((this.testResults.passed / (this.testResults.passed + this.testResults.failed)) * 100).toFixed(1)}%`);

    // Print recommendations
    console.log('\n📋 RECOMMENDATIONS:');
    
    if (this.testResults.failed === 0) {
      console.log('🎉 All tests passed! Fluentd Docker service is working correctly.');
    } else {
      console.log('\n🔧 Issues found:');
      this.testResults.tests
        .filter(test => !test.passed)
        .forEach(test => {
          console.log(`   • ${test.test}: ${test.message}`);
        });

      console.log('\n🛠️  Docker Setup Instructions:');
      console.log('   1. Start Fluentd container: docker-compose up -d fluentd');
      console.log('   2. Check container status: docker ps --filter name=jmeter-fluentd');
      console.log('   3. View container logs: docker logs jmeter-fluentd');
      console.log('   4. Restart if needed: docker restart jmeter-fluentd');
    }

    // Save detailed report
    const reportPath = path.join(__dirname, 'fluentd-docker-test-report.json');
    await fs.writeJson(reportPath, {
      summary: {
        passed: this.testResults.passed,
        failed: this.testResults.failed,
        duration,
        successRate: ((this.testResults.passed / (this.testResults.passed + this.testResults.failed)) * 100).toFixed(1)
      },
      tests: this.testResults.tests,
      timestamp: new Date().toISOString()
    }, { spaces: 2 });

    console.log(`\n📄 Detailed report saved to: ${reportPath}`);

    // Exit with appropriate code
    process.exit(this.testResults.failed > 0 ? 1 : 0);
  }
}

// Run the tests
const tester = new DockerFluentdTester();
tester.runAllTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});