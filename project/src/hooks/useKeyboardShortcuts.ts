import { useEffect, useCallback } from 'react';

interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  action: () => void;
  description: string;
  category?: string;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
  preventDefault?: boolean;
}

export const useKeyboardShortcuts = ({ 
  shortcuts, 
  enabled = true, 
  preventDefault = true 
}: UseKeyboardShortcutsOptions) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in input fields
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    const matchingShortcut = shortcuts.find(shortcut => {
      const keyMatch = shortcut.key.toLowerCase() === event.key.toLowerCase();
      const ctrlMatch = (shortcut.ctrlKey ?? false) === event.ctrlKey;
      const altMatch = (shortcut.altKey ?? false) === event.altKey;
      const shiftMatch = (shortcut.shiftKey ?? false) === event.shiftKey;
      const metaMatch = (shortcut.metaKey ?? false) === event.metaKey;

      return keyMatch && ctrlMatch && altMatch && shiftMatch && metaMatch;
    });

    if (matchingShortcut) {
      if (preventDefault) {
        event.preventDefault();
      }
      matchingShortcut.action();
    }
  }, [shortcuts, enabled, preventDefault]);

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enabled]);

  return shortcuts;
};

// Predefined shortcut combinations
export const createShortcut = (
  key: string,
  action: () => void,
  description: string,
  modifiers: {
    ctrl?: boolean;
    alt?: boolean;
    shift?: boolean;
    meta?: boolean;
  } = {},
  category?: string
): KeyboardShortcut => ({
  key,
  ctrlKey: modifiers.ctrl,
  altKey: modifiers.alt,
  shiftKey: modifiers.shift,
  metaKey: modifiers.meta,
  action,
  description,
  category
});

// Format shortcut for display
export const formatShortcut = (shortcut: KeyboardShortcut): string => {
  const parts: string[] = [];
  
  if (shortcut.ctrlKey) parts.push('Ctrl');
  if (shortcut.altKey) parts.push('Alt');
  if (shortcut.shiftKey) parts.push('Shift');
  if (shortcut.metaKey) parts.push('Cmd');
  
  parts.push(shortcut.key.toUpperCase());
  
  return parts.join(' + ');
};

// Common shortcuts for the app
export const createCommonShortcuts = (actions: {
  toggleTheme?: () => void;
  openFileUpload?: () => void;
  exportPDF?: () => void;
  exportCSV?: () => void;
  showHelp?: () => void;
  toggleSidebar?: () => void;
  focusSearch?: () => void;
  refresh?: () => void;
}) => {
  const shortcuts: KeyboardShortcut[] = [];

  if (actions.toggleTheme) {
    shortcuts.push(createShortcut('t', actions.toggleTheme, 'Toggle theme', { ctrl: true }, 'General'));
  }

  if (actions.openFileUpload) {
    shortcuts.push(createShortcut('o', actions.openFileUpload, 'Open file upload', { ctrl: true }, 'File'));
  }

  if (actions.exportPDF) {
    shortcuts.push(createShortcut('p', actions.exportPDF, 'Export PDF', { ctrl: true, shift: true }, 'Export'));
  }

  if (actions.exportCSV) {
    shortcuts.push(createShortcut('e', actions.exportCSV, 'Export CSV', { ctrl: true, shift: true }, 'Export'));
  }

  if (actions.showHelp) {
    shortcuts.push(createShortcut('?', actions.showHelp, 'Show help', { shift: true }, 'General'));
  }

  if (actions.toggleSidebar) {
    shortcuts.push(createShortcut('b', actions.toggleSidebar, 'Toggle sidebar', { ctrl: true }, 'Navigation'));
  }

  if (actions.focusSearch) {
    shortcuts.push(createShortcut('k', actions.focusSearch, 'Focus search', { ctrl: true }, 'Navigation'));
  }

  if (actions.refresh) {
    shortcuts.push(createShortcut('r', actions.refresh, 'Refresh data', { ctrl: true }, 'General'));
  }

  return shortcuts;
};