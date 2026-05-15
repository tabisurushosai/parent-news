import { storage } from '../lib/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 日付の表示
    const dateElement = document.getElementById('current-date');
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    dateElement.textContent = new Date().toLocaleDateString('ja-JP', options);

    const newsContainer = document.getElementById('news-container');
    const categoryTabs = document.getElementById('category-tabs');
    const searchInput = document.getElementById('search-input');
    let allArticles = [];
    let currentCategory = 'all';
    let currentSearchQuery = '';
    let settings = {};

    // テキストをハイライトする関数
    function highlightText(text, query) {
        if (!query || !text) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark class="highlight">$1</mark>');
    }

    // 記事を表示する関数
    function displayArticles(articles, category, query = '') {
        // 表示をクリア
        newsContainer.innerHTML = '';

        let filteredArticles;
        
        // カテゴリフィルタ
        if (category === 'all') {
            // 設定で有効なカテゴリのみ表示（または「その他」扱い）
            filteredArticles = articles.filter(article => {
                const categoryEnabled = settings.categories && settings.categories[article.category] !== false;
                return categoryEnabled;
            });
        } else if (category === 'お気に入り') {
            filteredArticles = articles.filter(article => article.isFavorite);
        } else {
            filteredArticles = articles.filter(article => article.category === category);
        }

        // 検索フィルタ
        if (query) {
            const lowerQuery = query.toLowerCase();
            filteredArticles = filteredArticles.filter(article => 
                (article.title && article.title.toLowerCase().includes(lowerQuery)) ||
                (article.summary && article.summary.toLowerCase().includes(lowerQuery)) ||
                (article.description && article.description.toLowerCase().includes(lowerQuery))
            );
        }

        if (filteredArticles.length === 0) {
            const message = query 
                ? `「${query}」に一致するニュースはありません。`
                : `「${category}」のニュースはありません。`;
            newsContainer.innerHTML = `<div class="loading">${message}</div>`;
            return;
        }

        filteredArticles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'news-card';
            if (article.category === '助成金') card.classList.add('grant-card');
            if (article.isFavorite) card.classList.add('favorite');
            if (article.isRead) card.classList.add('is-read');

            const formattedDate = formatDate(article.pubDate || article.fetchedAt);
            
            const displayTitle = highlightText(article.title, query);
            const displaySummary = highlightText(article.summary || article.description || '要約を作成中...', query);

            let grantInfoHtml = '';
            if (article.category === '助成金' && (article.deadline || article.target || article.amount)) {
                grantInfoHtml = `
                    <div class="grant-info">
                        ${article.deadline ? `<div class="grant-field"><span class="label">締切:</span> ${article.deadline}</div>` : ''}
                        ${article.target ? `<div class="grant-field"><span class="label">対象:</span> ${article.target}</div>` : ''}
                        ${article.amount ? `<div class="grant-field"><span class="label">金額:</span> ${article.amount}</div>` : ''}
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="card-header">
                    <h2><a href="${article.link}" target="_blank" class="news-link" data-link="${article.link}">${displayTitle}</a></h2>
                    <button class="fav-btn" data-link="${article.link}" title="お気に入りに追加/削除">
                        ${article.isFavorite ? '★' : '☆'}
                    </button>
                </div>
                <div class="news-summary">${displaySummary}</div>
                ${grantInfoHtml}
                <div class="news-meta">
                    <div>
                        <span class="news-source">${article.source || '不明なソース'}</span>
                        <span class="news-category category-${article.category || 'other'}">${article.category || 'その他'}</span>
                    </div>
                    <span class="news-date">${formattedDate}</span>
                </div>
            `;
            newsContainer.appendChild(card);
        });
    }

    // 週次まとめを表示する関数
    async function displayWeeklyDigests() {
        newsContainer.innerHTML = '';
        const digests = await storage.getWeeklyDigests();

        if (digests.length === 0) {
            newsContainer.innerHTML = '<div class="loading">週次まとめがまだありません。月曜日の朝に自動作成されます。</div>';
            return;
        }

        digests.forEach(digest => {
            const card = document.createElement('div');
            card.className = 'news-card digest-card';
            
            const articlesHtml = (digest.topArticles || []).map(a => 
                `<li><a href="${a.link}" target="_blank">${a.title}</a> <span class="digest-source">(${a.source})</span></li>`
            ).join('');

            card.innerHTML = `
                <div class="card-header">
                    <h2>${digest.weekId} 週のまとめ</h2>
                </div>
                <div class="news-summary">${digest.summary.replace(/\n/g, '<br>')}</div>
                <div class="digest-articles">
                    <h3>紹介された主な記事</h3>
                    <ul>${articlesHtml}</ul>
                </div>
            `;
            newsContainer.appendChild(card);
        });
    }

    // 検索入力のイベントリスナー
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value.trim();
        if (currentCategory === 'weekly') return;
        displayArticles(allArticles, currentCategory, currentSearchQuery);
    });

    // イベントリスナー（委譲）
    newsContainer.addEventListener('click', async (e) => {
        // お気に入りボタン
        if (e.target.classList.contains('fav-btn')) {
            const link = e.target.getAttribute('data-link');
            const updatedArticle = await storage.toggleFavorite(link);
            
            // ローカルデータを更新
            const index = allArticles.findIndex(a => a.link === link);
            if (index !== -1) {
                allArticles[index] = updatedArticle;
            }

            // 現在のカテゴリがお気に入りなら、再描画
            if (currentCategory === 'お気に入り') {
                displayArticles(allArticles, currentCategory, currentSearchQuery);
            } else {
                // ボタンの表示だけ切り替え
                e.target.textContent = updatedArticle.isFavorite ? '★' : '☆';
                const card = e.target.closest('.news-card');
                if (updatedArticle.isFavorite) {
                    card.classList.add('favorite');
                } else {
                    card.classList.remove('favorite');
                }
            }
        }
        
        // 記事リンク（既読管理）
        if (e.target.classList.contains('news-link')) {
            const link = e.target.getAttribute('data-link');
            const updatedArticle = await storage.markAsRead(link);
            
            // ローカルデータを更新
            const index = allArticles.findIndex(a => a.link === link);
            if (index !== -1) {
                allArticles[index] = updatedArticle;
            }

            // カードに既読クラスを追加
            const card = e.target.closest('.news-card');
            card.classList.add('is-read');
        }
    });

    // タブクリックのイベントリスナー
    categoryTabs.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-btn')) {
            // アクティブなタブを更新
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            currentCategory = e.target.getAttribute('data-category');
            if (currentCategory === 'weekly') {
                searchInput.style.display = 'none';
                displayWeeklyDigests();
            } else {
                searchInput.style.display = 'block';
                displayArticles(allArticles, currentCategory, currentSearchQuery);
            }
        }
    });

    try {
        // 設定の読み込み
        settings = await storage.getSettings();

        // 無効なカテゴリのタブを非表示にする
        if (settings.categories) {
            document.querySelectorAll('.tab-btn[data-category]').forEach(btn => {
                const category = btn.getAttribute('data-category');
                if (category !== 'all' && category !== 'お気に入り') {
                    if (settings.categories[category] === false) {
                        btn.style.display = 'none';
                    }
                }
            });
        }

        allArticles = await storage.getArticles();
        
        if (allArticles.length === 0) {
            newsContainer.innerHTML = '<div class="loading">ニュースがまだありません。しばらくしてから再度ご確認ください。</div>';
            return;
        }

        displayArticles(allArticles, currentCategory, currentSearchQuery);

    } catch (error) {
        console.error('Failed to load data:', error);
        newsContainer.innerHTML = '<div class="loading">データの読み込みに失敗しました。</div>';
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
