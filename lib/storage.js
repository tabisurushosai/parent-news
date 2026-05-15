export const storage = {
  async getArticles() {
    const result = await chrome.storage.local.get('articles');
    return result.articles || [];
  },
  async saveArticles(articles) {
    await chrome.storage.local.set({ articles });
  },
  async addArticles(newArticles) {
    const currentArticles = await this.getArticles();
    const existingLinks = new Set(currentArticles.map(a => a.link));
    
    // Only add articles with unique links
    const uniqueNewArticles = newArticles.filter(a => a.link && !existingLinks.has(a.link));
    
    if (uniqueNewArticles.length === 0) return;

    // Prepend new articles and limit total count to 1000
    const updatedArticles = [...uniqueNewArticles, ...currentArticles].slice(0, 1000);
    await this.saveArticles(updatedArticles);
  },
  async toggleFavorite(link) {
    const articles = await this.getArticles();
    const updatedArticles = articles.map(article => {
      if (article.link === link) {
        return { ...article, isFavorite: !article.isFavorite };
      }
      return article;
    });
    await this.saveArticles(updatedArticles);
    return updatedArticles.find(a => a.link === link);
  },
  async markAsRead(link) {
    const articles = await this.getArticles();
    const updatedArticles = articles.map(article => {
      if (article.link === link && !article.isRead) {
        return { ...article, isRead: true };
      }
      return article;
    });
    await this.saveArticles(updatedArticles);
    return updatedArticles.find(a => a.link === link);
    },

    async getWeeklyDigests() {
    const result = await chrome.storage.local.get('weeklyDigests');
    return result.weeklyDigests || [];
    },
    async saveWeeklyDigest(digest) {
    const digests = await this.getWeeklyDigests();
    // Use the week identifier (e.g., "2024-W15") to avoid duplicates
    const existingIndex = digests.findIndex(d => d.weekId === digest.weekId);
    let updatedDigests;
    if (existingIndex >= 0) {
      updatedDigests = [...digests];
      updatedDigests[existingIndex] = digest;
    } else {
      updatedDigests = [digest, ...digests].slice(0, 52); // Keep one year of digests
    }
    await chrome.storage.local.set({ weeklyDigests: updatedDigests });
    },
    async getSettings() {
    const result = await chrome.storage.local.get('settings');
    const defaultSettings = {
      favoriteKeywords: [],
      categories: {
        '不登校': true,
        '発達': true,
        '学校政策': true,
        '家庭教育': true,
        '助成金': true,
        'その他': true
      },
      geminiApiKey: ''
    };
    return result.settings || defaultSettings;
  },
  async saveSettings(settings) {
    await chrome.storage.local.set({ settings });
  }
};
