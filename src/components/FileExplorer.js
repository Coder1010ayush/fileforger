import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import fs from 'fs';
import path from 'path';

export function FileExplorer({ onOpen, onCancel, viewportHeight }) {
  const [currentPath, setCurrentPath] = useState(process.cwd());
  const [cursorIndex, setCursorIndex] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      
      const itemsList = [
        { name: '..', isDirectory: true, path: path.dirname(currentPath) }
      ];
      
      const sorted = entries
        .filter(e => !e.name.startsWith('.'))
        .sort((a, b) => {
          if (a.isDirectory() && !b.isDirectory()) return -1;
          if (!a.isDirectory() && b.isDirectory()) return 1;
          return a.name.localeCompare(b.name);
        });
      
      for (const entry of sorted) {
        itemsList.push({
          name: entry.name,
          isDirectory: entry.isDirectory(),
          path: path.join(currentPath, entry.name)
        });
      }
      
      setItems(itemsList);
      setCursorIndex(0);
      setError(null);
    } catch (err) {
      setError(`Cannot read directory: ${err.message}`);
      setItems([]);
    }
  }, [currentPath]);

  useInput((input, key) => {
    if (key.escape) {
      onCancel();
      return;
    }

    if (key.upArrow || input === 'k') {
      setCursorIndex(Math.max(0, cursorIndex - 1));
      return;
    }
    if (key.downArrow || input === 'j') {
      setCursorIndex(Math.min(items.length - 1, cursorIndex + 1));
      return;
    }

    if (key.rightArrow || input === 'l') {
      const item = items[cursorIndex];
      if (item && item.isDirectory) {
        setCurrentPath(item.path);
      }
      return;
    }

    if (key.leftArrow || input === 'h') {
      if (cursorIndex === 0) {
        setCurrentPath(path.dirname(currentPath));
      }
      return;
    }

    if (input === ' ') {
      const item = items[cursorIndex];
      if (item && !item.isDirectory) {
        setSelectedFiles(prev => {
          const next = new Set(prev);
          if (next.has(item.path)) {
            next.delete(item.path);
          } else {
            next.add(item.path);
          }
          return next;
        });
      }
      return;
    }

    if (key.return) {
      const item = items[cursorIndex];
      if (!item) return;

      if (item.isDirectory) {
        setCurrentPath(item.path);
      } else if (selectedFiles.size > 0) {
        onOpen(Array.from(selectedFiles));
      } else {
        onOpen([item.path]);
      }
      return;
    }
  });

  const maxVisible = Math.max(10, viewportHeight - 6);
  const scrollOffset = Math.max(0, cursorIndex - Math.floor(maxVisible / 2));
  const visibleItems = items.slice(scrollOffset, scrollOffset + maxVisible);

  return React.createElement(
    Box,
    { flexDirection: 'column', height: viewportHeight },
    React.createElement(
      Box,
      { paddingX: 1, backgroundColor: 'blue' },
      React.createElement(Text, { color: 'white', bold: true }, '📁 File Explorer'),
      React.createElement(Text, { color: 'white' }, `  ${currentPath}`)
    ),
    error && React.createElement(
      Box,
      { paddingX: 1 },
      React.createElement(Text, { color: 'red' }, error)
    ),
    React.createElement(
      Box,
      { flexDirection: 'column', flexGrow: 1, paddingX: 1 },
      visibleItems.map((item, index) => {
        const actualIndex = scrollOffset + index;
        const isCursor = actualIndex === cursorIndex;
        const isSelected = selectedFiles.has(item.path);
        const isParent = item.name === '..';
        
        let icon = '📄';
        if (item.isDirectory) {
          icon = isParent ? '⬆️' : '📁';
        }
        
        return React.createElement(
          Box,
          { key: actualIndex },
          React.createElement(
            Text,
            {
              backgroundColor: isCursor ? 'cyan' : undefined,
              color: isCursor ? 'black' : (item.isDirectory ? 'blue' : undefined),
              bold: isCursor || item.isDirectory
            },
            `${isCursor ? '▌ ' : '  '}${icon} ${item.name}`
          ),
          isSelected && React.createElement(
            Text,
            { color: 'green', bold: true },
            ' ✓'
          )
        );
      })
    ),
    React.createElement(
      Box,
      { paddingX: 1, borderStyle: 'single', borderColor: 'gray' },
      React.createElement(Text, { dimColor: true }, '↑↓:navigate  '),
      React.createElement(Text, { dimColor: true }, '→:enter folder  '),
      React.createElement(Text, { dimColor: true }, '←:go up  '),
      React.createElement(Text, { dimColor: true }, 'Space:select  '),
      React.createElement(Text, { dimColor: true }, 'Enter:open  '),
      React.createElement(Text, { dimColor: true }, 'Esc:cancel  '),
      selectedFiles.size > 0 && React.createElement(
        Text,
        { color: 'green', bold: true },
        `${selectedFiles.size} selected`
      )
    )
  );
}
