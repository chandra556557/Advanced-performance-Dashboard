const Joi = require('joi');

/**
 * Validation schema for log upload
 */
const logUploadSchema = Joi.object({
  logType: Joi.string()
    .valid('auto', 'apache', 'nginx', 'iis', 'python', 'java', 'json', 'custom')
    .default('auto'),
  
  customPattern: Joi.string()
    .when('logType', {
      is: 'custom',
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  
  timezone: Joi.string()
    .default('UTC'),
  
  outputFormat: Joi.string()
    .valid('json', 'csv', 'tsv')
    .default('json'),
  
  maxLines: Joi.number()
    .integer()
    .min(1)
    .max(1000000)
    .default(100000),
  
  includeRawData: Joi.boolean()
    .default(false),
  
  enableRealTime: Joi.boolean()
    .default(false)
});

/**
 * Validation schema for sample log generation
 */
const sampleLogSchema = Joi.object({
  logType: Joi.string()
    .valid('apache', 'nginx', 'iis', 'python', 'java', 'json')
    .required(),
  
  lines: Joi.number()
    .integer()
    .min(10)
    .max(10000)
    .default(100)
});

/**
 * Validation schema for log format configuration
 */
const logFormatSchema = Joi.object({
  name: Joi.string().required(),
  pattern: Joi.string().required(),
  fields: Joi.array().items(Joi.string()).required(),
  description: Joi.string().optional(),
  example: Joi.string().optional()
});

/**
 * Validate log upload request
 */
const validateLogUpload = (data) => {
  return logUploadSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });
};

/**
 * Validate sample log generation request
 */
const validateSampleLog = (data) => {
  return sampleLogSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });
};

/**
 * Validate log format configuration
 */
const validateLogFormat = (data) => {
  return logFormatSchema.validate(data, { 
    abortEarly: false,
    stripUnknown: true 
  });
};

/**
 * Validate file upload constraints
 */
const validateFileUpload = (file) => {
  const errors = [];
  
  // Check file size (100MB limit)
  if (file.size > 100 * 1024 * 1024) {
    errors.push('File size exceeds 100MB limit');
  }
  
  // Check file extension
  const allowedExtensions = ['.log', '.txt', '.csv', '.json'];
  const fileExtension = file.originalname.toLowerCase().split('.').pop();
  if (!allowedExtensions.includes(`.${fileExtension}`)) {
    errors.push(`File type .${fileExtension} not supported. Allowed: ${allowedExtensions.join(', ')}`);
  }
  
  // Check if file is empty
  if (file.size === 0) {
    errors.push('File is empty');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate analysis ID format
 */
const validateAnalysisId = (analysisId) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(analysisId);
};

/**
 * Sanitize user input to prevent injection attacks
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/[;&|`$]/g, '') // Remove shell injection characters
    .trim();
};

/**
 * Validate custom regex pattern
 */
const validateRegexPattern = (pattern) => {
  try {
    new RegExp(pattern);
    return { isValid: true };
  } catch (error) {
    return { 
      isValid: false, 
      error: `Invalid regex pattern: ${error.message}` 
    };
  }
};

/**
 * Validate timezone
 */
const validateTimezone = (timezone) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return { isValid: true };
  } catch (error) {
    return { 
      isValid: false, 
      error: `Invalid timezone: ${timezone}` 
    };
  }
};

module.exports = {
  validateLogUpload,
  validateSampleLog,
  validateLogFormat,
  validateFileUpload,
  validateAnalysisId,
  sanitizeInput,
  validateRegexPattern,
  validateTimezone
};