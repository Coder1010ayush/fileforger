import React from 'react';
import { Box, Text } from 'ink';
import { marked } from 'marked';

export function MarkdownViewer({ content, viewportHeight, scrollOffset }) {
  const html = marked(content);
  const lines = htmlToTerminal(html);
  const visibleLines = lines.slice(scrollOffset, scrollOffset + viewportHeight);

  return React.createElement(
    Box,
    { flexDirection: 'column', paddingX: 1 },
    visibleLines.map((line, index) => {
      const actualLineNumber = scrollOffset + index;
      
      return React.createElement(
        Box,
        { key: actualLineNumber },
        React.createElement(
          Text,
          { 
            dimColor: true,
          },
          `${String(actualLineNumber + 1).padStart(4, ' ')} │ `
        ),
        renderLine(line)
      );
    })
  );
}

function htmlToTerminal(html) {
  const lines = [];
  let inCodeBlock = false;
  
  const htmlLines = html.split('\n');
  
  for (let htmlLine of htmlLines) {
    if (htmlLine.includes('<pre><code>')) {
      inCodeBlock = true;
      lines.push({ type: 'code-start', text: '┌─ Code ─────────────────────────' });
      continue;
    }
    if (htmlLine.includes('</code></pre>')) {
      inCodeBlock = false;
      lines.push({ type: 'code-end', text: '└─────────────────────────────────' });
      continue;
    }
    
    if (inCodeBlock) {
      lines.push({ type: 'code', text: htmlLine });
      continue;
    }
    
    if (htmlLine.match(/<h1>/)) {
      const text = htmlLine.replace(/<h1>/, '').replace(/<\/h1>/, '');
      lines.push({ type: 'h1', text: `═══ ${text} ═══` });
      lines.push({ type: 'empty', text: '' });
      continue;
    }
    if (htmlLine.match(/<h2>/)) {
      const text = htmlLine.replace(/<h2>/, '').replace(/<\/h2>/, '');
      lines.push({ type: 'h2', text: `── ${text} ──` });
      lines.push({ type: 'empty', text: '' });
      continue;
    }
    if (htmlLine.match(/<h3>/)) {
      const text = htmlLine.replace(/<h3>/, '').replace(/<\/h3>/, '');
      lines.push({ type: 'h3', text: `▸ ${text}` });
      lines.push({ type: 'empty', text: '' });
      continue;
    }
    
    if (htmlLine.match(/<li>/)) {
      const text = htmlLine.replace(/<li>/, '').replace(/<\/li>/, '');
      lines.push({ type: 'list', text: `  • ${text}` });
      continue;
    }
    
    if (htmlLine.match(/<p>/)) {
      const text = htmlLine.replace(/<p>/, '').replace(/<\/p>/, '');
      if (text.trim()) {
        lines.push({ type: 'paragraph', text: text });
        lines.push({ type: 'empty', text: '' });
      }
      continue;
    }
    
    if (htmlLine.match(/<blockquote>/)) {
      const text = htmlLine.replace(/<blockquote>/, '').replace(/<\/blockquote>/, '');
      lines.push({ type: 'quote', text: `│ ${text}` });
      continue;
    }
    
    if (htmlLine.match(/<hr\s*\/?>/)) {
      lines.push({ type: 'hr', text: '─────────────────────────────────────' });
      continue;
    }
    
    if (htmlLine.trim() === '') {
      lines.push({ type: 'empty', text: '' });
    }
  }
  
  return lines;
}

function renderLine(line) {
  switch (line.type) {
    case 'h1':
      return React.createElement(Text, { bold: true, color: 'cyan' }, line.text);
    case 'h2':
      return React.createElement(Text, { bold: true, color: 'blue' }, line.text);
    case 'h3':
      return React.createElement(Text, { bold: true, color: 'magenta' }, line.text);
    case 'list':
      return React.createElement(Text, null, line.text);
    case 'code':
      return React.createElement(Text, { backgroundColor: 'gray', color: 'white' }, ` ${line.text} `);
    case 'code-start':
    case 'code-end':
      return React.createElement(Text, { dimColor: true }, line.text);
    case 'quote':
      return React.createElement(Text, { color: 'yellow', italics: true }, line.text);
    case 'hr':
      return React.createElement(Text, { dimColor: true }, line.text);
    case 'paragraph':
      return React.createElement(Text, null, line.text);
    case 'empty':
      return React.createElement(Text, null, ' ');
    default:
      return React.createElement(Text, null, line.text || '');
  }
}
