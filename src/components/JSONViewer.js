import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { copyToClipboard } from '../utils/clipboard.js';

export function JSONViewer({ content, viewportHeight, scrollOffset = 0 }) {
  const [collapsedPaths, setCollapsedPaths] = useState(new Set());
  const [selectedPath, setSelectedPath] = useState('$');
  const [copiedPath, setCopiedPath] = useState(null);

  let jsonData;
  try {
    jsonData = JSON.parse(content);
  } catch (err) {
    return React.createElement(
      Box,
      { paddingX: 1 },
      React.createElement(Text, { color: 'red' }, `Invalid JSON: ${err.message}`)
    );
  }

  const lines = flattenJSON(jsonData, collapsedPaths, '', '$');
  const visibleLines = lines.slice(scrollOffset, scrollOffset + viewportHeight);

  useInput((input, key) => {
    const currentIndex = lines.findIndex(l => l.path === selectedPath);

    if (key.upArrow || input === 'k') {
      if (currentIndex > 0) {
        setSelectedPath(lines[currentIndex - 1].path);
      }
      return;
    }
    if (key.downArrow || input === 'j') {
      if (currentIndex < lines.length - 1) {
        setSelectedPath(lines[currentIndex + 1].path);
      }
      return;
    }

    if (key.return || input === ' ') {
      const line = lines[currentIndex];
      if (line && line.expandable) {
        toggleCollapse(line.path);
      }
      return;
    }

    if (input === 'c' || input === 'y') {
      const line = lines[currentIndex];
      if (line) {
        const value = getValueAtPath(jsonData, line.path);
        const textToCopy = typeof value === 'object' && value !== null
          ? JSON.stringify(value, null, 2)
          : String(value);
        copyToClipboard(textToCopy);
        setCopiedPath(line.path);
        setTimeout(() => setCopiedPath(null), 2000);
      }
      return;
    }

    if (input === 'p') {
      const line = lines[currentIndex];
      if (line) {
        copyToClipboard(line.path);
        setCopiedPath(line.path);
        setTimeout(() => setCopiedPath(null), 2000);
      }
      return;
    }

    if (input === 'e') {
      setCollapsedPaths(new Set());
      return;
    }

    if (input === 'E') {
      const allPaths = new Set();
      lines.forEach(l => {
        if (l.expandable) {
          allPaths.add(l.path);
        }
      });
      setCollapsedPaths(allPaths);
      return;
    }
  });

  const toggleCollapse = (path) => {
    setCollapsedPaths(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  return React.createElement(
    Box,
    { flexDirection: 'column', paddingX: 1 },
    visibleLines.map((line, index) => {
      const actualIndex = scrollOffset + index;
      const isSelected = line.path === selectedPath;
      const isCopied = line.path === copiedPath;

      return React.createElement(
        Box,
        { key: actualIndex },
        React.createElement(
          Text,
          { dimColor: true },
          `${String(actualIndex + 1).padStart(4, ' ')} │ `
        ),
        isSelected && React.createElement(
          Text,
          { color: 'cyan', bold: true },
          '▸ '
        ),
        !isSelected && React.createElement(Text, null, '  '),
        React.createElement(Text, null, '  '.repeat(line.depth)),
        line.expandable && React.createElement(
          Text,
          { color: 'yellow' },
          collapsedPaths.has(line.path) ? '▶ ' : '▼ '
        ),
        !line.expandable && React.createElement(Text, null, '  '),
        line.key && React.createElement(
          Text,
          { color: 'cyan', bold: true },
          `"${line.key}": `
        ),
        renderValue(line.value, line.type),
        isCopied && React.createElement(
          Text,
          { color: 'green', bold: true },
          ' ✓ copied'
        )
      );
    }),
    React.createElement(
      Box,
      { marginTop: 1 },
      React.createElement(Text, { dimColor: true }, '↑↓:navigate  '),
      React.createElement(Text, { dimColor: true }, 'Enter:expand/collapse  '),
      React.createElement(Text, { dimColor: true }, 'c:copy value  '),
      React.createElement(Text, { dimColor: true }, 'p:copy path  '),
      React.createElement(Text, { dimColor: true }, 'e/E:expand/collapse all')
    )
  );
}

function renderValue(value, type) {
  switch (type) {
    case 'string':
      return React.createElement(Text, { color: 'green' }, `"${value}"`);
    case 'number':
      return React.createElement(Text, { color: 'yellow' }, String(value));
    case 'boolean':
      return React.createElement(Text, { color: 'magenta', bold: true }, String(value));
    case 'null':
      return React.createElement(Text, { color: 'red', dimColor: true }, 'null');
    case 'object':
      return React.createElement(Text, { color: 'white' }, '{...}');
    case 'array':
      return React.createElement(Text, { color: 'white' }, '[...]');
    default:
      return React.createElement(Text, null, String(value));
  }
}

function flattenJSON(data, collapsedPaths, prefix, currentPath, depth = 0) {
  const lines = [];

  if (data === null) {
    lines.push({
      key: prefix,
      value: null,
      type: 'null',
      depth,
      path: currentPath,
      expandable: false
    });
  } else if (Array.isArray(data)) {
    lines.push({
      key: prefix,
      value: null,
      type: 'array',
      depth,
      path: currentPath,
      expandable: true
    });

    if (!collapsedPaths.has(currentPath)) {
      data.forEach((item, index) => {
        const itemPath = `${currentPath}[${index}]`;
        const itemLines = flattenJSON(item, collapsedPaths, '', itemPath, depth + 1);
        lines.push(...itemLines);
      });
    }
  } else if (typeof data === 'object') {
    lines.push({
      key: prefix,
      value: null,
      type: 'object',
      depth,
      path: currentPath,
      expandable: true
    });

    if (!collapsedPaths.has(currentPath)) {
      Object.keys(data).forEach(key => {
        const value = data[key];
        const valuePath = `${currentPath}.${key}`;
        
        if (value !== null && typeof value === 'object') {
          const nestedLines = flattenJSON(value, collapsedPaths, key, valuePath, depth + 1);
          lines.push(...nestedLines);
        } else {
          lines.push({
            key,
            value,
            type: value === null ? 'null' : typeof value,
            depth: depth + 1,
            path: valuePath,
            expandable: false
          });
        }
      });
    }
  } else {
    lines.push({
      key: prefix,
      value: data,
      type: typeof data,
      depth,
      path: currentPath,
      expandable: false
    });
  }

  return lines;
}

function getValueAtPath(data, path) {
  if (path === '$') return data;

  const parts = path.replace(/^\$\.?/, '').split(/\.|\[|\]/).filter(Boolean);
  let current = data;

  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    
    if (part.match(/^\d+$/)) {
      current = current[parseInt(part)];
    } else {
      current = current[part];
    }
  }

  return current;
}
