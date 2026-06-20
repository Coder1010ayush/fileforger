import React from 'react';
import { Box, Text } from 'ink';

export function Viewer({ tab, viewportHeight, activeTabIndex, onScroll, searchMatches = [], currentMatchIndex = 0 }) {
  if (!tab) {
    return null;
  }

  const { lines, cursor, scrollOffset } = tab;
  const visibleLines = lines.slice(scrollOffset, scrollOffset + viewportHeight);
  const maxLineNumber = scrollOffset + visibleLines.length;
  const lineNumberWidth = String(maxLineNumber).length;

  const matchesByLine = {};
  searchMatches.forEach((match, idx) => {
    if (!matchesByLine[match.line]) {
      matchesByLine[match.line] = [];
    }
    matchesByLine[match.line].push({ ...match, matchIndex: idx });
  });

  return React.createElement(
    Box,
    { flexDirection: 'column', paddingX: 1 },
    visibleLines.map((line, index) => {
      const actualLineNumber = scrollOffset + index;
      const isCursorLine = actualLineNumber === cursor.line;
      const lineMatches = matchesByLine[actualLineNumber] || [];
      
      if (lineMatches.length > 0) {
        return React.createElement(
          Box,
          { key: actualLineNumber },
          React.createElement(
            Text,
            { 
              dimColor: !isCursorLine,
              color: isCursorLine ? 'cyan' : undefined
            },
            `${String(actualLineNumber + 1).padStart(lineNumberWidth, ' ')} │ `
          ),
          renderLineWithHighlights(line, lineMatches, currentMatchIndex)
        );
      }
      
      const chars = line.split('');
      
      return React.createElement(
        Box,
        { key: actualLineNumber },
        React.createElement(
          Text,
          { 
            dimColor: !isCursorLine,
            color: isCursorLine ? 'cyan' : undefined
          },
          `${String(actualLineNumber + 1).padStart(lineNumberWidth, ' ')} │ `
        ),
        React.createElement(
          Text,
          null,
          chars.map((char, colIndex) => {
            const isCursor = isCursorLine && colIndex === cursor.col;
            
            if (isCursor) {
              return React.createElement(
                Text,
                {
                  key: colIndex,
                  backgroundColor: 'white',
                  color: 'black',
                  bold: true
                },
                char || ' '
              );
            }
            
            return React.createElement(
              Text,
              { key: colIndex },
              char
            );
          })
        ),
        isCursorLine && cursor.col >= chars.length &&
          React.createElement(
            Text,
            {
              backgroundColor: 'white',
              color: 'black',
              bold: true
            },
            ' '
          )
      );
    }),
    lines.length > viewportHeight &&
      React.createElement(
        Box,
        { marginTop: 1 },
        React.createElement(
          Text,
          { dimColor: true },
          `Lines ${scrollOffset + 1}-${Math.min(scrollOffset + viewportHeight, lines.length)} of ${lines.length} (${Math.round((scrollOffset / Math.max(1, lines.length - viewportHeight)) * 100)}%)`
        )
      )
  );
}

function renderLineWithHighlights(line, matches, currentMatchIndex) {
  const elements = [];
  let lastEnd = 0;

  const sorted = [...matches].sort((a, b) => a.col - b.col);

  for (const match of sorted) {
    if (match.col > lastEnd) {
      elements.push(
        React.createElement(Text, { key: `pre-${match.col}` }, line.slice(lastEnd, match.col))
      );
    }

    const isCurrent = match.matchIndex === currentMatchIndex;
    elements.push(
      React.createElement(
        Text,
        {
          key: `match-${match.col}`,
          backgroundColor: isCurrent ? 'yellow' : 'cyan',
          color: 'black',
          bold: isCurrent
        },
        line.slice(match.col, match.col + match.length)
      )
    );

    lastEnd = match.col + match.length;
  }

  if (lastEnd < line.length) {
    elements.push(
      React.createElement(Text, { key: 'post' }, line.slice(lastEnd))
    );
  }

  return React.createElement(Text, null, ...elements);
}
