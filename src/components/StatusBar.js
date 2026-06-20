import React from 'react';
import { Box, Text } from 'ink';

export function StatusBar({ tab, totalTabs, activeTabIndex, mode }) {
  if (!tab) {
    return React.createElement(
      Box,
      { paddingX: 1, justifyContent: 'space-between' },
      React.createElement(
        Box,
        null,
        React.createElement(Text, { dimColor: true }, 'FileForge v1.0.0'),
        mode && React.createElement(
          Text,
          { color: 'yellow', bold: true },
          `  [${mode.toUpperCase()}]`
        )
      ),
      React.createElement(Text, { dimColor: true }, "Press ':' for commands | 'q' to quit")
    );
  }

  const { cursor, modified, ext, lines } = tab;
  const format = ext.replace('.', '').toUpperCase() || 'TEXT';
  const totalLines = lines.length;

  return React.createElement(
    Box,
    { paddingX: 1, justifyContent: 'space-between' },
    React.createElement(
      Box,
      null,
      React.createElement(Text, { dimColor: true }, 'Ln '),
      React.createElement(Text, { color: 'cyan' }, cursor.line + 1),
      React.createElement(Text, { dimColor: true }, '/'),
      React.createElement(Text, null, totalLines),
      React.createElement(Text, { dimColor: true }, '  Col '),
      React.createElement(Text, { color: 'cyan' }, cursor.col + 1),
      React.createElement(Text, { dimColor: true }, `  ${format}`),
      React.createElement(Text, { dimColor: true }, `  Tab ${activeTabIndex + 1}/${totalTabs}`),
      mode && React.createElement(
        Text,
        { color: 'yellow', bold: true },
        `  [${mode.toUpperCase()}]`
      )
    ),
    React.createElement(
      Box,
      null,
      modified && React.createElement(Text, { color: 'yellow' }, '[Modified] '),
      React.createElement(Text, { dimColor: true }, 'UTF-8  '),
      React.createElement(Text, { dimColor: true }, ':cmd  q:quit  ↑↓←→:nav  1-9:tabs')
    )
  );
}
