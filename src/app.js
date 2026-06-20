import React, { useState, useEffect } from 'react';
import { render, Box, Text, useStdout, useApp } from 'ink';
import { TabBar } from './components/TabBar.js';
import { StatusBar } from './components/StatusBar.js';
import { Viewer } from './components/Viewer.js';
import { MarkdownViewer } from './components/MarkdownViewer.js';
import { JSONViewer } from './components/JSONViewer.js';
import { CSVViewer } from './components/CSVViewer.js';
import { CodeViewer } from './components/CodeViewer.js';
import { BookmarksPanel } from './components/BookmarksPanel.js';
import { RecentFilesPanel } from './components/RecentFilesPanel.js';
import { isCodeFile } from './utils/syntaxHighlighter.js';
import { 
  getBookmarksForFile, 
  hasBookmark,
  addBookmark,
  removeBookmark,
  getNextBookmark,
  getPreviousBookmark
} from './utils/bookmarks.js';
import { addRecentFile } from './utils/recentFiles.js';
import { fileWatcher } from './utils/fileWatcher.js';
import { CommandPalette } from './components/CommandPalette.js';
import { FileExplorer } from './components/FileExplorer.js';
import { HelpScreen } from './components/HelpScreen.js';
import { SearchBar } from './components/SearchBar.js';
import { useKeyboard } from './hooks/useKeyboard.js';
import { useCommands } from './hooks/useCommands.js';
import fs from 'fs';
import path from 'path';

const MODE = {
  VIEW: 'view',
  COMMAND: 'command',
  EXPLORE: 'explore',
  HELP: 'help',
  SEARCH: 'search',
  RECENT: 'recent'
};

class App {
  constructor() {
    this.tabs = [];
    this.activeTabIndex = 0;
  }

  async run() {
    const args = process.argv.slice(2);
    
    if (args.length > 0) {
      for (const file of args) {
        await this.openFile(file);
      }
    }

    render(
      React.createElement(AppUI, { 
        initialTabs: this.tabs, 
        initialActiveTabIndex: this.activeTabIndex 
      }),
      { exitOnCtrlC: false }
    );
  }

  async openFile(filePath) {
    const absPath = path.resolve(filePath);
    
    if (!fs.existsSync(absPath)) {
      throw new Error(`File not found: ${absPath}`);
    }

    const stats = fs.statSync(absPath);
    const maxSize = 200 * 1024 * 1024;

    if (stats.size > maxSize) {
      throw new Error(`File too large: ${absPath} (${(stats.size / 1024 / 1024).toFixed(2)}MB > 200MB)`);
    }

    const ext = path.extname(absPath).toLowerCase();
    const content = fs.readFileSync(absPath, 'utf-8');

    this.tabs.push({
      id: Date.now() + Math.random(),
      filePath: absPath,
      fileName: path.basename(absPath),
      ext,
      content,
      lines: content.split('\n'),
      modified: false,
      cursor: { line: 0, col: 0 },
      scrollOffset: 0
    });

    this.activeTabIndex = this.tabs.length - 1;
    addRecentFile(absPath);
  }
}

function AppUI({ initialTabs, initialActiveTabIndex }) {
  const { exit } = useApp();
  const { stdout } = useStdout();
  const [tabs, setTabs] = useState(initialTabs);
  const [activeTabIndex, setActiveTabIndex] = useState(initialActiveTabIndex);
  const [terminalHeight, setTerminalHeight] = useState(stdout?.rows || 24);
  const [mode, setMode] = useState(MODE.VIEW);
  const [message, setMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatches, setSearchMatches] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);

  useEffect(() => {
    if (!stdout) return;

    const handleResize = () => {
      setTerminalHeight(stdout.rows);
    };

    stdout.on('resize', handleResize);
    return () => stdout.off('resize', handleResize);
  }, [stdout]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (tabs.length === 0) return;

    const tab = tabs[activeTabIndex];
    if (!tab) return;

    const handleFileChange = (newContent, newStats) => {
      setTabs(prevTabs => {
        const newTabs = [...prevTabs];
        const currentTab = newTabs[activeTabIndex];
        
        if (currentTab.content !== newContent) {
          newTabs[activeTabIndex] = {
            ...currentTab,
            content: newContent,
            lines: newContent.split('\n'),
            modified: true
          };
          
          setMessage({ 
            type: 'info', 
            text: `File changed externally: ${currentTab.fileName}` 
          });
        }
        
        return newTabs;
      });
    };

    fileWatcher.watch(tab.filePath, handleFileChange);

    return () => {
      fileWatcher.unwatch(tab.filePath, handleFileChange);
    };
  }, [activeTabIndex, tabs.length]);

  useEffect(() => {
    return () => {
      fileWatcher.unwatchAll();
    };
  }, []);

  const viewportHeight = Math.max(10, terminalHeight - 4);

  const handleOpenFiles = async (filePaths) => {
    try {
      for (const filePath of filePaths) {
        const absPath = path.resolve(filePath);
        
        if (!fs.existsSync(absPath)) {
          setMessage({ type: 'error', text: `File not found: ${absPath}` });
          continue;
        }

        const stats = fs.statSync(absPath);
        const maxSize = 200 * 1024 * 1024;

        if (stats.size > maxSize) {
          setMessage({ type: 'error', text: `File too large: ${(stats.size / 1024 / 1024).toFixed(2)}MB > 200MB` });
          continue;
        }

        const ext = path.extname(absPath).toLowerCase();
        const content = fs.readFileSync(absPath, 'utf-8');

        setTabs(prev => [...prev, {
          id: Date.now() + Math.random(),
          filePath: absPath,
          fileName: path.basename(absPath),
          ext,
          content,
          lines: content.split('\n'),
          modified: false,
          cursor: { line: 0, col: 0 },
          scrollOffset: 0
        }]);

        addRecentFile(absPath);
        setActiveTabIndex(tabs.length);
      }
      setMode(MODE.VIEW);
      setMessage({ type: 'success', text: `Opened ${filePaths.length} file(s)` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (!query || tabs.length === 0) {
      setSearchMatches([]);
      setCurrentMatchIndex(0);
      return;
    }

    const tab = tabs[activeTabIndex];
    const matches = [];
    const lowerQuery = query.toLowerCase();
    
    tab.lines.forEach((line, lineIndex) => {
      const lowerLine = line.toLowerCase();
      let startIndex = 0;
      
      while (true) {
        const index = lowerLine.indexOf(lowerQuery, startIndex);
        if (index === -1) break;
        
        matches.push({
          line: lineIndex,
          col: index,
          length: query.length
        });
        
        startIndex = index + 1;
      }
    });
    
    setSearchMatches(matches);
    setCurrentMatchIndex(0);
    
    if (matches.length > 0) {
      jumpToMatch(matches[0]);
    }
  };

  const handleSearchNavigate = (direction) => {
    if (searchMatches.length === 0) return;
    
    let newIndex = currentMatchIndex;
    if (direction === 'next') {
      newIndex = (currentMatchIndex + 1) % searchMatches.length;
    } else if (direction === 'prev') {
      newIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    }
    
    setCurrentMatchIndex(newIndex);
    jumpToMatch(searchMatches[newIndex]);
  };

  const jumpToMatch = (match) => {
    setTabs(prevTabs => {
      const newTabs = [...prevTabs];
      const tab = { ...newTabs[activeTabIndex] };
      tab.cursor.line = match.line;
      tab.cursor.col = match.col;
      tab.scrollOffset = Math.max(0, match.line - Math.floor(viewportHeight / 2));
      newTabs[activeTabIndex] = tab;
      return newTabs;
    });
  };

  const { handleCommand } = useCommands({
    tabs,
    setTabs,
    activeTabIndex,
    setActiveTabIndex,
    setMode,
    setMessage,
    viewportHeight,
    exit,
    handleOpenFiles,
    showBookmarks,
    setShowBookmarks,
    setBookmarks,
    MODE
  });

  const handleQuit = () => {
    if (mode === MODE.VIEW) {
      exit();
    }
  };

  const handleMoveCursor = (direction) => {
    if (mode !== MODE.VIEW || tabs.length === 0) return;

    setTabs(prevTabs => {
      const newTabs = [...prevTabs];
      const tab = { ...newTabs[activeTabIndex] };
      const lines = tab.lines;
      const currentLine = lines[tab.cursor.line] || '';

      switch (direction) {
        case 'up':
          if (tab.cursor.line > 0) {
            tab.cursor.line--;
            const newLine = lines[tab.cursor.line] || '';
            tab.cursor.col = Math.min(tab.cursor.col, newLine.length);
          }
          break;
        case 'down':
          if (tab.cursor.line < lines.length - 1) {
            tab.cursor.line++;
            const newLine = lines[tab.cursor.line] || '';
            tab.cursor.col = Math.min(tab.cursor.col, newLine.length);
          }
          break;
        case 'left':
          if (tab.cursor.col > 0) {
            tab.cursor.col--;
          } else if (tab.cursor.line > 0) {
            tab.cursor.line--;
            tab.cursor.col = (lines[tab.cursor.line] || '').length;
          }
          break;
        case 'right':
          if (tab.cursor.col < currentLine.length) {
            tab.cursor.col++;
          } else if (tab.cursor.line < lines.length - 1) {
            tab.cursor.line++;
            tab.cursor.col = 0;
          }
          break;
        case 'home':
          tab.cursor.line = 0;
          tab.cursor.col = 0;
          tab.scrollOffset = 0;
          break;
        case 'end':
          tab.cursor.line = lines.length - 1;
          tab.cursor.col = (lines[tab.cursor.line] || '').length;
          tab.scrollOffset = Math.max(0, tab.cursor.line - viewportHeight + 1);
          break;
      }

      if (tab.cursor.line < tab.scrollOffset) {
        tab.scrollOffset = tab.cursor.line;
      } else if (tab.cursor.line >= tab.scrollOffset + viewportHeight) {
        tab.scrollOffset = tab.cursor.line - viewportHeight + 1;
      }

      newTabs[activeTabIndex] = tab;
      return newTabs;
    });
  };

  const handleScroll = (direction) => {
    if (mode !== MODE.VIEW || tabs.length === 0) return;

    setTabs(prevTabs => {
      const newTabs = [...prevTabs];
      const tab = { ...newTabs[activeTabIndex] };
      const totalLines = tab.lines.length;

      switch (direction) {
        case 'pageUp':
          tab.scrollOffset = Math.max(0, tab.scrollOffset - viewportHeight);
          tab.cursor.line = tab.scrollOffset;
          tab.cursor.col = 0;
          break;
        case 'pageDown':
          tab.scrollOffset = Math.min(
            Math.max(0, totalLines - viewportHeight),
            tab.scrollOffset + viewportHeight
          );
          tab.cursor.line = Math.min(totalLines - 1, tab.scrollOffset + viewportHeight - 1);
          tab.cursor.col = 0;
          break;
        case 'halfPageUp':
          const halfPageUp = Math.floor(viewportHeight / 2);
          tab.scrollOffset = Math.max(0, tab.scrollOffset - halfPageUp);
          tab.cursor.line = tab.scrollOffset;
          tab.cursor.col = 0;
          break;
        case 'halfPageDown':
          const halfPageDown = Math.floor(viewportHeight / 2);
          tab.scrollOffset = Math.min(
            Math.max(0, totalLines - viewportHeight),
            tab.scrollOffset + halfPageDown
          );
          tab.cursor.line = Math.min(totalLines - 1, tab.scrollOffset + viewportHeight - 1);
          tab.cursor.col = 0;
          break;
        case 'up':
          tab.scrollOffset = Math.max(0, tab.scrollOffset - 1);
          if (tab.cursor.line > tab.scrollOffset + viewportHeight - 1) {
            tab.cursor.line = tab.scrollOffset + viewportHeight - 1;
          }
          break;
        case 'down':
          tab.scrollOffset = Math.min(
            Math.max(0, totalLines - viewportHeight),
            tab.scrollOffset + 1
          );
          if (tab.cursor.line < tab.scrollOffset) {
            tab.cursor.line = tab.scrollOffset;
          }
          break;
      }

      newTabs[activeTabIndex] = tab;
      return newTabs;
    });
  };

  const handleSwitchTab = (target) => {
    if (mode !== MODE.VIEW || tabs.length === 0) return;

    if (target === 'next') {
      setActiveTabIndex((activeTabIndex + 1) % tabs.length);
    } else if (target === 'prev') {
      setActiveTabIndex((activeTabIndex - 1 + tabs.length) % tabs.length);
    } else if (typeof target === 'number') {
      if (target >= 0 && target < tabs.length) {
        setActiveTabIndex(target);
      }
    }
  };

  const handleCloseTab = () => {
    if (mode !== MODE.VIEW || tabs.length === 0) return;

    if (tabs.length === 1) {
      setTabs([]);
      setActiveTabIndex(0);
    } else {
      const newTabs = tabs.filter((_, index) => index !== activeTabIndex);
      setTabs(newTabs);
      
      if (activeTabIndex >= newTabs.length) {
        setActiveTabIndex(newTabs.length - 1);
      }
    }
  };

  useKeyboard({
    onQuit: handleQuit,
    onMoveCursor: handleMoveCursor,
    onScroll: handleScroll,
    onSwitchTab: handleSwitchTab,
    onCloseTab: handleCloseTab,
    onOpenCommand: () => mode === MODE.VIEW && setMode(MODE.COMMAND),
    onOpenSearch: () => mode === MODE.VIEW && setMode(MODE.SEARCH),
    onToggleBookmark: () => {
      if (tabs.length > 0) {
        const tab = tabs[activeTabIndex];
        const line = tab.cursor.line + 1;
        if (hasBookmark(tab.filePath, line)) {
          removeBookmark(tab.filePath, line);
          setMessage({ type: 'success', text: `Bookmark removed from line ${line}` });
        } else {
          addBookmark(tab.filePath, line);
          setMessage({ type: 'success', text: `Bookmark added at line ${line}` });
        }
        setBookmarks(getBookmarksForFile(tab.filePath));
      }
    },
    onShowBookmarks: () => {
      if (tabs.length > 0) {
        const tab = tabs[activeTabIndex];
        const fileBookmarks = getBookmarksForFile(tab.filePath);
        setBookmarks(fileBookmarks);
        setShowBookmarks(!showBookmarks);
      }
    },
    onNextBookmark: () => {
      if (tabs.length > 0) {
        const tab = tabs[activeTabIndex];
        const currentLine = tab.cursor.line + 1;
        const next = getNextBookmark(tab.filePath, currentLine);
        if (next) {
          setTabs(prevTabs => {
            const newTabs = [...prevTabs];
            const t = { ...newTabs[activeTabIndex] };
            t.cursor.line = next.line - 1;
            t.cursor.col = 0;
            t.scrollOffset = Math.max(0, next.line - 1 - Math.floor(viewportHeight / 2));
            newTabs[activeTabIndex] = t;
            return newTabs;
          });
          setMessage({ type: 'info', text: `Jumped to bookmark at line ${next.line}` });
        }
      }
    },
    onPrevBookmark: () => {
      if (tabs.length > 0) {
        const tab = tabs[activeTabIndex];
        const currentLine = tab.cursor.line + 1;
        const prev = getPreviousBookmark(tab.filePath, currentLine);
        if (prev) {
          setTabs(prevTabs => {
            const newTabs = [...prevTabs];
            const t = { ...newTabs[activeTabIndex] };
            t.cursor.line = prev.line - 1;
            t.cursor.col = 0;
            t.scrollOffset = Math.max(0, prev.line - 1 - Math.floor(viewportHeight / 2));
            newTabs[activeTabIndex] = t;
            return newTabs;
          });
          setMessage({ type: 'info', text: `Jumped to bookmark at line ${prev.line}` });
        }
      }
    }
  });

  const activeTab = tabs[activeTabIndex];

  const renderContent = () => {
    if (mode === MODE.EXPLORE) {
      return React.createElement(FileExplorer, {
        onOpen: handleOpenFiles,
        onCancel: () => setMode(MODE.VIEW),
        viewportHeight
      });
    }

    if (mode === MODE.HELP) {
      return React.createElement(HelpScreen, {
        onClose: () => setMode(MODE.VIEW),
        viewportHeight
      });
    }

    if (mode === MODE.RECENT) {
      return React.createElement(RecentFilesPanel, {
        onOpen: (filePath) => {
          handleOpenFiles([filePath]);
          setMode(MODE.VIEW);
        },
        onClose: () => setMode(MODE.VIEW),
        viewportHeight
      });
    }

    return React.createElement(
      Box,
      { flexGrow: 1, borderStyle: 'single', borderColor: 'gray' },
      tabs.length > 0
        ? (activeTab.ext === '.json'
            ? React.createElement(JSONViewer, {
                content: activeTab.content,
                viewportHeight,
                scrollOffset: activeTab.scrollOffset
              })
            : activeTab.ext === '.md'
              ? React.createElement(MarkdownViewer, {
                  content: activeTab.content,
                  viewportHeight,
                  scrollOffset: activeTab.scrollOffset
                })
              : (activeTab.ext === '.csv' || activeTab.ext === '.tsv')
                ? React.createElement(CSVViewer, {
                    content: activeTab.content,
                    viewportHeight,
                    scrollOffset: activeTab.scrollOffset
                  })
                : isCodeFile(activeTab.ext)
                  ? React.createElement(CodeViewer, {
                      tab: activeTab,
                      viewportHeight,
                      searchMatches: mode === MODE.SEARCH ? searchMatches : [],
                      currentMatchIndex
                    })
                  : React.createElement(Viewer, {
                      tab: activeTab,
                      viewportHeight,
                      activeTabIndex,
                      onScroll: handleScroll,
                      searchMatches: mode === MODE.SEARCH ? searchMatches : [],
                      currentMatchIndex
                    })
          )
        : React.createElement(
            Box,
            { justifyContent: 'center', alignItems: 'center', flexGrow: 1 },
            React.createElement(
              Box,
              { flexDirection: 'column', alignItems: 'center' },
              React.createElement(Text, { dimColor: true }, 'No file open'),
              React.createElement(Text, { dimColor: true }, ''),
              React.createElement(Text, { color: 'cyan' }, 'Press : to open command palette'),
              React.createElement(Text, { dimColor: true }, 'Type /explore to browse files')
            )
          )
    );
  };

  return React.createElement(
    Box,
    { flexDirection: 'column', height: terminalHeight },
    React.createElement(TabBar, { tabs, activeIndex: activeTabIndex }),
    renderContent(),
    message && React.createElement(
      Box,
      { paddingX: 1 },
      React.createElement(
        Text,
        { 
          color: message.type === 'error' ? 'red' : message.type === 'success' ? 'green' : 'cyan',
          bold: true
        },
        message.text
      )
    ),
    mode === MODE.SEARCH && React.createElement(SearchBar, {
      onSearch: handleSearch,
      onNavigate: handleSearchNavigate,
      onClose: () => setMode(MODE.VIEW),
      matchCount: searchMatches.length,
      currentMatch: currentMatchIndex + 1
    }),
    mode === MODE.COMMAND
      ? React.createElement(CommandPalette, {
          onCommand: handleCommand,
          onCancel: () => setMode(MODE.VIEW)
        })
      : mode === MODE.SEARCH
        ? null
        : React.createElement(StatusBar, { 
            tab: activeTab,
            totalTabs: tabs.length,
            activeTabIndex,
            mode
          })
  );
}

export { App };
