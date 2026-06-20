import React from 'react';
import { Box, Text } from 'ink';
import { highlightCode, getLanguageFromExtension } from '../utils/syntaxHighlighter.js';

export function CodeViewer({ tab, viewportHeight, searchMatches = [], currentMatchIndex = 0 }) {
  if (!tab) {
    return null;
  }

  const { content, ext, cursor, scrollOffset } = tab;
  const language = getLanguageFromExtension(ext);
  const highlightedLines = highlightCode(content, language);
  const visibleLines = highlightedLines.slice(scrollOffset, scrollOffset + viewportHeight);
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
    language && React.createElement(
      Box,
      { marginBottom: 1 },
      React.createElement(
        Text,
        { color: 'cyan', bold: true },
        `📝 ${language.toUpperCase()}`
      )
    ),
    visibleLines.map((lineTokens, index) => {
      const actualLineNumber = scrollOffset + index;
      const isCursorLine = actualLineNumber === cursor.line;
      const lineMatches = matchesByLine[actualLineNumber] || [];
      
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
          lineTokens.map((token, tokenIndex) => {
            const hasMatch = lineMatches.length > 0;
            
            return React.createElement(
              Text,
              {
                key: tokenIndex,
                color: hasMatch ? 'yellow' : token.color,
                backgroundColor: hasMatch ? 'yellow' : undefined,
                bold: token.bold || hasMatch,
                italic: token.italic,
                dimColor: token.dimColor && !hasMatch
              },
              token.text
            );
          })
        ),
        isCursorLine && React.createElement(
          Text,
          { color: 'cyan' },
          ' ◀'
        )
      );
    }),
    highlightedLines.length > viewportHeight &&
      React.createElement(
        Box,
        { marginTop: 1 },
        React.createElement(
          Text,
          { dimColor: true },
          `Lines ${scrollOffset + 1}-${Math.min(scrollOffset + viewportHeight, highlightedLines.length)} of ${highlightedLines.length} (${Math.round((scrollOffset / Math.max(1, highlightedLines.length - viewportHeight)) * 100)}%)`
        )
      )
  );
}
