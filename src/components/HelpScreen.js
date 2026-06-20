import React from 'react';
import { Box, Text, useInput } from 'ink';

export function HelpScreen({ onClose, viewportHeight }) {
  useInput(() => {
    onClose();
  });

  const commands = [
    { cmd: '/explore', desc: 'Open file explorer to browse and select files' },
    { cmd: '/open <path>', desc: 'Open a file by path' },
    { cmd: '/close', desc: 'Close current tab' },
    { cmd: '/clear', desc: 'Close all open tabs' },
    { cmd: '/next', desc: 'Switch to next tab' },
    { cmd: '/prev', desc: 'Switch to previous tab' },
    { cmd: '/goto <line>', desc: 'Jump to specific line number' },
    { cmd: '/top', desc: 'Go to top of file' },
    { cmd: '/bottom', desc: 'Go to bottom of file' },
    { cmd: '/info', desc: 'Show file information (size, lines, path)' },
    { cmd: '/refresh', desc: 'Reload current file from disk' },
    { cmd: '/bookmarks', desc: 'Toggle bookmarks panel' },
    { cmd: '/bookmark-add [name]', desc: 'Add bookmark at current line' },
    { cmd: '/bookmark-remove', desc: 'Remove bookmark at current line' },
    { cmd: '/bookmark-next', desc: 'Jump to next bookmark' },
    { cmd: '/bookmark-prev', desc: 'Jump to previous bookmark' },
    { cmd: '/recent', desc: 'Show recent files list' },
    { cmd: '/recent-clear', desc: 'Clear recent files list' },
    { cmd: '/help', desc: 'Show this help screen' },
    { cmd: '/quit', desc: 'Exit FileForge' },
  ];

  const shortcuts = [
    { key: '↑ ↓ ← →', desc: 'Move cursor' },
    { key: 'h j k l', desc: 'Move cursor (vim-style)' },
    { key: 'PgUp / PgDn', desc: 'Scroll one page' },
    { key: 'Ctrl+U / Ctrl+D', desc: 'Scroll half page' },
    { key: 'Ctrl+A / Ctrl+E', desc: 'Go to start / end of file' },
    { key: '1-9', desc: 'Switch to tab 1-9' },
    { key: 'Ctrl+N / Ctrl+P', desc: 'Next / previous tab' },
    { key: 'Ctrl+W', desc: 'Close current tab' },
    { key: ':', desc: 'Open command palette' },
    { key: 'Ctrl+F / /', desc: 'Open search' },
    { key: 'Enter / Shift+Enter', desc: 'Next / previous match (in search)' },
    { key: 'm', desc: 'Toggle bookmark at current line' },
    { key: 'B', desc: 'Toggle bookmarks panel' },
    { key: 'Ctrl+J', desc: 'Jump to next bookmark' },
    { key: 'Ctrl+K', desc: 'Jump to previous bookmark' },
    { key: 'q / Ctrl+C', desc: 'Quit' },
  ];

  return React.createElement(
    Box,
    { flexDirection: 'column', flexGrow: 1, paddingX: 2, paddingY: 1 },
    React.createElement(
      Text,
      { bold: true, color: 'cyan' },
      '═══ FileForge Help ═══'
    ),
    React.createElement(Box, { marginTop: 1 }),
    React.createElement(
      Text,
      { bold: true, color: 'yellow' },
      'Slash Commands (press : to open)'
    ),
    ...commands.map(({ cmd, desc }) =>
      React.createElement(
        Box,
        { key: cmd },
        React.createElement(Text, { color: 'green', bold: true }, `  ${cmd.padEnd(15)}`),
        React.createElement(Text, { dimColor: true }, `  ${desc}`)
      )
    ),
    React.createElement(Box, { marginTop: 1 }),
    React.createElement(
      Text,
      { bold: true, color: 'yellow' },
      'Keyboard Shortcuts'
    ),
    ...shortcuts.map(({ key, desc }) =>
      React.createElement(
        Box,
        { key: key },
        React.createElement(Text, { color: 'green', bold: true }, `  ${key.padEnd(20)}`),
        React.createElement(Text, { dimColor: true }, `  ${desc}`)
      )
    ),
    React.createElement(Box, { marginTop: 1 }),
    React.createElement(
      Text,
      { dimColor: true },
      'Press any key to close'
    )
  );
}
