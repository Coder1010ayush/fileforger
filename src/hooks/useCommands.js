import fs from 'fs';
import { 
  addBookmark, 
  removeBookmark, 
  getBookmarksForFile,
  getNextBookmark,
  getPreviousBookmark
} from '../utils/bookmarks.js';
import { getRecentFiles, clearRecentFiles } from '../utils/recentFiles.js';

export function useCommands({ 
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
}) {
  const handleCommand = (command) => {
    setMode(MODE.VIEW);
    
    const parts = command.split(' ');
    const cmd = parts[0];
    const args = parts.slice(1).join(' ');
    
    const commands = {
      '/explore': () => setMode(MODE.EXPLORE),
      '/file-explore': () => setMode(MODE.EXPLORE),
      '/help': () => setMode(MODE.HELP),
      '/quit': () => exit(),
      '/q': () => exit(),
      '/clear': () => {
        setTabs([]);
        setActiveTabIndex(0);
        setMessage({ type: 'info', text: 'All tabs closed' });
      },
      '/close': () => {
        if (tabs.length === 0) {
          setMessage({ type: 'error', text: 'No tabs to close' });
        } else if (tabs.length === 1) {
          setTabs([]);
          setActiveTabIndex(0);
          setMessage({ type: 'info', text: 'Tab closed' });
        } else {
          const newTabs = tabs.filter((_, index) => index !== activeTabIndex);
          setTabs(newTabs);
          if (activeTabIndex >= newTabs.length) {
            setActiveTabIndex(newTabs.length - 1);
          }
          setMessage({ type: 'info', text: 'Tab closed' });
        }
      },
      '/next': () => {
        if (tabs.length > 0) {
          setActiveTabIndex((activeTabIndex + 1) % tabs.length);
        }
      },
      '/prev': () => {
        if (tabs.length > 0) {
          setActiveTabIndex((activeTabIndex - 1 + tabs.length) % tabs.length);
        }
      },
      '/open': () => args && handleOpenFiles([args]),
      '/goto': () => {
        const lineNum = parseInt(args);
        if (!isNaN(lineNum) && tabs.length > 0) {
          setTabs(prevTabs => {
            const newTabs = [...prevTabs];
            const tab = { ...newTabs[activeTabIndex] };
            const targetLine = Math.max(0, Math.min(lineNum - 1, tab.lines.length - 1));
            tab.cursor.line = targetLine;
            tab.cursor.col = 0;
            tab.scrollOffset = Math.max(0, targetLine - Math.floor(viewportHeight / 2));
            newTabs[activeTabIndex] = tab;
            return newTabs;
          });
          setMessage({ type: 'success', text: `Jumped to line ${lineNum}` });
        } else {
          setMessage({ type: 'error', text: 'Invalid line number' });
        }
      },
      '/info': () => {
        if (tabs.length > 0) {
          const tab = tabs[activeTabIndex];
          const stats = fs.statSync(tab.filePath);
          const info = [
            `File: ${tab.fileName}`,
            `Path: ${tab.filePath}`,
            `Size: ${(stats.size / 1024).toFixed(2)} KB`,
            `Lines: ${tab.lines.length}`,
            `Format: ${tab.ext.replace('.', '').toUpperCase() || 'TEXT'}`
          ].join(' | ');
          setMessage({ type: 'info', text: info });
        }
      },
      '/refresh': () => {
        if (tabs.length > 0) {
          const tab = tabs[activeTabIndex];
          try {
            const content = fs.readFileSync(tab.filePath, 'utf-8');
            setTabs(prevTabs => {
              const newTabs = [...prevTabs];
              newTabs[activeTabIndex] = {
                ...tab,
                content,
                lines: content.split('\n'),
                modified: false
              };
              return newTabs;
            });
            setMessage({ type: 'success', text: 'File refreshed' });
          } catch (err) {
            setMessage({ type: 'error', text: `Failed to refresh: ${err.message}` });
          }
        }
      },
      '/top': () => {
        if (tabs.length > 0) {
          setTabs(prevTabs => {
            const newTabs = [...prevTabs];
            const tab = { ...newTabs[activeTabIndex] };
            tab.cursor.line = 0;
            tab.cursor.col = 0;
            tab.scrollOffset = 0;
            newTabs[activeTabIndex] = tab;
            return newTabs;
          });
        }
      },
      '/bottom': () => {
        if (tabs.length > 0) {
          setTabs(prevTabs => {
            const newTabs = [...prevTabs];
            const tab = { ...newTabs[activeTabIndex] };
            tab.cursor.line = tab.lines.length - 1;
            tab.cursor.col = 0;
            tab.scrollOffset = Math.max(0, tab.lines.length - viewportHeight);
            newTabs[activeTabIndex] = tab;
            return newTabs;
          });
        }
      },
      '/bookmarks': () => {
        if (tabs.length > 0) {
          const tab = tabs[activeTabIndex];
          const fileBookmarks = getBookmarksForFile(tab.filePath);
          setBookmarks(fileBookmarks);
          setShowBookmarks(!showBookmarks);
        }
      },
      '/bm': () => commands['/bookmarks'](),
      '/bookmark-add': () => {
        if (tabs.length > 0) {
          const tab = tabs[activeTabIndex];
          const line = tab.cursor.line + 1;
          const name = args || `Line ${line}`;
          addBookmark(tab.filePath, line, name);
          setBookmarks(getBookmarksForFile(tab.filePath));
          setMessage({ type: 'success', text: `Bookmark added at line ${line}` });
        }
      },
      '/bm-add': () => commands['/bookmark-add'](),
      '/bookmark-remove': () => {
        if (tabs.length > 0) {
          const tab = tabs[activeTabIndex];
          const line = tab.cursor.line + 1;
          removeBookmark(tab.filePath, line);
          setBookmarks(getBookmarksForFile(tab.filePath));
          setMessage({ type: 'success', text: `Bookmark removed from line ${line}` });
        }
      },
      '/bm-rm': () => commands['/bookmark-remove'](),
      '/bookmark-next': () => {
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
          } else {
            setMessage({ type: 'info', text: 'No bookmarks in this file' });
          }
        }
      },
      '/bm-next': () => commands['/bookmark-next'](),
      '/bookmark-prev': () => {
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
          } else {
            setMessage({ type: 'info', text: 'No bookmarks in this file' });
          }
        }
      },
      '/bm-prev': () => commands['/bookmark-prev'](),
      '/recent': () => {
        const recentFiles = getRecentFiles();
        if (recentFiles.length === 0) {
          setMessage({ type: 'info', text: 'No recent files' });
        } else {
          setMode(MODE.RECENT);
        }
      },
      '/recent-clear': () => {
        clearRecentFiles();
        setMessage({ type: 'success', text: 'Recent files cleared' });
      }
    };
    
    if (commands[cmd]) {
      commands[cmd]();
    } else {
      setMessage({ type: 'error', text: `Unknown command: ${cmd}` });
    }
  };

  return { handleCommand };
}
