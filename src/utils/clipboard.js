import clipboard from 'clipboardy';

export async function copyToClipboard(text) {
  try {
    await clipboard.write(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard:', err.message);
    return false;
  }
}

export async function readFromClipboard() {
  try {
    return await clipboard.read();
  } catch (err) {
    console.error('Failed to read from clipboard:', err.message);
    return '';
  }
}
