import { useInput } from 'ink';

export function useKeyboard({ onQuit, onMoveCursor, onScroll, onSwitchTab, onCloseTab, onOpenCommand, onOpenSearch, onToggleBookmark, onShowBookmarks, onNextBookmark, onPrevBookmark }) {
  useInput((input, key) => {
    if (input === ':') {
      onOpenCommand?.();
      return;
    }

    if ((key.ctrl && input === 'f') || input === '/') {
      onOpenSearch?.();
      return;
    }

    if (input === 'q' || (key.ctrl && input === 'c')) {
      onQuit?.();
      return;
    }

    if (key.upArrow) {
      onMoveCursor?.('up');
      return;
    }
    if (key.downArrow) {
      onMoveCursor?.('down');
      return;
    }
    if (key.leftArrow) {
      onMoveCursor?.('left');
      return;
    }
    if (key.rightArrow) {
      onMoveCursor?.('right');
      return;
    }

    if (input === 'k') {
      onMoveCursor?.('up');
      return;
    }
    if (input === 'j') {
      onMoveCursor?.('down');
      return;
    }
    if (input === 'h') {
      onMoveCursor?.('left');
      return;
    }
    if (input === 'l') {
      onMoveCursor?.('right');
      return;
    }

    if (key.pageUp) {
      onScroll?.('pageUp');
      return;
    }
    if (key.pageDown) {
      onScroll?.('pageDown');
      return;
    }

    if (key.ctrl && input === 'u') {
      onScroll?.('halfPageUp');
      return;
    }
    if (key.ctrl && input === 'd') {
      onScroll?.('halfPageDown');
      return;
    }

    if (key.ctrl && input === 'a') {
      onMoveCursor?.('home');
      return;
    }
    if (key.ctrl && input === 'e') {
      onMoveCursor?.('end');
      return;
    }

    if (input >= '1' && input <= '9') {
      const tabIndex = parseInt(input) - 1;
      onSwitchTab?.(tabIndex);
      return;
    }

    if (key.ctrl && input === 'n') {
      onSwitchTab?.('next');
      return;
    }
    if (key.ctrl && input === 'p') {
      onSwitchTab?.('prev');
      return;
    }

    if (key.ctrl && input === 'w') {
      onCloseTab?.();
      return;
    }

    if (input === 'm') {
      onToggleBookmark?.();
      return;
    }
    if (input === 'B') {
      onShowBookmarks?.();
      return;
    }
    if (key.ctrl && input === 'j') {
      onNextBookmark?.();
      return;
    }
    if (key.ctrl && input === 'k') {
      onPrevBookmark?.();
      return;
    }
  });
}
