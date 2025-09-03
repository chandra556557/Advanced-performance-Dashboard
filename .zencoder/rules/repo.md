---
description: Repository Information Overview
alwaysApply: true
---

# JMeter Dashboard Information

## Summary
Advanced JMeter Performance Analysis Tool built with Electron, React, and TypeScript. The application allows users to upload JMeter test results (.jtl/.csv) to analyze performance metrics, visualize response times, throughput patterns, and get comprehensive insights for optimization.

## Structure
- **project/**: Main application directory containing all source code
  - **src/**: React application source code with TypeScript
  - **electron/**: Electron main process code
  - **dist/**: Build output directory
  - **database-options/**: Alternative database implementation options

## Language & Runtime
**Language**: TypeScript/JavaScript
**Version**: TypeScript 5.5.3
**Build System**: Vite 5.4.2
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- React 18.3.1
- React DOM 18.3.1
- React Router DOM 6.20.1
- Recharts 2.12.2
- Electron 28.3.3
- Framer Motion 10.16.16
- xml2js 0.6.2
- Zustand 4.4.7

**Development Dependencies**:
- TypeScript 5.5.3
- Vite 5.4.2
- Electron Builder 24.13.3
- Tailwind CSS 3.4.1
- ESLint 9.9.1

## Build & Installation
```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Electron development mode
npm run electron-dev

# Build for production
npm run build

# Build Electron app
npm run build-electron

# Build for specific platforms
npm run dist-win    # Windows
npm run dist-mac    # macOS
npm run dist-linux  # Linux
```

## Docker
No Docker configuration found in the repository.

## Main Files & Resources
**Entry Points**:
- **electron/main.js**: Electron main process entry point
- **src/main.tsx**: React application entry point
- **src/App.tsx**: Main React component

**Key Components**:
- **src/components/MainDashboard.tsx**: Main dashboard UI
- **src/components/TestComparison.tsx**: Test comparison functionality
- **src/components/PerformanceInsights.tsx**: Performance insights view
- **src/utils/jtlParser.ts**: JMeter results parsing logic

## Testing
No specific testing framework or test files were identified in the repository.

## Electron Configuration
**Main Process**: electron/main.js
**Preload Script**: electron/preload.js
**Build Configuration**:
- Windows: NSIS installer and portable executable
- macOS: DMG package for x64 and arm64
- Linux: AppImage and DEB package

## Features
- Comprehensive performance analysis of JMeter test results
- Response time analysis with percentiles and trends
- Throughput and load monitoring
- Error analysis and failure pattern detection
- Test comparison tools
- Real-time monitoring