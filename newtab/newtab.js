import { storage } from '../lib/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 日付の表示
    const dateElement = document.getElementById('current-date');
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    dateElement.textContent = new Date().toLocaleDateString('ja-JP', options);

    const newsContainer = document.getElementById('news-container');

    try {
        const articles = await storage.getArticles();
        
        if (articles.length === 0) {
            newsContainer.innerHTML = '<div class="loading">ニュースがまだありません。しばらくしてから再度ご確認ください。</div>';
            return;
        }

        // 表示をクリア
        newsContainer.innerHTML = '';

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'news-card';

            const formattedDate = formatDate(article.pubDate || article.fetchedAt);
            
            card.innerHTML = `
                <h2><a href="${article.link}" target="_blank">${article.title}</a></h2>
                <div class="news-summary">${article.summary || article.description || '要約を作成中...'}</div>
                <div class="news-meta">
                    <div>
                        <span class="news-source">${article.source || '不明なソース'}</span>
                        <span class="news-category">${article.category || 'その他'}</span>
                    </div>
                    <span class="news-date">${formattedDate}</span>
                </div>
            `;
            newsContainer.appendChild(card);
        });

    } catch (error) {
        console.error('Failed to load articles:', error);
        newsContainer.innerHTML = '<div class="loading">ニュースの読み込みに失敗しました。</div>';
    }
});

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
    } catch (e) {
        return dateString;
    }
}
