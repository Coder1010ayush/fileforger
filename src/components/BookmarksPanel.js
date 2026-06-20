import React from 'react';
import { Box, Text } from 'ink';

export function BookmarksPanel({ bookmarks, currentLine, onClose }) {
  if (!bookmarks || bookmarks.length === 0) {
    return React.createElement(
      Box,
      { flexDirection: 'column', padding: 1 },
      React.createElement(Text, { color: 'yellow' }, '📌 No bookmarks in this file'),
      React.createElement(Text, { dimColor: true }, 'Press m to add a bookmark at current line')
    );
  }

  return React.createElement(
    Box,
    { flexDirection: 'column', padding: 1 },
    React.createElement(
      Box,
      { marginBottom: 1 },
      React.createElement(Text, { color: 'cyan', bold: true }, `📌 Bookmarks (${bookmarks.length})`)
    ),
    ...bookmarks.map((bookmark, index) => {
      const isCurrent = bookmark.line === currentLine;
      return React.createElement(
        Box,
        { key: index, marginBottom: 0 },
        React.createElement(
          Text,
          { color: isCurrent ? 'green' : 'white', bold: isCurrent },
          `${isCurrent ? '▶ ' : '  '}Line ${bookmark.line}`
        ),
        bookmark.name && React.createElement(
          Text,
          { dimColor: true },
          ` - ${bookmark.name}`
        )
      );
    }),
    React.createElement(
      Box,
      { marginTop: 1 },
      React.createElement(Text, { dimColor: true }, 'Press '),
      React.createElement(Text, { color: 'cyan' }, 'm'),
      React.createElement(Text, { dimColor: true }, ' to toggle bookmark, '),
      React.createElement(Text, { color: 'cyan' }, 'Esc'),
      React.createElement(Text, { dimColor: true }, ' to close')
    )
  );
}
