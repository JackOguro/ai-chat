# AI Chat Bot - プロジェクト仕様書

## プロジェクト概要

エンターテイメント向けのAIチャットボットWebアプリケーション。一般ユーザーが気軽にAIと対話を楽しめるサービス。

## 技術スタック

### フロントエンド

- **フレームワーク**: Next.js (App Router)
- **スタイリング**: 未定（Tailwind CSS推奨）

### バックエンド

- **APIフレームワーク**: Hono
- **ORM**: Prisma.js
- **AIエージェント**: Mastra
- **AIモデル**: Claude (Anthropic)

### データベース

- **MongoDB**: 会話履歴の保存

### インフラ

- **デプロイ先**: Google Cloud Run
- **想定同時接続数**: 5〜10人程度

## 機能要件

### 必須機能

- [x] AIとのリアルタイム対話
- [x] ストリーミングレスポンス（文字が順次表示）
- [x] 会話履歴のセッション中保存（MongoDB）
- [x] レスポンシブデザイン（スマートフォン対応）

### 対象外機能

- [ ] ユーザー認証
- [ ] 多言語対応
- [ ] 画像認識
- [ ] 音声入力
- [ ] 過去の会話検索・参照機能

## デザイン要件

- **テイスト**: ビジネスライク
- **レスポンシブ**: 必須（モバイルファースト推奨）
- **UI参考**: シンプルなチャットインターフェース

## アーキテクチャ

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js       │────▶│   Hono API      │────▶│   Mastra        │
│   (Frontend)    │     │   (Backend)     │     │   + Claude      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │   MongoDB       │
                        │   (Prisma)      │
                        └─────────────────┘
```

## ディレクトリ構成（推奨）

```
ai-chat/
├── apps/
│   ├── web/                 # Next.js フロントエンド
│   │   ├── app/             # App Router
│   │   ├── components/      # UIコンポーネント
│   │   └── lib/             # ユーティリティ
│   └── api/                 # Hono バックエンド
│       ├── src/
│       │   ├── routes/      # APIルート
│       │   ├── services/    # ビジネスロジック
│       │   └── mastra/      # Mastra設定・エージェント
│       └── prisma/          # Prismaスキーマ
├── packages/                # 共有パッケージ（必要に応じて）
└── docker-compose.yml       # ローカル開発用MongoDB
```

## 開発ガイドライン

### コーディング規約

- TypeScriptを使用
- ESLint + Prettierでコード品質を担保
- コンポーネントは関数コンポーネントで実装

### API設計

- RESTful API または tRPC
- ストリーミングにはServer-Sent Events (SSE) を使用

### データモデル（MongoDB）

```typescript
// 会話セッション
interface ChatSession {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
  messages: Message[];
}

// メッセージ
interface Message {
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}
```

## 環境変数

```env
# Anthropic API
ANTHROPIC_API_KEY=

# MongoDB
DATABASE_URL=

# その他
NODE_ENV=development
```

## デプロイ

### Cloud Run設定

- リージョン: asia-northeast1（東京）推奨
- メモリ: 512MB〜1GB
- 最小インスタンス: 0（コスト削減）
- 最大インスタンス: 同時接続数に応じて調整

## 制約事項

- 予算制限: なし
- API利用料金制限: なし
- メッセージ数制限: なし
