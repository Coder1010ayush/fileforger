import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { getRecentFiles } from '../utils/recentFiles.js';

export function RecentFilesPanel({ onOpen, onClose, viewportHeight }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const recentFiles = getRecentFiles();

  useInput((input, key) => {
    if (key.escape) {
      onClose();
      return;
    }

    if (key.upArrow || input === 'k') {
      setSelectedIndex(Math.max(0, selectedIndex - 1));
      return;
    }
    if (key.downArrow || input === 'j') {
      setSelectedIndex(Math.min(recentFiles.length - 1, selectedIndex + 1));
      return;
    }

    if (key.return) {
      if (recentFiles.length > 0 && recentFiles[selectedIndex]) {
        onOpen(recentFiles[selectedIndex].path);
      }
      return;
    }

    if (input === 'g') {
      setSelectedIndex(0);
      return;
    }
    if (input === 'G') {
      setSelectedIndex(recentFiles.length - 1);
      return;
    }
  });

  if (recentFiles.length === 0) {
    return React.createElement(
      Box,
      { flexDirection: 'column', padding: 1 },
      React.createElement(Text, { color: 'yellow' }, '📂 No recent files'),
      React.createElement(Text, { dimColor: true }, 'Open some files to see them here'),
      React.createElement(Text, { dimColor: true }, 'Press Esc to close')
    );
  }

  const maxVisible = Math.min(20, viewportHeight - 6);
  const scrollOffset = Math.max(0, selectedIndex - Math.floor(maxVisible / 2));
  const visibleFiles = recentFiles.slice(scrollOffset, scrollOffset + maxVisible);

  return React.createElement(
    Box,
    { flexDirection: 'column', padding: 1 },
    React.createElement(
      Box,
      { marginBottom: 1 },
      React.createElement(Text, { color: 'cyan', bold: true }, `📂 Recent Files (${recentFiles.length})`)
    ),
    ...visibleFiles.map((file, index) => {
      const actualIndex = scrollOffset + index;
      const isSelected = actualIndex === selectedIndex;
      const date = new Date(file.timestamp);
      const timeStr = date.toLocaleString();
      
      return React.createElement(
        Box,
        { key: file.path, marginBottom: 0 },
        React.createElement(
          Text,
          { 
            backgroundColor: isSelected ? 'cyan' : undefined,
            color: isSelected ? 'black' : 'white',
            bold: isSelected
          },
          `${isSelected ? '▶ ' : '  '}${file.name}`
        ),
        React.createElement(
          Text,
          { dimColor: !isSelected },
          ` - ${timeStr}`
        )
      );
    }),
    React.createElement(
      Box,
      { marginTop: 1 },
      React.createElement(Text, { dimColor: true }, '↑↓:navigate  '),
      React.createElement(Text, { dimColor: true }, 'Enter:open  '),
      React.createElement(Text, { dimColor: true }, 'g/G:first/last  '),
      React.createElement(Text, { dimColor: true }, 'Esc:close')
    ),
    recentFiles.length > maxVisible && React.createElement(
      Box,
      null,
      React.createElement(
        Text,
        { dimColor: true },
        `Showing ${scrollOffset + 1}-${Math.min(scrollOffset + maxVisible, recentFiles.length)} of ${recentFiles.length}`
      )
    )
  );
}
