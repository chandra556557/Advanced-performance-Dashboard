#!/usr/bin/env node

/**
 * Comprehensive Fluentd Service Test
 * Tests all aspects of the Fluentd integration
 */

const path = require('path');
const fs = require('fs-extra');
const { exec } = require('child_process');
const util = require('util');

// Import the FluentdService
const FluentdService = require('./backend/services/FluentdService');

const execAsync = util.promisify(exec);

class FluentdServiceTester {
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
   * Test 1: Check if Fluentd is installed
   */
  async testFluentdInstallation() {
    console.log('\n🔍 Testing Fluentd Installation...');
    
    try {
      const result = await this.fluentdService.getFluentdVersion();
      
      if (result.version && result.version !== 'unknown') {
        this.logTest(
          'Fluentd Installation',
          true,
          `Fluentd ${result.version} is installed`,
          { version: result.version }
        );
        return true;
      } else {
        this.logTest(
          'Fluentd Installation',
          false,
          'Fluentd version could not be determined',
          { stdout: result.stdout, stderr: result.stderr }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Fluentd Installation',
        false,
        'Fluentd is not installed or not accessible',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 2: Check Fluentd health
   */
  async testFluentdHealth() {
    console.log('\n🏥 Testing Fluentd Health...');
    
    try {
      const health = await this.fluentdService.checkHealth();
      
      if (health.healthy) {
        this.logTest(
          'Fluentd Health Check',
          true,
          'Fluentd is healthy',
          {
            version: health.version,
            httpEndpoint: health.httpEndpoint
          }
        );
        return true;
      } else {
        this.logTest(
          'Fluentd Health Check',
          false,
          'Fluentd health check failed',
          { error: health.error }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Fluentd Health Check',
        false,
        'Health check threw an error',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 3: Test configuration generation
   */
  async testConfigGeneration() {
    console.log('\n⚙️ Testing Configuration Generation...');
    
    const testConfigs = [
      {
        logType: 'apache',
        inputFile: '/tmp/test-apache.log',
        outputFormat: 'json',
        analysisId: 'test-apache-001'
      },
      {
        logType: 'nginx',
        inputFile: '/tmp/test-nginx.log',
        outputFormat: 'json',
        analysisId: 'test-nginx-001'
      },
      {
        logType: 'json',
        inputFile: '/tmp/test-json.log',
        outputFormat: 'json',
        analysisId: 'test-json-001'
      },
      {
        logType: 'custom',
        inputFile: '/tmp/test-custom.log',
        customPattern: '/^(?<timestamp>\\d{4}-\\d{2}-\\d{2}) (?<level>\\w+) (?<message>.*)$/',
        outputFormat: 'json',
        analysisId: 'test-custom-001'
      }
    ];

    let allPassed = true;

    for (const config of testConfigs) {
      try {
        const result = await this.fluentdService.generateConfig(config);
        
        // Check if config file was created
        const configExists = await fs.pathExists(result.configPath);
        
        if (configExists && result.config && result.config.length > 0) {
          this.logTest(
            `Config Generation (${config.logType})`,
            true,
            `Configuration generated successfully`,
            {
              configPath: result.configPath,
              configLength: result.config.length
            }
          );
        } else {
          this.logTest(
            `Config Generation (${config.logType})`,
            false,
            'Configuration file not created or empty',
            { configExists, configLength: result.config?.length || 0 }
          );
          allPassed = false;
        }

        // Clean up test config
        await fs.remove(result.configPath).catch(() => {});

      } catch (error) {
        this.logTest(
          `Config Generation (${config.logType})`,
          false,
          'Configuration generation failed',
          { error: error.message }
        );
        allPassed = false;
      }
    }

    return allPassed;
  }

  /**
   * Test 4: Test directory creation
   */
  async testDirectorySetup() {
    console.log('\n📁 Testing Directory Setup...');
    
    try {
      await this.fluentdService.ensureDirectories();
      
      const configDir = path.join(__dirname, 'backend/fluentd/configs');
      const outputDir = path.join(__dirname, 'backend/fluentd/output');
      
      const configDirExists = await fs.pathExists(configDir);
      const outputDirExists = await fs.pathExists(outputDir);
      
      if (configDirExists && outputDirExists) {
        this.logTest(
          'Directory Setup',
          true,
          'Required directories exist',
          {
            configDir: configDirExists,
            outputDir: outputDirExists
          }
        );
        return true;
      } else {
        this.logTest(
          'Directory Setup',
          false,
          'Required directories missing',
          {
            configDir: configDirExists,
            outputDir: outputDirExists
          }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Directory Setup',
        false,
        'Directory setup failed',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 5: Test sample log processing (if Fluentd is available)
   */
  async testLogProcessing(fluentdAvailable) {
    console.log('\n📝 Testing Log Processing...');
    
    if (!fluentdAvailable) {
      this.logTest(
        'Log Processing',
        false,
        'Skipped - Fluentd not available',
        { reason: 'Fluentd installation test failed' }
      );
      return false;
    }

    try {
      // Create a sample log file
      const testLogPath = path.join(__dirname, 'test-sample.log');
      const sampleLogContent = `
127.0.0.1 - - [10/Dec/2024:10:00:00 +0000] "GET /api/test HTTP/1.1" 200 1234
127.0.0.1 - - [10/Dec/2024:10:00:01 +0000] "POST /api/data HTTP/1.1" 201 567
127.0.0.1 - - [10/Dec/2024:10:00:02 +0000] "GET /api/status HTTP/1.1" 200 89
      `.trim();

      await fs.writeFile(testLogPath, sampleLogContent);

      // Generate config for the test
      const config = await this.fluentdService.generateConfig({
        logType: 'apache',
        inputFile: testLogPath,
        outputFormat: 'json',
        analysisId: 'test-processing-001'
      });

      // Note: We can't actually run Fluentd in this test environment
      // but we can verify the config generation worked
      const configContent = await fs.readFile(config.configPath, 'utf8');
      
      if (configContent.includes(testLogPath) && configContent.includes('apache')) {
        this.logTest(
          'Log Processing Setup',
          true,
          'Processing configuration created successfully',
          {
            configPath: config.configPath,
            hasInputFile: configContent.includes(testLogPath),
            hasApacheFormat: configContent.includes('apache')
          }
        );
      } else {
        this.logTest(
          'Log Processing Setup',
          false,
          'Processing configuration incomplete',
          { configContent: configContent.substring(0, 200) + '...' }
        );
      }

      // Clean up
      await fs.remove(testLogPath).catch(() => {});
      await fs.remove(config.configPath).catch(() => {});

      return true;

    } catch (error) {
      this.logTest(
        'Log Processing',
        false,
        'Log processing test failed',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 6: Test service integration
   */
  async testServiceIntegration() {
    console.log('\n🔗 Testing Service Integration...');
    
    try {
      // Test if the service can be instantiated
      const service = new FluentdService();
      
      // Test basic properties
      const hasHost = typeof service.fluentdHost === 'string';
      const hasPort = typeof service.fluentdPort !== 'undefined';
      const hasLogger = service.logger && typeof service.logger.info === 'function';
      
      if (hasHost && hasPort && hasLogger) {
        this.logTest(
          'Service Integration',
          true,
          'FluentdService instantiated correctly',
          {
            host: service.fluentdHost,
            port: service.fluentdPort,
            hasLogger
          }
        );
        return true;
      } else {
        this.logTest(
          'Service Integration',
          false,
          'FluentdService missing required properties',
          { hasHost, hasPort, hasLogger }
        );
        return false;
      }
    } catch (error) {
      this.logTest(
        'Service Integration',
        false,
        'Service integration failed',
        { error: error.message }
      );
      return false;
    }
  }

  /**
   * Test 7: Test Docker availability (optional)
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
        
        // Test if Fluentd Docker image is available
        try {
          await execAsync('docker images fluent/fluentd --format "table {{.Repository}}:{{.Tag}}"');
          this.logTest(
            'Fluentd Docker Image',
            true,
            'Fluentd Docker image is available'
          );
        } catch (error) {
          this.logTest(
            'Fluentd Docker Image',
            false,
            'Fluentd Docker image not found',
            { suggestion: 'Run: docker pull fluent/fluentd:latest' }
          );
        }
        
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
        { 
          error: error.message,
          suggestion: 'Install Docker to use containerized Fluentd'
        }
      );
      return false;
    }
  }

  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('🚀 Starting Fluentd Service Comprehensive Test Suite');
    console.log('=' .repeat(60));

    const startTime = Date.now();

    // Run tests in sequence
    const fluentdInstalled = await this.testFluentdInstallation();
    await this.testFluentdHealth();
    await this.testDirectorySetup();
    await this.testConfigGeneration();
    await this.testServiceIntegration();
    await this.testLogProcessing(fluentdInstalled);
    await this.testDockerAvailability();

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
      console.log('🎉 All tests passed! Fluentd service is working correctly.');
    } else {
      console.log('\n🔧 Issues found:');
      
      const failedTests = this.testResults.tests.filter(t => !t.passed);
      failedTests.forEach(test => {
        console.log(`   • ${test.test}: ${test.message}`);
        if (test.details.suggestion) {
          console.log(`     💡 ${test.details.suggestion}`);
        }
      });

      console.log('\n🛠️  Setup Instructions:');
      console.log('   1. Install Fluentd: https://docs.fluentd.org/installation');
      console.log('   2. Or use Docker: docker pull fluent/fluentd:latest');
      console.log('   3. Start Fluentd: fluentd -c /path/to/config.conf');
      console.log('   4. Or use Docker Compose in backend/ directory');
    }

    // Save detailed results
    const reportPath = path.join(__dirname, 'fluentd-test-report.json');
    await fs.writeJson(reportPath, {
      summary: {
        passed: this.testResults.passed,
        failed: this.testResults.failed,
        duration,
        timestamp: new Date().toISOString()
      },
      tests: this.testResults.tests
    }, { spaces: 2 });

    console.log(`\n📄 Detailed report saved to: ${reportPath}`);

    return this.testResults.failed === 0;
  }
}

// Run the tests if this file is executed directly
if (require.main === module) {
  const tester = new FluentdServiceTester();
  
  tester.runAllTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Test suite failed:', error);
      process.exit(1);
    });
}

module.exports = FluentdServiceTester;