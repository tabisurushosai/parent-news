# Completed Implementation Checklist - Parent News

SPEC.md v1_0 に基づく実装済みタスクの記録。

## Phase 1: スケルトン
- [x] T001: manifest.json (Manifest V3、newtab_override設定)
- [x] T002: icons/ 用意(新聞アイコン) (ffmpegでプレースホルダ作成)
- [x] T003: newtab/newtab.html で「今日の保護者ニュース」枠だけ表示

## Phase 2: RSS収集
- [x] T004: lib/feeds.js でRSSフィードリスト(5サイト)
- [x] T005: background/service_worker.js で1時間ごとにfeed取得
- [x] T006: 取得した記事を chrome.storage.local に保存
- [x] T007: 重複排除(URLベース)

## Phase 3: AI要約
- [x] T008: lib/ai.js で Gemini API クライアント
- [x] T009: 各記事を150字に要約(タイトル + 本文先頭)
- [x] T010: 要約結果をキャッシュ(再要約しない)
- [x] T011: カテゴリ自動分類(プロンプトで「不登校/発達/学校政策/家庭教育/助成金/その他」のいずれかを返させる)

## Phase 4: 新しいタブUI
- [x] T012: 要約カードのUI(タイトル + 3行要約 + ソース + 日付)
- [x] T013: カテゴリタブ切替
- [x] T014: お気に入りボタン
- [x] T015: 既読/未読の管理

## Phase 5: 検索
- [x] T016: キーワード検索バー
- [x] T017: 検索結果をハイライト表示

## Phase 6: 助成金スコープ
- [x] T018: 文部科学省の補助金一覧ページをパース
- [x] T019: 5自治体程度の教育委員会サイトを手動でリストに追加(URLとパース方法)
- [x] T020: 助成金カード表示(タイトル/締切/対象/金額)

## Phase 7: オプション画面
- [x] T021: お気に入りキーワード設定
- [x] T022: 表示するカテゴリのON/OFF
- [x] T023: APIキー入力(Gemini)

## Phase 8: 週次ダイジェスト
- [x] T024: 毎週月曜にその週のトップ記事をまとめる
- [x] T025: ダイジェストページ追加

## Phase 9: 仕上げ
- [x] T026: ダークモード対応
- [x] T027: モバイル幅対応(iPad/Chrome OS)
- [x] T028: README完成
- [x] T029: lib/storage.js の markAsRead バグ修正 (saveSettings -> saveArticles)
- [x] T030: background/service_worker.js で助成金情報(締切/対象/金額)を抽出・保存するように修正
- [x] T031: 未要約の記事が後から要約されるように background/service_worker.js のロジックを改善
- [x] T032: 設定画面に「今すぐニュースを更新」ボタンを追加し、手動実行可能にする
