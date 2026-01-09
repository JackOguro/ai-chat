# AI Chat Bot

エンターテイメント向けAIチャットボットWebアプリケーション。Claude を使用したリアルタイムストリーミング対話が可能です。

## 技術スタック

- **フロントエンド**: Next.js 15 (App Router) + Tailwind CSS
- **バックエンド**: Hono + Prisma
- **AIエージェント**: Mastra + Claude
- **データベース**: MongoDB
- **パッケージマネージャー**: pnpm

## 前提条件

- Node.js 18以上
- pnpm
- Docker & Docker Compose
- Anthropic API Key

## セットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd ai-chat
```

### 2. 環境変数の設定

```bash
# ルートの環境変数ファイルをコピー
cp .env.example .env

# APIの環境変数ファイルをコピー
cp apps/api/.env.example apps/api/.env

# Webの環境変数ファイルをコピー
cp apps/web/.env.example apps/web/.env
```

`.env` ファイルを編集して、Anthropic API Keyを設定してください：

```env
ANTHROPIC_API_KEY="your-actual-api-key"
```

### 3. 依存関係のインストール

```bash
pnpm setup
```

### 4. MongoDBの起動

```bash
pnpm db:up
```

### 5. 開発サーバーの起動

```bash
pnpm dev
```

アプリケーションにアクセス：

- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:3001
- ヘルスチェック: http://localhost:3001/health

## スクリプト一覧

| コマンド           | 説明                                                 |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | フロントエンドとバックエンドを同時に開発モードで起動 |
| `pnpm dev:web`     | フロントエンドのみ起動                               |
| `pnpm dev:api`     | バックエンドのみ起動                                 |
| `pnpm build`       | 全プロジェクトをビルド                               |
| `pnpm start`       | 本番モードで起動                                     |
| `pnpm db:up`       | MongoDBコンテナを起動                                |
| `pnpm db:down`     | MongoDBコンテナを停止                                |
| `pnpm db:logs`     | MongoDBのログを表示                                  |
| `pnpm db:generate` | Prisma Clientを生成                                  |
| `pnpm db:push`     | スキーマをDBに反映                                   |
| `pnpm lint`        | ESLintを実行                                         |
| `pnpm format`      | Prettierでフォーマット                               |

## プロジェクト構成

```
ai-chat/
├── apps/
│   ├── api/                 # Hono バックエンド
│   │   ├── src/
│   │   │   ├── index.ts     # エントリーポイント
│   │   │   ├── routes/      # APIルート
│   │   │   ├── mastra/      # AIエージェント
│   │   │   └── services/    # サービス層
│   │   └── prisma/          # Prismaスキーマ
│   └── web/                 # Next.js フロントエンド
│       └── src/
│           ├── app/         # App Router
│           ├── components/  # UIコンポーネント
│           ├── hooks/       # カスタムフック
│           └── lib/         # ユーティリティ
├── packages/                # 共有パッケージ
├── docker-compose.yml       # MongoDB設定
└── pnpm-workspace.yaml      # モノレポ設定
```

## API エンドポイント

| メソッド | パス                | 説明                                |
| -------- | ------------------- | ----------------------------------- |
| GET      | `/health`           | ヘルスチェック                      |
| POST     | `/api/sessions`     | 新規セッション作成                  |
| GET      | `/api/sessions/:id` | セッション取得                      |
| POST     | `/api/chat`         | メッセージ送信（SSEストリーミング） |

## 動作確認

1. MongoDBが起動していることを確認：

   ```bash
   pnpm db:logs
   ```

2. 開発サーバーを起動：

   ```bash
   pnpm dev
   ```

3. ブラウザで http://localhost:3000 にアクセス

4. チャットボックスにメッセージを入力して送信

5. AIからのストリーミングレスポンスを確認

## トラブルシューティング

### MongoDBに接続できない

```bash
# コンテナの状態を確認
docker compose ps

# コンテナを再起動
pnpm db:down && pnpm db:up
```

### Prisma Clientのエラー

```bash
# Prisma Clientを再生成
pnpm db:generate
```

### API Keyエラー

`.env` ファイルに正しい `ANTHROPIC_API_KEY` が設定されているか確認してください。

## ライセンス

MIT
