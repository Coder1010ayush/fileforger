import fs from 'fs';
import path from 'path';
import os from 'os';

const RECENT_FILES_PATH = path.join(os.homedir(), '.fileforge-recent.json');
const MAX_RECENT_FILES = 50;

export function loadRecentFiles() {
  try {
    if (fs.existsSync(RECENT_FILES_PATH)) {
      const data = fs.readFileSync(RECENT_FILES_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load recent files:', error);
  }
  return [];
}

export function saveRecentFiles(files) {
  try {
    fs.writeFileSync(RECENT_FILES_PATH, JSON.stringify(files, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save recent files:', error);
  }
}

export function addRecentFile(filePath) {
  const files = loadRecentFiles();
  const absPath = path.resolve(filePath);
  
  const filtered = files.filter(f => f.path !== absPath);
  
  const newFile = {
    path: absPath,
    name: path.basename(absPath),
    timestamp: Date.now()
  };
  
  filtered.unshift(newFile);
  const trimmed = filtered.slice(0, MAX_RECENT_FILES);
  
  saveRecentFiles(trimmed);
  return trimmed;
}

export function removeRecentFile(filePath) {
  const files = loadRecentFiles();
  const absPath = path.resolve(filePath);
  const filtered = files.filter(f => f.path !== absPath);
  saveRecentFiles(filtered);
  return filtered;
}

export function clearRecentFiles() {
  saveRecentFiles([]);
  return [];
}

export function getRecentFiles() {
  return loadRecentFiles();
}
