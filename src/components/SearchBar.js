import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';

export function SearchBar({ onSearch, onNavigate, onClose, matchCount, currentMatch }) {
  const [value, setValue] = useState('');

  useInput((input, key) => {
    if (key.escape) {
      onClose();
      return;
    }

    if (key.return) {
      if (key.shift) {
        onNavigate('prev');
      } else {
        onNavigate('next');
      }
      return;
    }

    if (key.ctrl && input === 'n') {
      onNavigate('next');
      return;
    }
    if (key.ctrl && input === 'p') {
      onNavigate('prev');
      return;
    }
  });

  useEffect(() => {
    onSearch(value);
  }, [value]);

  return React.createElement(
    Box,
    { flexDirection: 'column' },
    React.createElement(
      Box,
      { 
        paddingX: 1, 
        borderStyle: 'single', 
        borderColor: 'cyan',
        justifyContent: 'space-between'
      },
      React.createElement(
        Box,
        null,
        React.createElement(Text, { color: 'cyan', bold: true }, '🔍 '),
        React.createElement(TextInput, {
          value,
          onChange: setValue,
          placeholder: 'Search...',
        })
      ),
      value && React.createElement(
        Box,
        null,
        matchCount > 0 
          ? React.createElement(
              Box,
              null,
              React.createElement(
                Text,
                { color: 'yellow', bold: true },
                ` ${currentMatch} `
              ),
              React.createElement(
                Text,
                { color: 'white' },
                `/ ${matchCount}`
              )
            )
          : React.createElement(
              Text,
              { color: 'red', bold: true },
              ' No matches'
            )
      )
    ),
    React.createElement(
      Box,
      { paddingX: 1 },
      React.createElement(Text, { dimColor: true }, '↑↓: navigate  '),
      React.createElement(Text, { dimColor: true }, 'Enter: next  '),
      React.createElement(Text, { dimColor: true }, 'Esc: close')
    )
  );
}
