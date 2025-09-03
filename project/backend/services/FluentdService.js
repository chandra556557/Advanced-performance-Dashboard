const { exec, spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const winston = require('winston');

class FluentdService {
  constructor() {
    this.fluentdHost = process.env.FLUENTD_HOST || 'localhost';
    this.fluentdPort = process.env.FLUENTD_PORT || 24224;
    this.fluentdHttpPort = process.env.FLUENTD_HTTP_PORT || 9880;
    this.configDir = path.join(__dirname, '../fluentd/configs');
    this.outputDir = path.join(__dirname, '../fluentd/output');
    
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()]
    });

    this.ensureDirectories();
  }

  async ensureDirectories() {
    await fs.ensureDir(this.configDir);
    await fs.ensureDir(this.outputDir);
  }

  /**
   * Generate Fluentd configuration based on log type and parameters
   */
  async generateConfig(options) {
    const {
      logType,
      customPattern,
      timezone,
      inputFile,
      outputFormat,
      analysisId
    } = options;

    let config = '';

    // Input configuration
    config += this.generateInputConfig(logType, inputFile, customPattern);
    
    // Filter configuration
    config += this.generateFilterConfig(logType, timezone);
    
    // Output configuration
    config += this.generateOutputConfig(outputFormat, analysisId);

    // Write config file
    const configPath = path.join(this.configDir, `${analysisId}.conf`);
    await fs.writeFile(configPath, config);

    this.logger.info(`Generated Fluentd config for ${logType}`, { analysisId, configPath });
    
    return {
      configPath,
      config,
      analysisId
    };
  }

  /**
   * Generate input configuration based on log type
   */
  generateInputConfig(logType, inputFile, customPattern) {
    const configs = {
      apache: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag apache.access
  format apache2
  read_from_head true
</source>`,

      nginx: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag nginx.access
  format nginx
  read_from_head true
</source>`,

      iis: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag iis.access
  format tsv
  keys date,time,s-ip,cs-method,cs-uri-stem,cs-uri-query,s-port,cs-username,c-ip,cs-user-agent,sc-status,sc-substatus,sc-win32-status,time-taken
  read_from_head true
</source>`,

      python: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag python.log
  format multiline
  format_firstline /^\\d{4}-\\d{2}-\\d{2}/
  format1 /^(?<timestamp>\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2},\\d{3}) (?<level>\\w+) (?<logger>\\S+) (?<message>.*)/
  read_from_head true
</source>`,

      java: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag java.log
  format multiline
  format_firstline /^\\d{4}-\\d{2}-\\d{2}/
  format1 /^(?<timestamp>\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2}) \\[(?<thread>\\S+)\\] (?<level>\\w+) (?<logger>\\S+) - (?<message>.*)/
  read_from_head true
</source>`,

      json: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag json.log
  format json
  read_from_head true
</source>`,

      custom: `
<source>
  @type tail
  path ${inputFile}
  pos_file /tmp/fluentd-${path.basename(inputFile)}.pos
  tag custom.log
  format regexp
  expression ${customPattern || '/^(?<message>.*)$/'}
  read_from_head true
</source>`
    };

    return configs[logType] || configs.custom;
  }

  /**
   * Generate filter configuration for data processing
   */
  generateFilterConfig(logType, timezone = 'UTC') {
    return `
<filter **>
  @type record_transformer
  <record>
    hostname "#{Socket.gethostname}"
    tag \${tag}
    timestamp \${time}
    timezone ${timezone}
  </record>
</filter>

<filter **>
  @type parser
  key_name message
  reserve_data true
  inject_key_prefix parsed_
  <parse>
    @type regexp
    expression /^(?<level>\\w+)?.*?(?<ip>\\d+\\.\\d+\\.\\d+\\.\\d+)?.*$/
  </parse>
</filter>`;
  }

  /**
   * Generate output configuration
   */
  generateOutputConfig(outputFormat, analysisId) {
    const outputPath = path.join(this.outputDir, `${analysisId}.json`);
    
    return `
<match **>
  @type file
  path ${outputPath}
  append true
  format json
  <buffer>
    flush_mode immediate
    flush_thread_count 1
  </buffer>
</match>`;
  }

  /**
   * Process logs through Fluentd
   */
  async processLogs(fluentdConfig, analysisId) {
    const startTime = Date.now();
    
    try {
      // Start Fluentd with the generated config
      const result = await this.runFluentd(fluentdConfig.configPath, analysisId);
      
      const processingTime = Date.now() - startTime;
      const outputPath = path.join(this.outputDir, `${analysisId}.json`);
      
      // Verify output file exists
      const outputExists = await fs.pathExists(outputPath);
      if (!outputExists) {
        throw new Error('Fluentd processing completed but no output file generated');
      }

      this.logger.info(`Fluentd processing completed`, {
        analysisId,
        processingTime,
        outputPath
      });

      return {
        success: true,
        outputPath,
        processingTime,
        fluentdVersion: result.version,
        linesProcessed: result.linesProcessed
      };

    } catch (error) {
      this.logger.error(`Fluentd processing failed`, {
        analysisId,
        error: error.message
      });

      return {
        success: false,
        error: error.message,
        processingTime: Date.now() - startTime
      };
    }
  }

  /**
   * Run Fluentd with specified configuration
   */
  async runFluentd(configPath, analysisId) {
    return new Promise((resolve, reject) => {
      const fluentdCmd = 'fluentd';
      const args = ['-c', configPath, '--log-level', 'info'];
      
      this.logger.info(`Starting Fluentd process`, { configPath, analysisId });
      
      const fluentdProcess = spawn(fluentdCmd, args, {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';
      let linesProcessed = 0;

      fluentdProcess.stdout.on('data', (data) => {
        stdout += data.toString();
        // Count processed lines (basic estimation)
        const lines = data.toString().split('\n').length - 1;
        linesProcessed += lines;
      });

      fluentdProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      // Set timeout for processing
      const timeout = setTimeout(() => {
        fluentdProcess.kill('SIGTERM');
        reject(new Error('Fluentd processing timeout'));
      }, 300000); // 5 minutes timeout

      fluentdProcess.on('close', (code) => {
        clearTimeout(timeout);
        
        if (code === 0) {
          resolve({
            version: this.extractFluentdVersion(stdout),
            linesProcessed,
            stdout,
            stderr
          });
        } else {
          reject(new Error(`Fluentd process exited with code ${code}: ${stderr}`));
        }
      });

      fluentdProcess.on('error', (error) => {
        clearTimeout(timeout);
        reject(new Error(`Failed to start Fluentd: ${error.message}`));
      });
    });
  }

  /**
   * Extract Fluentd version from output
   */
  extractFluentdVersion(stdout) {
    const versionMatch = stdout.match(/fluentd (\d+\.\d+\.\d+)/);
    return versionMatch ? versionMatch[1] : 'unknown';
  }

  /**
   * Check Fluentd health status
   */
  async checkHealth() {
    try {
      // Try to get Fluentd version
      const versionResult = await this.getFluentdVersion();
      
      // Try to connect to Fluentd HTTP endpoint if available
      let httpHealthy = false;
      try {
        const response = await axios.get(`http://${this.fluentdHost}:${this.fluentdHttpPort}/api/plugins.json`, {
          timeout: 5000
        });
        httpHealthy = response.status === 200;
      } catch (error) {
        // HTTP endpoint might not be enabled, that's okay
      }

      return {
        healthy: true,
        version: versionResult.version,
        uptime: versionResult.uptime,
        httpEndpoint: httpHealthy
      };

    } catch (error) {
      return {
        healthy: false,
        error: error.message
      };
    }
  }

  /**
   * Get Fluentd version and basic info
   */
  async getFluentdVersion() {
    return new Promise((resolve, reject) => {
      exec('fluentd --version', (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Fluentd not available: ${error.message}`));
          return;
        }

        const versionMatch = stdout.match(/fluentd (\d+\.\d+\.\d+)/);
        const version = versionMatch ? versionMatch[1] : 'unknown';

        resolve({
          version,
          uptime: 'unknown', // Would need to track this separately
          stdout,
          stderr
        });
      });
    });
  }

  /**
   * Clean up temporary files
   */
  async cleanup(analysisId) {
    try {
      const configPath = path.join(this.configDir, `${analysisId}.conf`);
      const outputPath = path.join(this.outputDir, `${analysisId}.json`);
      
      await fs.remove(configPath);
      await fs.remove(outputPath);
      
      this.logger.info(`Cleaned up files for analysis ${analysisId}`);
    } catch (error) {
      this.logger.error(`Failed to cleanup files for analysis ${analysisId}`, {
        error: error.message
      });
    }
  }
}

module.exports = FluentdService;