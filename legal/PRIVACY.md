# Privacy Policy / プライバシーポリシー

Last updated: 2026-05-23

## 日本語

**拡張機能名**: Parent News  
**開発者**: 旅する書斎 (tabisurushosai)  
**連絡先**: patvessel+legal@gmail.com

### 概要

Parent News は、保護者向けの教育・発達・不登校・助成金ニュースを Google Gemini AI で自動要約する Chrome 拡張機能です。本ポリシーは、本拡張機能が取り扱う情報の範囲と目的を明確にするものです。

### 収集する情報

本拡張機能は、利用者を特定する情報 (氏名、住所、メールアドレス、IPアドレス、年齢、その他の個人識別情報) を**一切収集しません**。

以下のデータはすべて利用者の端末内 (`chrome.storage.local`) にのみ保存され、開発者のサーバーには送信されません:

- 利用者が設定した Google Gemini API キー
- 取得した記事の URL、タイトル、配信日、取得元、カテゴリ、RSS / HTML から抽出した説明文・抜粋
- AI が生成した要約、助成金関連項目、週次まとめ
- お気に入りに登録した記事の URL とタイトル
- 既読 / 未読状態
- お気に入りキーワード、カテゴリ絞り込みの選好設定

### 外部サービスとの通信

本拡張機能は、以下の目的で外部サービスと通信します:

1. **ニュースサイトへのアクセス**: 文部科学省、各都道府県・市区町村の教育委員会公式サイト、および教育系メディア (教育新聞、朝日新聞 EduA など) から、公開されているニュース記事の URL・タイトル・説明文・抜粋を取得します。これらのリクエストは、ユーザーがブラウザを利用しているか否かに関わらず、定期的にバックグラウンドで実行されます (`chrome.alarms` による定期実行)。

2. **Google Gemini API への送信**: 取得した記事タイトル、RSS / HTML から抽出した説明文・抜粋、および週次まとめ作成時の既存要約を、利用者が設定した Google Gemini API キーを用いて Google Generative Language API (`generativelanguage.googleapis.com`) に送信し、要約を生成します。送信される情報はニュース記事に関する内容のみであり、利用者個人を特定する情報は一切含まれません。

なお、Google Gemini API の利用にあたっては、Google の[プライバシーポリシー](https://policies.google.com/privacy)および[Generative AI 追加利用規約](https://policies.google.com/terms/generative-ai)も適用されます。

### 第三者への提供

本拡張機能は、いかなる利用者データも第三者に販売または転送しません。また、信用度の評価や融資判定などの目的にも一切使用しません。

### 著作権への配慮

ニュース記事から取得した説明文・抜粋は、要約処理および要約未作成時の表示フォールバックのため、利用者の端末内に保存される場合があります。表示される情報は記事タイトル、AI 生成の要約または取得元の抜粋、助成金関連項目、取得元、日付、元記事への URL リンクであり、記事の全文転載は行いません。

### 13歳未満の利用

本拡張機能は、13歳未満の利用者から意図的にデータを収集することはありません。

### ポリシーの変更

本ポリシーは予告なく更新されることがあります。最新版は常にこのファイルで公開されます。

---

## English

**Extension Name**: Parent News  
**Developer**: Tabisurushosai (旅する書斎)  
**Contact**: patvessel+legal@gmail.com

### Overview

Parent News is a Chrome extension that uses Google Gemini AI to summarize education, child development, school refusal, and grant-related news for parents. This policy describes what data the extension handles and for what purpose.

### Data We Collect

The extension does **not collect any personally identifiable information** (name, address, email, IP address, age, etc.).

The following data is stored **only on the user's local device** (`chrome.storage.local`) and is never transmitted to the developer's servers:

- The Google Gemini API key set by the user
- Retrieved article URLs, titles, publication dates, sources, categories, and descriptions / excerpts extracted from RSS or HTML
- AI-generated summaries, grant-related fields, and weekly digests
- Bookmarked article URLs and titles
- Read / unread state
- Favorite keywords and category filter preferences

### Communication with External Services

The extension communicates with external services for the following purposes:

1. **News site access**: To retrieve publicly available news article URLs, titles, and descriptions / excerpts from MEXT, prefectural / municipal boards of education, and educational media outlets (Kyoiku Shimbun, Asahi Shimbun EduA, etc.). These requests are executed periodically in the background (via `chrome.alarms`), regardless of whether the user is actively using the browser.

2. **Google Gemini API**: Retrieved article titles, descriptions / excerpts extracted from RSS or HTML, and existing summaries used for weekly digests are sent to Google's Generative Language API (`generativelanguage.googleapis.com`) using the user's own API key to generate summaries. Only news article content is sent — no user-identifiable information is included.

Use of the Google Gemini API is also subject to [Google's Privacy Policy](https://policies.google.com/privacy) and the [Generative AI Additional Terms](https://policies.google.com/terms/generative-ai).

### Third-party Sharing

The extension does **not sell or transfer any user data to third parties**. User data is **not used for creditworthiness or lending decisions**.

### Copyright

Descriptions / excerpts retrieved from news articles may be stored on the user's local device for summary generation and as a display fallback when no AI summary is available yet. The extension displays article titles, AI-generated summaries or source excerpts, grant-related fields, sources, dates, and links to the original articles — full article reproductions are never shown.

### Children's Privacy

The extension does not knowingly collect data from users under 13.

### Policy Changes

This policy may be updated without prior notice. The latest version is always published in this file.
