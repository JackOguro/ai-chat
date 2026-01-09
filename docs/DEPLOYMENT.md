# デプロイガイド

このドキュメントでは、AI Chat BotをGoogle Cloud Runにデプロイする手順を説明します。

## 前提条件

- Google Cloud アカウント
- gcloud CLI がインストール済み
- Docker がインストール済み
- MongoDB Atlas アカウント（または他のマネージドMongoDB）
- Anthropic API Key

## 1. MongoDB Atlas のセットアップ

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) でアカウントを作成
2. 新しいクラスターを作成（M0 Free Tier でOK）
3. データベースユーザーを作成
4. ネットワークアクセスで `0.0.0.0/0` を許可（Cloud Run用）
5. 接続文字列を取得

接続文字列の形式:

```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ai-chat?retryWrites=true&w=majority
```

## 2. GCP プロジェクトのセットアップ

### 環境変数の設定

```bash
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-northeast1"
export GITHUB_REPO="your-org/ai-chat"
```

### セットアップスクリプトの実行

```bash
./scripts/setup-gcp.sh
```

このスクリプトは以下を実行します:

- 必要なAPIの有効化
- Artifact Registry リポジトリの作成
- Secret Manager でシークレットの作成
- GitHub Actions用のサービスアカウント作成
- Workload Identity Federation の設定

## 3. GitHub Secrets の設定

リポジトリの Settings > Secrets and variables > Actions で以下を設定:

| Secret Name           | 説明                       |
| --------------------- | -------------------------- |
| `GCP_PROJECT_ID`      | GCPプロジェクトID          |
| `WIF_PROVIDER`        | Workload Identity Provider |
| `WIF_SERVICE_ACCOUNT` | サービスアカウントのメール |

## 4. デプロイ方法

### 方法A: GitHub Actions（推奨）

`main` ブランチにプッシュすると自動デプロイされます。

```bash
git push origin main
```

または、GitHub Actions の「Run workflow」から手動実行できます。

### 方法B: 手動デプロイ

```bash
export GCP_PROJECT_ID="your-project-id"
./scripts/deploy-manual.sh
```

## 5. デプロイの確認

```bash
# APIのURL取得
gcloud run services describe ai-chat-api \
  --region asia-northeast1 \
  --format 'value(status.url)'

# WebのURL取得
gcloud run services describe ai-chat-web \
  --region asia-northeast1 \
  --format 'value(status.url)'
```

## 6. トラブルシューティング

### ログの確認

```bash
# APIのログ
gcloud run logs read ai-chat-api --region asia-northeast1

# Webのログ
gcloud run logs read ai-chat-web --region asia-northeast1
```

### シークレットの更新

```bash
# DATABASE_URLの更新
echo -n "新しい接続文字列" | gcloud secrets versions add DATABASE_URL --data-file=-

# ANTHROPIC_API_KEYの更新
echo -n "新しいAPIキー" | gcloud secrets versions add ANTHROPIC_API_KEY --data-file=-

# サービスの再デプロイ（シークレット更新を反映）
gcloud run services update ai-chat-api --region asia-northeast1
```

### コンテナのビルドエラー

```bash
# ローカルでビルドテスト
docker build -f apps/api/Dockerfile -t ai-chat-api:test .
docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=http://localhost:3001 -t ai-chat-web:test .
```

## 7. カスタムドメインの設定（オプション）

```bash
# ドメインマッピングの作成
gcloud run domain-mappings create \
  --service ai-chat-web \
  --domain your-domain.com \
  --region asia-northeast1
```

DNSレコードを設定後、SSL証明書が自動的にプロビジョニングされます。

## 8. コスト最適化

### 最小インスタンス数

開発環境では `--min-instances 0` で冷却起動を許容しコストを削減できます。

本番環境では `--min-instances 1` で常時起動を維持し、レスポンス時間を改善できます。

### メモリ設定

現在 512Mi を設定していますが、実際の使用量に応じて調整してください:

- 256Mi: 軽量な処理向け
- 512Mi: 標準的な使用
- 1Gi: 大きなリクエスト処理

## 9. 監視とアラート

Cloud Monitoring でアラートを設定することをお勧めします:

```bash
# エラーレートのアラート
gcloud alpha monitoring policies create \
  --display-name="High Error Rate" \
  --condition-filter='resource.type="cloud_run_revision" AND metric.type="run.googleapis.com/request_count" AND metric.labels.response_code_class="5xx"'
```

## アーキテクチャ図

```
                    ┌─────────────────┐
                    │   Cloud Run     │
                    │   (Web)         │
                    │   Next.js       │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   Cloud Run     │
                    │   (API)         │
                    │   Hono+Mastra   │
                    └────────┬────────┘
                             │
              ┌──────────────┴──────────────┐
              ▼                              ▼
    ┌─────────────────┐            ┌─────────────────┐
    │  MongoDB Atlas  │            │  Anthropic API  │
    │  (Database)     │            │  (Claude)       │
    └─────────────────┘            └─────────────────┘
```
