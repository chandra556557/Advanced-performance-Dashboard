# Performance Analysis Dashboard

A comprehensive web application for analyzing JMeter test results and log files with advanced visualization and PDF export capabilities.

## Features

### 📊 Performance Analysis
- **JMeter Results Analysis**: Parse and visualize .jtl and .csv files
- **Real-time Metrics**: Response times, throughput, error rates, and bandwidth usage
- **Interactive Charts**: Line charts, bar charts, and pie charts for data visualization
- **Statistical Analysis**: Percentiles, averages, and distribution analysis

### 📋 Log Analysis
- **Multi-format Support**: Parse various log formats (Spring Boot, Tomcat, JMeter, etc.)
- **Error Pattern Detection**: Automatic identification of common error patterns
- **Source Distribution**: Analyze log entries by source/component
- **Time-based Analysis**: Hourly distribution of log entries

### 📄 PDF Export
- **Dashboard Export**: Export complete dashboard views to PDF
- **Log Analysis Reports**: Generate detailed log analysis reports
- **High-quality Output**: Professional PDF formatting with charts and data
- **Customizable Options**: Configurable filename, title, and format

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

## Usage

### Uploading Files
1. **JMeter Results**: Upload .jtl or .csv files from JMeter test runs
2. **Log Files**: Upload .log files for analysis
3. **Drag & Drop**: Simply drag and drop files onto the upload area

### PDF Export
1. **Dashboard Export**: Click the "Export PDF" button in the dashboard header
2. **Automatic Naming**: Files are automatically named with timestamps
3. **Complete Reports**: Includes all charts, metrics, and analysis data

### Navigation
- Use the "Back to Upload" button to return to the file upload screen
- Expand/collapse sections using the chevron icons
- Filter log entries by level and search terms

## File Format Support

### JMeter Results
- **JTL (XML)**: Standard JMeter XML output format
- **CSV**: JMeter CSV output format
- **Required Fields**: timestamp, elapsed, label, responseCode, success

### Log Files
- **Spring Boot**: Standard Spring Boot log format
- **Tomcat**: Apache Tomcat server logs
- **JMeter**: JMeter test logs
- **Generic**: Any text-based log file

## Technical Details

### Dependencies
- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Recharts**: Interactive chart library
- **Tailwind CSS**: Utility-first CSS framework
- **html2canvas**: HTML to canvas conversion
- **jsPDF**: PDF generation library

### Architecture
- **Component-based**: Modular React components
- **Type-safe**: Full TypeScript implementation
- **Responsive**: Mobile-friendly design
- **Accessible**: WCAG compliant interface

## Error Analysis

The application includes comprehensive error analysis capabilities:

### Performance Errors
- **Response Time Analysis**: Identify slow endpoints
- **Error Rate Calculation**: Track success/failure rates
- **Throughput Monitoring**: Analyze request processing capacity
- **Bandwidth Usage**: Monitor data transfer patterns

### Log Errors
- **Pattern Recognition**: Automatic error pattern detection
- **Source Identification**: Track errors by component
- **Time Correlation**: Identify error patterns over time
- **Stack Trace Analysis**: Parse and display error details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
