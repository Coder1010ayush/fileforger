# 📁 FileForge TUI

A high-performance, terminal-based file viewer and editor with multi-format support, built with Node.js and React Ink.

![FileForge TUI](https://img.shields.io/badge/version-1.0.0-blue) ![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green) ![License](https://img.shields.io/badge/license-MIT-yellow)

## ✨ Features

### 🎯 Core Features
- **Multi-tab interface** — Open and switch between multiple files
- **Keyboard-first navigation** — Vim-style and arrow key support
- **Slash command system** — Quick access to all features with autocomplete
- **File explorer** — Browse and select files with multi-select support
- **Search with highlighting** — Find and navigate through search matches
- **Bookmarks** — Mark and jump to important lines
- **Recent files** — Quick access to recently opened files
- **File watcher** — Auto-reload when files change externally
- **Clipboard integration** — Copy cells, rows, columns, and values

### 📊 Format-Specific Viewers
- **JSON** — Tree view with collapsible nodes and color coding
- **CSV/TSV** — Responsive table with auto-sized columns
- **Markdown** — Rendered preview with styled headers, lists, and code blocks
- **Code files** — Syntax highlighting for 50+ programming languages
- **Plain text** — Line numbers and smooth scrolling

### 🎨 Syntax Highlighting
Supports 50+ languages including:
- JavaScript, TypeScript, Python, Java, C/C++
- Go, Rust, Ruby, PHP, Swift, Kotlin
- HTML, CSS, SQL, YAML, JSON, XML
- And many more...

## 🚀 Installation

```bash
# Clone the repository
git clone https://github.com/Coder1010ayush/fileforger.git
cd fileforge

# Install dependencies
npm install

# Make the CLI executable
chmod +x bin/fileforge.js

# (Optional) Link globally
npm link
```

## 📖 Usage

### Open files directly
```bash
node bin/fileforge.js path/to/file.json
node bin/fileforge.js file1.csv file2.js
```

### Open without arguments
```bash
node bin/fileforge.js
```
Then use `/explore` to browse files or `/recent` to open recent files.

### If linked globally
```bash
fileforge path/to/file.json
```

## ⌨️ Keyboard Shortcuts

### Navigation
| Key | Action |
|-----|--------|
| `↑ ↓ ← →` | Move cursor |
| `h j k l` | Move cursor (vim-style) |
| `PgUp / PgDn` | Scroll one page |
| `Ctrl+U / Ctrl+D` | Scroll half page |
| `Ctrl+A / Ctrl+E` | Go to start / end of file |
| `g / G` | Jump to first / last (in panels) |

### Tabs
| Key | Action |
|-----|--------|
| `1-9` | Switch to tab 1-9 |
| `Ctrl+N / Ctrl+P` | Next / previous tab |
| `Ctrl+W` | Close current tab |

### Search
| Key | Action |
|-----|--------|
| `Ctrl+F` or `/` | Open search |
| `Enter` | Next match |
| `Shift+Enter` | Previous match |
| `Esc` | Close search |

### Bookmarks
| Key | Action |
|-----|--------|
| `m` | Toggle bookmark at current line |
| `B` | Toggle bookmarks panel |
| `Ctrl+J` | Jump to next bookmark |
| `Ctrl+K` | Jump to previous bookmark |

### General
| Key | Action |
|-----|--------|
| `:` | Open command palette |
| `q` or `Ctrl+C` | Quit |

## 🔧 Slash Commands

Press `:` to open the command palette, then type any command:

| Command | Description |
|---------|-------------|
| `/explore` | Open file explorer |
| `/open <path>` | Open file by path |
| `/close` | Close current tab |
| `/clear` | Close all tabs |
| `/next` | Switch to next tab |
| `/prev` | Switch to previous tab |
| `/goto <line>` | Jump to specific line |
| `/top` | Go to top of file |
| `/bottom` | Go to bottom of file |
| `/info` | Show file information |
| `/refresh` | Reload file from disk |
| `/bookmarks` | Toggle bookmarks panel |
| `/bookmark-add [name]` | Add bookmark at current line |
| `/bookmark-remove` | Remove bookmark at current line |
| `/bookmark-next` | Jump to next bookmark |
| `/bookmark-prev` | Jump to previous bookmark |
| `/recent` | Show recent files |
| `/recent-clear` | Clear recent files list |
| `/help` | Show help screen |
| `/quit` | Exit FileForge |

## 📋 Format-Specific Controls

### JSON Viewer
| Key | Action |
|-----|--------|
| `↑ ↓` | Navigate nodes |
| `Enter / Space` | Expand/collapse node |
| `c` | Copy value to clipboard |
| `p` | Copy JSON path |
| `e` | Expand all nodes |
| `E` | Collapse all nodes |

### CSV Viewer
| Key | Action |
|-----|--------|
| `↑ ↓ ← →` | Navigate cells |
| `c` | Copy cell value |
| `r` | Copy entire row |
| `C` | Copy entire column |
| `t` | Toggle raw view |
| `Ctrl+H / Ctrl+L` | Scroll horizontally |

## 🏗️ Project Structure

```
fileforge/
├── bin/
│   └── fileforge.js          # CLI entry point
├── src/
│   ├── app.js                # Main application
│   ├── components/
│   │   ├── TabBar.js         # Tab bar component
│   │   ├── StatusBar.js      # Status bar component
│   │   ├── Viewer.js         # Plain text viewer
│   │   ├── CodeViewer.js     # Syntax-highlighted code viewer
│   │   ├── JSONViewer.js     # JSON tree viewer
│   │   ├── CSVViewer.js      # CSV table viewer
│   │   ├── MarkdownViewer.js # Markdown renderer
│   │   ├── FileExplorer.js   # File browser
│   │   ├── CommandPalette.js # Command input with autocomplete
│   │   ├── SearchBar.js      # Search interface
│   │   ├── BookmarksPanel.js # Bookmarks list
│   │   ├── RecentFilesPanel.js # Recent files list
│   │   └── HelpScreen.js     # Help display
│   ├── hooks/
│   │   ├── useKeyboard.js    # Keyboard input handler
│   │   └── useCommands.js    # Slash command handler
│   └── utils/
│       ├── syntaxHighlighter.js # Syntax highlighting engine
│       ├── bookmarks.js      # Bookmark persistence
│       ├── recentFiles.js    # Recent files tracking
│       ├── fileWatcher.js    # File change detection
│       └── clipboard.js      # Clipboard integration
├── test/
│   └── sample.json           # Test file
├── package.json
└── .gitignore
```

## 🛠️ Tech Stack

- **Runtime:** Node.js (ESM, ≥18)
- **TUI Framework:** React + Ink
- **Syntax Highlighting:** highlight.js
- **CSV Parsing:** csv-parse
- **Markdown:** marked
- **Clipboard:** clipboardy

## 📝 Requirements

- Node.js >= 18.0.0
- Terminal with UTF-8 support
- Minimum terminal size: 80×24

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

MIT © [Ayush](https://github.com/Coder1010ayush)

## 🙏 Acknowledgments

Built with:
- [Ink](https://github.com/vadimdemedes/ink) — React for CLI
- [highlight.js](https://highlightjs.org/) — Syntax highlighting
- [csv-parse](https://csv.js.org/parse/) — CSV parsing
- [marked](https://marked.js.org/) — Markdown parsing
- [clipboardy](https://github.com/sindresorhus/clipboardy) — Clipboard access
