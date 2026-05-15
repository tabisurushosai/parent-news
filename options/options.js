import { storage } from '../lib/storage.js';

async function loadSettings() {
  const settings = await storage.getSettings();
  document.getElementById('favorite-keywords').value = settings.favoriteKeywords.join(', ');
  document.getElementById('api-key').value = settings.geminiApiKey || '';

  const categoryList = document.getElementById('category-list');
  categoryList.innerHTML = '';
  
  for (const [category, enabled] of Object.entries(settings.categories)) {
    const label = document.createElement('label');
    label.className = 'category-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'category';
    checkbox.value = category;
    checkbox.checked = enabled;
    
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(' ' + category));
    categoryList.appendChild(label);
  }
}

async function saveSettings() {
  const keywordsText = document.getElementById('favorite-keywords').value;
  const favoriteKeywords = keywordsText.split(',')
    .map(k => k.trim())
    .filter(k => k.length > 0);

  const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
  const categories = {};
  categoryCheckboxes.forEach(cb => {
    categories[cb.value] = cb.checked;
  });

  const settings = await storage.getSettings();
  settings.favoriteKeywords = favoriteKeywords;
  settings.categories = categories;
  settings.geminiApiKey = document.getElementById('api-key').value.trim();

  await storage.saveSettings(settings);

  const status = document.getElementById('status');
  status.textContent = '保存しました';
  setTimeout(() => {
    status.textContent = '';
  }, 2000);
}

async function manualUpdate() {
  const updateStatus = document.getElementById('update-status');
  const updateBtn = document.getElementById('update-now-button');
  
  updateBtn.disabled = true;
  updateStatus.textContent = '更新中... (数十秒かかる場合があります)';
  
  try {
    // backgroundにメッセージを送信
    chrome.runtime.sendMessage({ action: 'FETCH_FEEDS_NOW' }, (response) => {
      if (chrome.runtime.lastError) {
        updateStatus.textContent = 'エラー: ' + chrome.runtime.lastError.message;
      } else if (response && response.success) {
        updateStatus.textContent = '更新完了！';
      } else {
        updateStatus.textContent = '更新に失敗しました。';
      }
      updateBtn.disabled = false;
    });
  } catch (error) {
    updateStatus.textContent = 'エラーが発生しました。';
    updateBtn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', loadSettings);
document.getElementById('save-button').addEventListener('click', saveSettings);
document.getElementById('update-now-button').addEventListener('click', manualUpdate);
