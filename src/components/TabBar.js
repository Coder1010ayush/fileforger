import React from 'react';
import { Box, Text } from 'ink';

export function TabBar({ tabs, activeIndex }) {
  if (tabs.length === 0) {
    return React.createElement(
      Box,
      { paddingX: 1 },
      React.createElement(Text, { dimColor: true }, 'No tabs open')
    );
  }

  return React.createElement(
    Box,
    { paddingX: 1 },
    tabs.map((tab, index) => {
      const isActive = index === activeIndex;
      const modified = tab.modified ? ' •' : '';
      
      return React.createElement(
        Box,
        { key: tab.id, marginRight: 1 },
        React.createElement(
          Text,
          {
            backgroundColor: isActive ? 'blue' : undefined,
            color: isActive ? 'white' : 'gray',
            bold: isActive
          },
          `${isActive ? '▌ ' : ' '}${tab.fileName}${modified}${isActive ? ' ▐' : ' '}`
        )
      );
    })
  );
}
