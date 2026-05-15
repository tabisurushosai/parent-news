/**
 * Gemini API Client for Parent News
 */

export const ai = {
  /**
   * Get the Gemini API key from local storage
   * @returns {Promise<string|null>}
   */
  async getApiKey() {
    const result = await chrome.storage.local.get('gemini_api_key');
    return result.gemini_api_key || null;
  },

  /**
   * Summarize an article and categorize it
   * @param {Object} article - { title, description }
   * @returns {Promise<{summary: string, category: string}>}
   */
  async summarizeArticle(article) {
    const prompt = `
以下のニュース記事を要約し、指定されたカテゴリに分類してください。

記事タイトル: ${article.title}
記事本文(一部): ${article.description}

【要約ルール】
- 150文字以内で要約してください。
- 重要なポイントを3つ（各行の先頭に「・」を付ける）で記述してください。

【カテゴリ分類ルール】
- 以下のいずれか1つに分類してください。
「不登校」「発達」「学校政策」「家庭教育」「助成金」「その他」

【出力形式】
JSON形式で出力してください。
{
  "summary": "要約内容",
  "category": "カテゴリ名"
}
`;

    const responseText = await this.generate(prompt);
    
    try {
      // Find JSON block if Gemini returns extra text
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('Could not find JSON in response');
    } catch (error) {
      console.error('Failed to parse AI response:', responseText);
      return {
        summary: article.description.slice(0, 150),
        category: 'その他'
      };
    }
  },

  /**
   * Generic method to call Gemini API
   * @param {string} prompt - The prompt to send
   * @param {string} model - The model to use (default: gemini-1.5-flash)
   * @returns {Promise<string>} - The generated text
   */
  async generate(prompt, model = 'gemini-1.5-flash') {
    const apiKey = await this.getApiKey();
    if (!apiKey) {
      throw new Error('Gemini APIキーが設定されていません。オプション画面で設定してください。');
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        const message = errorData.error?.message || response.statusText;
        throw new Error(`Gemini API Error: ${message}`);
      }

      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('Gemini API: No candidates returned');
      }

      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('AI generate error:', error);
      throw error;
    }
  }
};
