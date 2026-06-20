import React, { useState, useMemo } from 'react';
import { Box, Text, useInput, useStdout } from 'ink';
import { parse } from 'csv-parse/sync';
import { copyToClipboard } from '../utils/clipboard.js';

export function CSVViewer({ content, viewportHeight, scrollOffset = 0 }) {
  const { stdout } = useStdout();
  const terminalWidth = stdout?.columns || 80;
  
  const [cursorRow, setCursorRow] = useState(0);
  const [cursorCol, setCursorCol] = useState(0);
  const [hScrollOffset, setHScrollOffset] = useState(0);
  const [copiedCell, setCopiedCell] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  const { headers, rows, error } = useMemo(() => {
    try {
      const records = parse(content, {
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true
      });

      if (records.length === 0) {
        return { headers: [], rows: [], error: 'Empty CSV file' };
      }

      return { headers: records[0], rows: records.slice(1), error: null };
    } catch (err) {
      return { headers: [], rows: [], error: `Parse error: ${err.message}` };
    }
  }, [content]);

  const colWidths = useMemo(() => {
    if (headers.length === 0) return [];

    const naturalWidths = headers.map((h, i) => {
      let maxLen = String(h).length;
      rows.forEach(row => {
        const cellLen = String(row[i] || '').length;
        if (cellLen > maxLen) maxLen = cellLen;
      });
      return maxLen;
    });

    const rowNumberWidth = 6;
    const borderWidth = headers.length - 1;
    const paddingWidth = headers.length * 2;
    const outerPadding = 2;
    const availableWidth = terminalWidth - rowNumberWidth - borderWidth - paddingWidth - outerPadding;

    const totalNaturalWidth = naturalWidths.reduce((sum, w) => sum + w, 0);
    
    if (totalNaturalWidth <= availableWidth) {
      const extraSpace = availableWidth - totalNaturalWidth;
      const extraPerColumn = Math.floor(extraSpace / headers.length);
      const remainder = extraSpace % headers.length;
      return naturalWidths.map((w, i) => w + extraPerColumn + (i < remainder ? 1 : 0));
    }

    const equalWidth = Math.floor(availableWidth / headers.length);
    const minContentWidth = 10;
    const maxContentWidth = 40;
    
    const contentWidths = naturalWidths.map(w => 
      Math.max(minContentWidth, Math.min(maxContentWidth, w))
    );
    
    const blendedWidths = naturalWidths.map((_, i) => {
      return Math.floor(equalWidth * 0.6 + contentWidths[i] * 0.4);
    });
    
    let totalBlended = blendedWidths.reduce((sum, w) => sum + w, 0);
    let adjustment = availableWidth - totalBlended;
    
    const result = [...blendedWidths];
    
    if (adjustment !== 0) {
      const perColumn = Math.floor(Math.abs(adjustment) / headers.length);
      const remainder = Math.abs(adjustment) % headers.length;
      
      for (let i = 0; i < headers.length; i++) {
        const add = perColumn + (i < remainder ? 1 : 0);
        if (adjustment > 0) {
          result[i] += add;
        } else {
          result[i] = Math.max(minContentWidth, result[i] - add);
        }
      }
    }
    
    return result;
  }, [headers, rows, terminalWidth]);

  const totalRows = rows.length;
  const totalCols = headers.length;
  const maxVisibleRows = Math.max(5, viewportHeight - 6);

  const maxVisibleCols = useMemo(() => {
    let width = 0;
    let count = 0;
    const rowNumberWidth = 6;
    const paddingWidth = 2;
    
    for (let i = 0; i < totalCols; i++) {
      const colWidth = colWidths[i] + 2;
      const border = count > 0 ? 1 : 0;
      
      if (width + colWidth + border + rowNumberWidth + paddingWidth <= terminalWidth) {
        width += colWidth + border;
        count++;
      } else {
        break;
      }
    }
    
    return Math.max(1, count);
  }, [colWidths, totalCols, terminalWidth]);

  useInput((input, key) => {
    if (viewMode === 'raw') {
      if (input === 't') setViewMode('table');
      return;
    }

    if (key.upArrow || input === 'k') {
      setCursorRow(Math.max(0, cursorRow - 1));
      return;
    }
    if (key.downArrow || input === 'j') {
      setCursorRow(Math.min(totalRows - 1, cursorRow + 1));
      return;
    }
    if (key.leftArrow || input === 'h') {
      setCursorCol(Math.max(0, cursorCol - 1));
      return;
    }
    if (key.rightArrow || input === 'l') {
      setCursorCol(Math.min(totalCols - 1, cursorCol + 1));
      return;
    }

    if (key.ctrl && input === 'l') {
      setHScrollOffset(Math.min(Math.max(0, totalCols - maxVisibleCols), hScrollOffset + 1));
      return;
    }
    if (key.ctrl && input === 'h') {
      setHScrollOffset(Math.max(0, hScrollOffset - 1));
      return;
    }

    if (input === 'c') {
      const value = rows[cursorRow]?.[cursorCol] || '';
      copyToClipboard(value);
      setCopiedCell({ row: cursorRow, col: cursorCol });
      setTimeout(() => setCopiedCell(null), 2000);
      return;
    }

    if (input === 'r') {
      const row = rows[cursorRow] || [];
      copyToClipboard(row.join(','));
      setCopiedCell({ row: cursorRow, col: -1 });
      setTimeout(() => setCopiedCell(null), 2000);
      return;
    }

    if (input === 'C') {
      const colValues = rows.map(row => row[cursorCol] || '');
      copyToClipboard(colValues.join('\n'));
      setCopiedCell({ row: -1, col: cursorCol });
      setTimeout(() => setCopiedCell(null), 2000);
      return;
    }

    if (input === 't') {
      setViewMode('raw');
      return;
    }

    if (input === 'g') {
      setCursorRow(0);
      return;
    }
    if (input === 'G') {
      setCursorRow(totalRows - 1);
      return;
    }
  });

  const adjustedScrollOffset = Math.min(scrollOffset, Math.max(0, totalRows - maxVisibleRows));

  let effectiveScroll = adjustedScrollOffset;
  if (cursorRow < effectiveScroll) {
    effectiveScroll = cursorRow;
  } else if (cursorRow >= effectiveScroll + maxVisibleRows) {
    effectiveScroll = cursorRow - maxVisibleRows + 1;
  }

  let effectiveHScroll = hScrollOffset;
  if (cursorCol < effectiveHScroll) {
    effectiveHScroll = cursorCol;
  } else if (cursorCol >= effectiveHScroll + maxVisibleCols) {
    effectiveHScroll = cursorCol - maxVisibleCols + 1;
  }

  const visibleCols = [];
  for (let i = effectiveHScroll; i < Math.min(effectiveHScroll + maxVisibleCols, totalCols); i++) {
    visibleCols.push(i);
  }

  const visibleRows = rows.slice(effectiveScroll, effectiveScroll + maxVisibleRows);

  if (error) {
    return React.createElement(Box, { paddingX: 1 }, React.createElement(Text, { color: 'red' }, error));
  }

  if (viewMode === 'raw') {
    const lines = content.split('\n');
    const visibleLines = lines.slice(scrollOffset, scrollOffset + viewportHeight);
    return React.createElement(
      Box,
      { flexDirection: 'column', paddingX: 1 },
      React.createElement(
        Box,
        { marginBottom: 1 },
        React.createElement(Text, { color: 'yellow', bold: true }, '📄 Raw CSV View'),
        React.createElement(Text, { dimColor: true }, '  Press t to return to table view')
      ),
      visibleLines.map((line, index) =>
        React.createElement(
          Box,
          { key: scrollOffset + index },
          React.createElement(Text, { dimColor: true }, `${String(scrollOffset + index + 1).padStart(4, ' ')} │ `),
          React.createElement(Text, null, line)
        )
      )
    );
  }

  return React.createElement(
    Box,
    { flexDirection: 'column', paddingX: 1 },
    React.createElement(
      Box,
      { marginBottom: 1 },
      React.createElement(Text, { color: 'cyan', bold: true }, `📊 CSV Table`),
      React.createElement(Text, { dimColor: true }, `  ${totalRows} rows × ${totalCols} cols`),
      React.createElement(Text, { dimColor: true }, `  Terminal: ${terminalWidth} cols`),
      effectiveHScroll > 0 && React.createElement(Text, { color: 'yellow' }, `  ← cols ${effectiveHScroll + 1}-${effectiveHScroll + visibleCols.length}`),
      totalCols > maxVisibleCols && effectiveHScroll === 0 && React.createElement(Text, { color: 'yellow' }, `  → ${totalCols - maxVisibleCols} more cols (Ctrl+L to scroll)`)
    ),
    React.createElement(
      Box,
      null,
      React.createElement(Text, { dimColor: true }, '      '),
      ...visibleCols.map((colIdx, vi) => {
        const width = colWidths[colIdx] || 10;
        const header = headers[colIdx] || '';
        const isCursorCol = colIdx === cursorCol;
        return React.createElement(
          React.Fragment,
          { key: `h-${colIdx}` },
          React.createElement(
            Text,
            {
              backgroundColor: isCursorCol ? 'blue' : 'white',
              color: isCursorCol ? 'white' : 'black',
              bold: true
            },
            ` ${String(header).padEnd(width).slice(0, width)} `
          ),
          vi < visibleCols.length - 1 && React.createElement(Text, { dimColor: true }, '│')
        );
      })
    ),
    React.createElement(
      Box,
      null,
      React.createElement(Text, { dimColor: true }, '      '),
      ...visibleCols.map((colIdx, vi) => {
        const width = colWidths[colIdx] || 10;
        return React.createElement(
          React.Fragment,
          { key: `s-${colIdx}` },
          React.createElement(Text, { dimColor: true }, '─'.repeat(width + 2)),
          vi < visibleCols.length - 1 && React.createElement(Text, { dimColor: true }, '┼')
        );
      })
    ),
    visibleRows.map((row, rowIdx) => {
      const actualRow = effectiveScroll + rowIdx;
      const isCursorRow = actualRow === cursorRow;
      const isCopiedRow = copiedCell && copiedCell.row === actualRow;

      return React.createElement(
        Box,
        { key: actualRow },
        React.createElement(
          Text,
          {
            dimColor: !isCursorRow,
            color: isCursorRow ? 'cyan' : undefined
          },
          `${String(actualRow + 1).padStart(4, ' ')} │ `
        ),
        ...visibleCols.map((colIdx, vi) => {
          const width = colWidths[colIdx] || 10;
          const value = row[colIdx] || '';
          const isCursor = isCursorRow && colIdx === cursorCol;

          let valueColor = undefined;
          if (!isNaN(value) && value !== '') {
            valueColor = 'yellow';
          } else if (value === 'true' || value === 'false') {
            valueColor = 'magenta';
          } else if (value === '' || value === 'null' || value === 'NULL') {
            valueColor = 'red';
          }

          return React.createElement(
            React.Fragment,
            { key: `c-${colIdx}` },
            React.createElement(
              Text,
              {
                backgroundColor: isCursor ? 'cyan' : undefined,
                color: isCursor ? 'black' : valueColor,
                bold: isCursor
              },
              ` ${String(value).padEnd(width).slice(0, width)} `
            ),
            vi < visibleCols.length - 1 && React.createElement(Text, { dimColor: true }, '│')
          );
        }),
        isCopiedRow && React.createElement(Text, { color: 'green', bold: true }, ' ✓')
      );
    }),
    React.createElement(
      Box,
      { marginTop: 1 },
      React.createElement(Text, { dimColor: true }, '↑↓←→:navigate  '),
      React.createElement(Text, { dimColor: true }, 'c:copy cell  '),
      React.createElement(Text, { dimColor: true }, 'r:copy row  '),
      React.createElement(Text, { dimColor: true }, 'C:copy col  '),
      React.createElement(Text, { dimColor: true }, 't:raw view  '),
      React.createElement(Text, { dimColor: true }, 'g/G:first/last')
    ),
    totalRows > maxVisibleRows && React.createElement(
      Box,
      null,
      React.createElement(
        Text,
        { dimColor: true },
        `Rows ${effectiveScroll + 1}-${Math.min(effectiveScroll + maxVisibleRows, totalRows)} of ${totalRows}`
      )
    )
  );
}
