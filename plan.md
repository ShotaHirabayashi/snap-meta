# SnapMeta - OGPメタタグジェネレーター & プレビューツール

## 概要

WebサイトのOGP（Open Graph Protocol）メタタグとSNSシェアカードをビジュアルプレビュー付きで生成できるツール。Twitter/X、Facebook、LinkedIn、Slackなど主要プラットフォームの表示を事前に確認でき、コードをワンクリックコピーできる。生成したメタタグはテンプレートとして保存でき、他のユーザーも公開テンプレートを閲覧・利用可能。

## ターゲットユーザー

- Webサイト・ブログの開発者
- マーケター（SNSシェア最適化）
- フリーランスのWeb制作者
- SEO担当者

## 収益化戦略

- **広告収入**: Google AdSense（開発者ツールは高CPM）
- **将来的な課金**: Pro版でバッチ生成、カスタムOGP画像生成、API提供
- **SEO集客**: 「OGP ジェネレーター」「メタタグ テスト」等のキーワードで上位表示

## ページ構成

### 1. トップページ `/`
- ヒーローセクション: ツール説明 + CTAボタン
- メタタグ入力フォーム（リアルタイムプレビュー付き）
  - Basic Meta: title, description, canonical URL
  - OGP: og:title, og:description, og:image, og:url, og:type, og:site_name
  - Twitter Card: twitter:card, twitter:title, twitter:description, twitter:image, twitter:site
- **SNSプレビューパネル**（右側/下部）:
  - Twitter/Xカードプレビュー
  - Facebookシェアプレビュー
  - LinkedInシェアプレビュー
  - Slackリンクプレビュー
  - Google検索結果プレビュー
- **生成コード出力**:
  - HTMLメタタグコード（ワンクリックコピー）
  - Next.js Metadata形式
  - JSON-LD構造化データ（オプション）
- テンプレートとして保存ボタン

### 2. テンプレート一覧 `/templates`
- 公開テンプレートの一覧（カード形式）
- カテゴリフィルター: ブログ記事, LP, EC商品, ポートフォリオ, ニュース記事
- 人気順/新着順ソート
- クリックでプリセット読み込み → エディタに展開

### 3. テンプレート詳細 `/templates/[id]`
- テンプレートのプレビュー
- 「このテンプレートを使う」ボタン → エディタに展開
- 使用回数表示

### 4. URL解析 `/analyze`
- URL入力でそのページの既存OGPタグを取得・表示
- 問題点を自動検出（タイトル長すぎ、画像なし等）
- 改善提案を表示
- ※Server-side fetchでCORS回避

## API設計

### `POST /api/templates`
- テンプレートを保存
- Body: `{ name, category, metaTags: { title, description, ogTitle, ogDescription, ogImage, ogUrl, ogType, ogSiteName, twitterCard, twitterTitle, twitterDescription, twitterImage, twitterSite } }`
- Response: `{ id, slug, createdAt }`

### `GET /api/templates`
- テンプレート一覧取得
- Query: `?category=blog&sort=popular&page=1&limit=20`
- Response: `{ templates: [...], total, page, totalPages }`

### `GET /api/templates/[id]`
- テンプレート詳細取得 + 使用回数インクリメント

### `POST /api/analyze`
- URL解析API
- Body: `{ url: string }`
- Server-sideでfetchし、cheerioでHTML解析
- Response: `{ metaTags: {...}, issues: [...], suggestions: [...] }`

### `POST /api/og-image`
- OGP画像をSVG/PNGで動的生成（@vercel/og使用）
- Body: `{ title, subtitle, bgColor, textColor, fontSize }`
- 生成した画像URLを返却

## DBスキーマ (SQLite)

```sql
CREATE TABLE templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  meta_tags TEXT NOT NULL, -- JSON string
  use_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL,
  result TEXT NOT NULL, -- JSON string (extracted meta tags + issues)
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_use_count ON templates(use_count DESC);
CREATE INDEX idx_analyses_url ON analyses(url);
```

## UIデザイン

- **カラーテーマ**: ダークモード対応（デフォルトダーク）、開発者ツール感
- **レイアウト**: 左に入力フォーム、右にリアルタイムプレビュー（レスポンシブ時は上下）
- **コンポーネント**:
  - タブ切り替え: Basic / OGP / Twitter / Advanced
  - SNSプレビューカード: 各プラットフォームの実際のUI再現
  - コードブロック: シンタックスハイライト + コピーボタン
  - トースト通知: コピー完了、保存完了
- **フォント**: Inter（本文）+ JetBrains Mono（コード）

## 技術詳細

- **OGP画像生成**: `@vercel/og`（Vercel Edge Functionで動的画像生成、外部APIキー不要）
- **HTML解析**: `cheerio`（URL解析用、サーバーサイドのみ）
- **状態管理**: React useState + useReducer（軽量のためzustand等は不要）
- **コピー機能**: Clipboard API
- **slugの生成**: nanoid

## 実装優先順位

### Day 1（コア機能）
1. Next.js + Tailwind セットアップ
2. メタタグ入力フォーム
3. SNSプレビューコンポーネント（Twitter, Facebook, Google）
4. HTMLコード生成 + コピー機能
5. SQLiteセットアップ + テンプレートCRUD API

### Day 2（追加機能 + 仕上げ）
1. URL解析機能（/analyze）
2. テンプレート一覧ページ
3. OGP画像動的生成API
4. ダークモード対応
5. レスポンシブデザイン調整
6. SEO最適化（self-hosting OGP、sitemap）
7. Vercelデプロイ

## SEOキーワード戦略
- 「OGP ジェネレーター」
- 「メタタグ テスト ツール」
- 「Twitterカード プレビュー」
- 「OGP 確認 ツール」
- 「meta tag generator」
- 「open graph preview"
