import fs from 'fs';
import path from 'path';
import os from 'os';

const BOOKMARKS_FILE = path.join(os.homedir(), '.fileforge-bookmarks.json');

export function loadBookmarks() {
  try {
    if (fs.existsSync(BOOKMARKS_FILE)) {
      const data = fs.readFileSync(BOOKMARKS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to load bookmarks:', err.message);
  }
  return {};
}

export function saveBookmarks(bookmarks) {
  try {
    fs.writeFileSync(BOOKMARKS_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to save bookmarks:', err.message);
    return false;
  }
}

export function addBookmark(filePath, line, name = null) {
  const bookmarks = loadBookmarks();
  const absPath = path.resolve(filePath);
  
  if (!bookmarks[absPath]) {
    bookmarks[absPath] = [];
  }
  
  const existing = bookmarks[absPath].find(b => b.line === line);
  if (existing) {
    if (name) {
      existing.name = name;
    }
    existing.timestamp = Date.now();
  } else {
    bookmarks[absPath].push({
      line,
      name: name || `Line ${line}`,
      timestamp: Date.now()
    });
  }
  
  bookmarks[absPath].sort((a, b) => a.line - b.line);
  saveBookmarks(bookmarks);
  return true;
}

export function removeBookmark(filePath, line) {
  const bookmarks = loadBookmarks();
  const absPath = path.resolve(filePath);
  
  if (bookmarks[absPath]) {
    bookmarks[absPath] = bookmarks[absPath].filter(b => b.line !== line);
    
    if (bookmarks[absPath].length === 0) {
      delete bookmarks[absPath];
    }
    
    saveBookmarks(bookmarks);
    return true;
  }
  
  return false;
}

export function getBookmarksForFile(filePath) {
  const bookmarks = loadBookmarks();
  const absPath = path.resolve(filePath);
  return bookmarks[absPath] || [];
}

export function getAllBookmarks() {
  return loadBookmarks();
}

export function hasBookmark(filePath, line) {
  const bookmarks = getBookmarksForFile(filePath);
  return bookmarks.some(b => b.line === line);
}

export function getNextBookmark(filePath, currentLine) {
  const bookmarks = getBookmarksForFile(filePath);
  if (bookmarks.length === 0) return null;
  
  const next = bookmarks.find(b => b.line > currentLine);
  return next || bookmarks[0];
}

export function getPreviousBookmark(filePath, currentLine) {
  const bookmarks = getBookmarksForFile(filePath);
  if (bookmarks.length === 0) return null;
  
  const prev = [...bookmarks].reverse().find(b => b.line < currentLine);
  return prev || bookmarks[bookmarks.length - 1];
}

export function clearBookmarksForFile(filePath) {
  const bookmarks = loadBookmarks();
  const absPath = path.resolve(filePath);
  
  if (bookmarks[absPath]) {
    delete bookmarks[absPath];
    saveBookmarks(bookmarks);
    return true;
  }
  
  return false;
}

export function clearAllBookmarks() {
  saveBookmarks({});
  return true;
}
