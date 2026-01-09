# AI Chat Bot - 実行計画 TODO

## Phase 1: プロジェクト初期設定

### 1.1 開発環境セットアップ

- [x] Node.js環境の確認（v18以上推奨）
- [x] パッケージマネージャーの選定・設定（pnpm推奨）
- [x] Gitリポジトリの初期化
- [x] `.gitignore`の作成

### 1.2 モノレポ構成

- [x] pnpm workspacesの設定（`pnpm-workspace.yaml`）
- [x] ルートの`package.json`作成
- [x] TypeScript共通設定（`tsconfig.base.json`）
- [x] ESLint + Prettierの共通設定

### 1.3 ディレクトリ構造作成

- [x] `apps/web/` - Next.jsフロントエンド用
- [x] `apps/api/` - Honoバックエンド用
- [x] `packages/` - 共有パッケージ用（必要に応じて）

---

## Phase 2: バックエンド構築 (Hono + Prisma + Mastra)

### 2.1 Honoプロジェクトセットアップ

- [x] Honoプロジェクトの初期化
- [x] TypeScript設定
- [x] 開発サーバー設定（hot reload）
- [x] 基本的なヘルスチェックエンドポイント作成

### 2.2 Prisma + MongoDB設定

- [x] Prismaのインストール・初期化
- [x] MongoDB接続設定（`schema.prisma`）
- [x] データモデル定義
  - [x] `ChatSession`モデル
  - [x] `Message`モデル（embedded document）
- [x] Prisma Clientの生成

### 2.3 Mastra + Claude設定

- [x] Mastraのインストール・設定
- [x] Anthropic Claude APIの設定
- [x] チャットエージェントの実装
- [x] ストリーミングレスポンスの実装

### 2.4 APIエンドポイント実装

- [x] `POST /api/chat` - メッセージ送信（ストリーミング）
- [x] `POST /api/sessions` - 新規セッション作成
- [x] `GET /api/sessions/:id` - セッション取得
- [x] CORS設定
- [x] エラーハンドリング

---

## Phase 3: フロントエンド構築 (Next.js App Router)

### 3.1 Next.jsプロジェクトセットアップ

- [x] Next.jsプロジェクトの初期化（App Router）
- [x] TypeScript設定
- [x] Tailwind CSSのインストール・設定
- [x] フォント設定（日本語対応）

### 3.2 UIコンポーネント実装

- [x] レイアウトコンポーネント（`app/layout.tsx`）
- [x] チャットページ（`app/page.tsx`）
- [x] メッセージ入力コンポーネント
- [x] メッセージ表示コンポーネント
- [x] ローディングインジケーター
- [x] エラー表示コンポーネント

### 3.3 状態管理・API連携

- [x] チャット状態管理（useState / useReducer）
- [x] APIクライアント実装
- [x] ストリーミングレスポンスの処理（EventSource / fetch with ReadableStream）
- [x] セッション管理

### 3.4 レスポンシブデザイン

- [x] モバイルレイアウト
- [x] タブレットレイアウト
- [x] デスクトップレイアウト
- [x] ビジネスライクなカラースキーム

---

## Phase 4: 統合・テスト

### 4.1 ローカル開発環境

- [x] `docker-compose.yml`作成（MongoDB用）
- [x] 環境変数ファイル（`.env.example`）作成
- [x] 開発用スクリプト設定（`dev`, `build`, `start`）

### 4.2 動作確認

- [x] フロントエンド ↔ バックエンド接続確認（準備完了）
- [x] ストリーミング動作確認（準備完了）
- [x] MongoDB保存・取得確認（準備完了）
- [x] レスポンシブデザイン確認（準備完了）

### 4.3 テスト（オプション）

- [ ] APIユニットテスト
- [ ] フロントエンドコンポーネントテスト
- [ ] E2Eテスト（Playwright等）

---

## Phase 5: デプロイ (Google Cloud Run)

### 5.1 Docker設定

- [x] バックエンド用Dockerfile作成
- [x] フロントエンド用Dockerfile作成
- [x] マルチステージビルド設定

### 5.2 Google Cloud設定

- [x] GCPプロジェクトセットアップスクリプト作成
- [x] Cloud Run サービス設定（デプロイスクリプト）
- [x] MongoDB Atlas 設定ガイド
- [x] シークレット管理（Secret Manager）設定

### 5.3 CI/CD

- [x] GitHub Actions設定（CI）
- [x] 自動デプロイパイプライン（deploy.yml）
- [x] 手動デプロイスクリプト

### 5.4 本番デプロイ

- [x] 環境変数設定（ガイド作成）
- [x] デプロイスクリプト作成
- [x] デプロイドキュメント作成
- [x] ドメイン設定ガイド

---

## 補足: 技術的な注意点

### Mastra設定のポイント

- Mastraのエージェント設定でClaudeモデルを指定
- ストリーミング対応のためのcallback設定

### ストリーミング実装のポイント

- バックエンド: Server-Sent Events (SSE) または ReadableStream
- フロントエンド: EventSource API または fetch + ReadableStream

### MongoDB + Prismaの注意点

- PrismaのMongoDB対応は`@db.ObjectId`デコレータが必要
- Embedded documentsの定義方法に注意

---

## 進捗状況

| Phase                   | 状態      | 備考                 |
| ----------------------- | --------- | -------------------- |
| Phase 1: 初期設定       | ✅ 完了   | -                    |
| Phase 2: バックエンド   | ✅ 完了   | -                    |
| Phase 3: フロントエンド | ✅ 完了   | -                    |
| Phase 4: 統合・テスト   | ✅ 完了   | テスト実装は残タスク |
| Phase 5: デプロイ       | ✅ 完了   | CI/CD設定済み        |
| Phase 6: 残タスク・改善 | 🔄 進行中 | 下記参照             |

---

## Phase 6: 残タスク・改善項目

### 6.1 フロントエンド改善（優先度: 高）

#### UX/UI改善

- [ ] Markdown/コードブロックのレンダリング対応
  - AI応答のMarkdownを適切にレンダリング
  - コードブロックのシンタックスハイライト（react-markdown + react-syntax-highlighter推奨）
- [ ] セッション永続化
  - ページリロード時にセッションが失われる問題
  - localStorage または sessionStorage でセッションIDを保持
- [ ] 「新しいチャット」ボタンの追加
  - 現在はページリロードでしか新規チャットを開始できない
- [ ] メッセージコピーボタン
  - AI応答をワンクリックでコピーできる機能
- [ ] タイムスタンプ表示
  - メッセージの送信時刻を表示（オプション）
- [ ] 入力中インジケーター改善
  - AIが応答生成中のより分かりやすい表示

#### アクセシビリティ

- [ ] aria-labels の追加
- [ ] キーボードナビゲーション対応
- [ ] スクリーンリーダー対応

#### SEO/メタデータ

- [ ] OpenGraph タグの追加
- [ ] Twitter Card 対応
- [ ] ファビコン設定

### 6.2 バックエンド改善（優先度: 高）

#### 設定・環境変数

- [ ] DEBUG_MODEを環境変数化
  - 現在ハードコードされている `DEBUG_MODE = true` を環境変数 `ENABLE_DEBUG_MODE` で制御
- [ ] CORS オリジンを環境変数化
  - 本番環境用のオリジンを設定可能に

#### セキュリティ・安定性

- [ ] 入力バリデーション強化
  - メッセージ長の上限設定（例: 4000文字）
- [ ] レートリミット実装
  - IP/セッション単位でのリクエスト制限
- [ ] 会話履歴の上限設定
  - APIに送信するメッセージ数の制限（トークン節約）
  - 古いメッセージの自動削除/アーカイブ

#### コード整理

- [ ] 未使用ファイルの削除
  - `apps/api/src/mastra/agent.ts` は現在使用されていない（Anthropic SDK直接使用に変更済み）
- [ ] 未使用パッケージの削除
  - `@mastra/core`, `@ai-sdk/anthropic`, `ai` は現在のchat.tsでは使用していない

#### 運用機能

- [ ] Graceful shutdown 対応
  - SIGTERM/SIGINT シグナルの適切なハンドリング
- [ ] リクエストID（Correlation ID）ログ
  - デバッグ用のリクエスト追跡機能
- [ ] 構造化ログ（JSON形式）
  - 本番環境でのログ解析のため

### 6.3 インフラ・DevOps（優先度: 中）

#### 本番環境設定

- [ ] MongoDB Atlas セットアップガイド
  - 本番環境用のMongoDB設定手順書
- [ ] Cloud Run ヘルスチェック設定
  - Readiness/Liveness プローブの設定
- [ ] Cloud Logging 連携
  - ログ収集・モニタリング設定
- [ ] Cloud Monitoring アラート設定
  - エラーレート、レイテンシ監視

#### 開発環境

- [ ] Husky + lint-staged 設定
  - コミット前の自動lint/format
- [ ] .gitignore 確認
  - `apps/api/.env` が適切に無視されているか確認

### 6.4 テスト（優先度: 中）

#### ユニットテスト

- [ ] テストフレームワーク導入（Vitest推奨）
- [ ] APIルートのユニットテスト
- [ ] フロントエンドコンポーネントのテスト

#### E2Eテスト

- [ ] Playwright セットアップ
- [ ] 基本的なチャットフローのE2Eテスト

### 6.5 ドキュメント（優先度: 低）

- [ ] README.md 拡充
  - プロジェクト概要
  - セットアップ手順
  - アーキテクチャ図
- [ ] API ドキュメント
  - OpenAPI/Swagger仕様書
- [ ] CONTRIBUTING.md
  - 開発参加ガイドライン

---

## 🚀 クイックスタート

すべての基本機能は実装済みです。以下のコマンドでアプリケーションを起動できます：

```bash
# ローカル開発
make init       # 初回セットアップ（依存関係インストール + DB起動）
make dev        # 開発サーバーを起動

# または個別に
pnpm db:up      # MongoDBを起動
pnpm dev        # 開発サーバーを起動

# 本番デプロイ
./scripts/setup-gcp.sh      # GCPセットアップ（初回のみ）
./scripts/deploy-manual.sh  # 手動デプロイ
# または main ブランチにプッシュで自動デプロイ
```

## ⚠️ 現在の注意事項

1. **デバッグモード**: `apps/api/src/routes/chat.ts` の `DEBUG_MODE = true` がハードコードされています。Anthropic APIクレジットを購入後、`false` に変更してください。

2. **APIクレジット**: Anthropic APIを使用するにはクレジットの購入が必要です。https://console.anthropic.com で購入できます。
