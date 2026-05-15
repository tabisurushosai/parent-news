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
