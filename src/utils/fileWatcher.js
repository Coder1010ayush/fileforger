import fs from 'fs';
import path from 'path';

export class FileWatcher {
  constructor() {
    this.watchers = new Map();
  }

  watch(filePath, onChange) {
    const absPath = path.resolve(filePath);
    
    if (this.watchers.has(absPath)) {
      const watcherInfo = this.watchers.get(absPath);
      watcherInfo.callbacks.add(onChange);
      return watcherInfo;
    }

    try {
      const stats = fs.statSync(absPath);
      const watcherInfo = {
        watcher: null,
        callbacks: new Set([onChange]),
        lastModified: stats.mtimeMs,
        debounceTimer: null
      };

      const watcher = fs.watch(absPath, (eventType) => {
        if (eventType === 'change') {
          if (watcherInfo.debounceTimer) {
            clearTimeout(watcherInfo.debounceTimer);
          }
          
          watcherInfo.debounceTimer = setTimeout(() => {
            try {
              const newStats = fs.statSync(absPath);
              
              if (newStats.mtimeMs !== watcherInfo.lastModified) {
                watcherInfo.lastModified = newStats.mtimeMs;
                const newContent = fs.readFileSync(absPath, 'utf-8');
                
                watcherInfo.callbacks.forEach(callback => {
                  try {
                    callback(newContent, newStats);
                  } catch (err) {
                    console.error('Error in file change callback:', err);
                  }
                });
              }
            } catch (err) {
              console.error('Error reading changed file:', err);
            }
          }, 100);
        }
      });

      watcherInfo.watcher = watcher;
      this.watchers.set(absPath, watcherInfo);

      return watcherInfo;
    } catch (error) {
      console.error('Failed to watch file:', error);
      return null;
    }
  }

  unwatch(filePath, onChange = null) {
    const absPath = path.resolve(filePath);
    
    if (!this.watchers.has(absPath)) {
      return;
    }

    const watcherInfo = this.watchers.get(absPath);

    if (onChange) {
      watcherInfo.callbacks.delete(onChange);
      
      if (watcherInfo.callbacks.size === 0) {
        this._stopWatcher(absPath, watcherInfo);
      }
    } else {
      this._stopWatcher(absPath, watcherInfo);
    }
  }

  _stopWatcher(absPath, watcherInfo) {
    if (watcherInfo.debounceTimer) {
      clearTimeout(watcherInfo.debounceTimer);
    }
    
    if (watcherInfo.watcher) {
      watcherInfo.watcher.close();
    }
    
    this.watchers.delete(absPath);
  }

  unwatchAll() {
    for (const [absPath, watcherInfo] of this.watchers.entries()) {
      this._stopWatcher(absPath, watcherInfo);
    }
  }

  isWatching(filePath) {
    const absPath = path.resolve(filePath);
    return this.watchers.has(absPath);
  }

  getWatchedFiles() {
    return Array.from(this.watchers.keys());
  }
}

export const fileWatcher = new FileWatcher();
