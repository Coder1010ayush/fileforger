import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';

const COMMANDS = [
  { cmd: '/explore', desc: 'Open file explorer' },
  { cmd: '/open', desc: 'Open file by path', hasArgs: true },
  { cmd: '/close', desc: 'Close current tab' },
  { cmd: '/clear', desc: 'Close all tabs' },
  { cmd: '/next', desc: 'Next tab' },
  { cmd: '/prev', desc: 'Previous tab' },
  { cmd: '/goto', desc: 'Jump to line', hasArgs: true },
  { cmd: '/top', desc: 'Go to top' },
  { cmd: '/bottom', desc: 'Go to bottom' },
  { cmd: '/info', desc: 'File information' },
  { cmd: '/refresh', desc: 'Reload file' },
  { cmd: '/bookmarks', desc: 'Show bookmarks panel' },
  { cmd: '/bookmark-add', desc: 'Add bookmark at current line', hasArgs: true },
  { cmd: '/bookmark-remove', desc: 'Remove bookmark at current line' },
  { cmd: '/bookmark-next', desc: 'Jump to next bookmark' },
  { cmd: '/bookmark-prev', desc: 'Jump to previous bookmark' },
  { cmd: '/recent', desc: 'Show recent files' },
  { cmd: '/recent-clear', desc: 'Clear recent files list' },
  { cmd: '/help', desc: 'Show help' },
  { cmd: '/quit', desc: 'Exit FileForge' },
];

export function CommandPalette({ onCommand, onCancel }) {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (value.startsWith('/')) {
      const query = value.toLowerCase();
      const matches = COMMANDS.filter(cmd => 
        cmd.cmd.startsWith(query)
      );
      setSuggestions(matches);
      setSelectedIndex(0);
    } else {
      setSuggestions([]);
    }
  }, [value]);

  useInput((input, key) => {
    if (suggestions.length === 0) return;

    if (key.upArrow && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    } else if (key.downArrow && selectedIndex < suggestions.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    } else if (key.tab || (key.return && suggestions.length > 0)) {
      const selected = suggestions[selectedIndex];
      if (selected) {
        setValue(selected.cmd + ' ');
      }
    }
  });

  const handleSubmit = (input) => {
    const trimmed = input.trim();
    if (trimmed) {
      onCommand(trimmed);
    } else {
      onCancel();
    }
  };

  return React.createElement(
    Box,
    { flexDirection: 'column' },
    suggestions.length > 0 && React.createElement(
      Box,
      { 
        flexDirection: 'column', 
        borderStyle: 'single',
        borderColor: 'yellow',
        paddingX: 1,
        marginBottom: 0
      },
      suggestions.slice(0, 5).map((cmd, index) => {
        const isSelected = index === selectedIndex;
        return React.createElement(
          Box,
          { key: cmd.cmd },
          React.createElement(
            Text,
            {
              backgroundColor: isSelected ? 'yellow' : undefined,
              color: isSelected ? 'black' : 'green',
              bold: isSelected || true
            },
            `${cmd.cmd.padEnd(15)}`
          ),
          React.createElement(
            Text,
            { 
              dimColor: !isSelected,
              color: isSelected ? 'black' : undefined
            },
            ` ${cmd.desc}`
          )
        );
      }),
      suggestions.length > 5 && React.createElement(
        Text,
        { dimColor: true },
        `  ... and ${suggestions.length - 5} more`
      ),
      React.createElement(
        Text,
        { dimColor: true },
        '  ↑↓:navigate  Tab/Enter:complete'
      )
    ),
    React.createElement(
      Box,
      { paddingX: 1, borderStyle: 'single', borderColor: 'yellow' },
      React.createElement(Text, { color: 'yellow', bold: true }, ':'),
      React.createElement(TextInput, {
        value,
        onChange: setValue,
        onSubmit: handleSubmit,
        placeholder: 'Type a command... (try /explore)',
      })
    )
  );
}
