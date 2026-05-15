import { storage } from '../lib/storage.js';

async function loadSettings() {
  const settings = await storage.getSettings();
  document.getElementById('favorite-keywords').value = settings.favoriteKeywords.join(', ');
}

async function saveSettings() {
  const keywordsText = document.getElementById('favorite-keywords').value;
  const favoriteKeywords = keywordsText.split(',')
    .map(k => k.trim())
    .filter(k => k.length > 0);

  const settings = await storage.getSettings();
  settings.favoriteKeywords = favoriteKeywords;

  await storage.saveSettings(settings);

  const status = document.getElementById('status');
  status.textContent = '保存しました';
  setTimeout(() => {
    status.textContent = '';
  }, 2000);
}

document.addEventListener('DOMContentLoaded', loadSettings);
document.getElementById('save-button').addEventListener('click', saveSettings);
