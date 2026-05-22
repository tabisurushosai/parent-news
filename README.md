# Parent News (保護者向けニュース要約・収集ツール)

教育・発達・不登校関連のニュースをAIが要約して届けるChrome拡張機能です。
忙しい保護者のために、重要な情報を「3行ポイント」で効率的に伝えます。

## 特徴

- **AI要約**: Gemini APIを使用して、ニュース記事を150文字以内に要約。
- **カテゴリ自動分類**: 不登校、発達、学校政策、家庭教育、助成金などに自動で分類。
- **助成金スコープ**: 教育委員会等のサイトから助成金情報を抽出。
- **新しいタブでの表示**: 新しいタブを開くたびに最新のニュースをチェック。
- **レスポンシブデザイン**: iPadやモバイル幅、ダークモードにも対応。

## インストール方法

1. このリポジトリをダウンロードまたはクローンします。
2. Chromeブラウザで `chrome://extensions/` を開きます。
3. 右上の「デベロッパー モード」をオンにします。
4. 「パッケージ化されていない拡張機能を読み込む」をクリックし、このプロジェクトのディレクトリを選択します。

## 設定

1. 拡張機能のオプション画面を開きます。
2. Gemini APIキーを入力して保存してください。
3. 必要に応じて、お気に入りキーワードや表示カテゴリをカスタマイズしてください。

## 技術構成

- **形式**: Chrome Extension Manifest V3
- **言語**: Vanilla JavaScript, HTML, CSS
- **AI**: Google Gemini API (Google AI SDK)
- **データソース**: RSS Feed, Web Scraping
- **ストレージ**: `chrome.storage.local`

## 公開情報

- **公式リポジトリ**: https://github.com/tabisurushosai/parent-news
- **プライバシーポリシー**: https://github.com/tabisurushosai/parent-news/blob/main/legal/PRIVACY.md

## ライセンス

MIT License
