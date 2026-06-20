import hljs from 'highlight.js';

const EXTENSION_MAP = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.py': 'python',
  '.java': 'java',
  '.c': 'c',
  '.cpp': 'cpp',
  '.cc': 'cpp',
  '.cxx': 'cpp',
  '.h': 'cpp',
  '.hpp': 'cpp',
  '.cs': 'csharp',
  '.go': 'go',
  '.rs': 'rust',
  '.rb': 'ruby',
  '.php': 'php',
  '.swift': 'swift',
  '.kt': 'kotlin',
  '.kts': 'kotlin',
  '.scala': 'scala',
  '.r': 'r',
  '.R': 'r',
  '.sql': 'sql',
  '.sh': 'bash',
  '.bash': 'bash',
  '.zsh': 'bash',
  '.fish': 'bash',
  '.ps1': 'powershell',
  '.psm1': 'powershell',
  '.html': 'xml',
  '.htm': 'xml',
  '.xml': 'xml',
  '.svg': 'xml',
  '.css': 'css',
  '.scss': 'scss',
  '.sass': 'scss',
  '.less': 'less',
  '.md': 'markdown',
  '.markdown': 'markdown',
  '.dockerfile': 'dockerfile',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.toml': 'ini',
  '.ini': 'ini',
  '.conf': 'ini',
  '.json': 'json',
  '.lua': 'lua',
  '.perl': 'perl',
  '.pl': 'perl',
  '.pm': 'perl',
  '.hs': 'haskell',
  '.elm': 'elm',
  '.clj': 'clojure',
  '.cljs': 'clojure',
  '.erl': 'erlang',
  '.ex': 'elixir',
  '.exs': 'elixir',
  '.dart': 'dart',
  '.vim': 'vim',
  '.makefile': 'makefile',
  '.cmake': 'cmake',
};

const TOKEN_COLORS = {
  'keyword': 'magenta',
  'built_in': 'cyan',
  'type': 'cyan',
  'literal': 'yellow',
  'number': 'yellow',
  'string': 'green',
  'regexp': 'green',
  'subst': 'green',
  'symbol': 'yellow',
  'class': 'cyan',
  'function': 'blue',
  'title': 'blue',
  'params': 'white',
  'comment': 'gray',
  'doctag': 'gray',
  'meta': 'magenta',
  'meta-keyword': 'magenta',
  'meta-string': 'green',
  'tag': 'blue',
  'name': 'blue',
  'attr': 'cyan',
  'attribute': 'cyan',
  'variable': 'cyan',
  'template-variable': 'cyan',
  'selector-class': 'cyan',
  'selector-id': 'blue',
  'selector-tag': 'blue',
  'selector-attr': 'cyan',
  'selector-pseudo': 'magenta',
  'addition': 'green',
  'deletion': 'red',
  'section': 'blue',
  'link': 'blue',
  'bullet': 'yellow',
  'code': 'green',
  'emphasis': 'white',
  'strong': 'white',
  'formula': 'green',
  'quote': 'green',
  'default': 'white'
};

export function getLanguageFromExtension(ext) {
  return EXTENSION_MAP[ext.toLowerCase()] || null;
}

export function isCodeFile(ext) {
  return EXTENSION_MAP.hasOwnProperty(ext.toLowerCase());
}

export function highlightCode(code, language) {
  if (!language) {
    return code.split('\n').map(line => [{ text: line, color: 'white' }]);
  }

  try {
    const result = hljs.highlight(code, { language, ignoreIllegals: true });
    return parseHighlightedHTML(result.value);
  } catch (err) {
    return code.split('\n').map(line => [{ text: line, color: 'white' }]);
  }
}

function parseHighlightedHTML(html) {
  const lines = [];
  let currentLine = [];
  let currentText = '';
  let currentClass = 'default';
  let stack = ['default'];
  
  const regex = /<span class="([^"]+)">|<\/span>|([^<]+)/g;
  let match;
  
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) {
      if (currentText) {
        currentLine.push(createToken(currentText, currentClass));
        currentText = '';
      }
      stack.push(match[1]);
      currentClass = match[1];
    } else if (match[0] === '</span>') {
      if (currentText) {
        currentLine.push(createToken(currentText, currentClass));
        currentText = '';
      }
      stack.pop();
      currentClass = stack[stack.length - 1] || 'default';
    } else if (match[2]) {
      const text = match[2];
      const parts = text.split('\n');
      for (let i = 0; i < parts.length; i++) {
        if (i > 0) {
          if (currentText) {
            currentLine.push(createToken(currentText, currentClass));
            currentText = '';
          }
          lines.push(currentLine);
          currentLine = [];
        }
        currentText += parts[i];
      }
    }
  }
  
  if (currentText) {
    currentLine.push(createToken(currentText, currentClass));
  }
  if (currentLine.length > 0 || lines.length === 0) {
    lines.push(currentLine);
  }
  
  return lines;
}

function createToken(text, className) {
  const color = TOKEN_COLORS[className] || TOKEN_COLORS['default'];
  const bold = className === 'strong' || className === 'keyword';
  const italic = className === 'emphasis' || className === 'comment';
  
  return {
    text,
    color,
    bold,
    italic,
    dimColor: className === 'comment'
  };
}

export function getSupportedLanguages() {
  return Object.keys(EXTENSION_MAP).map(ext => ({
    extension: ext,
    language: EXTENSION_MAP[ext]
  }));
}
