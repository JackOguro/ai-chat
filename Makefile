# ===========================================
# AI Chat Bot - Makefile
# ===========================================

.PHONY: help install setup dev dev-web dev-api build start stop clean lint format db-up db-down db-logs deploy

# デフォルトターゲット
help:
	@echo "AI Chat Bot - 利用可能なコマンド"
	@echo ""
	@echo "初期化:"
	@echo "  make install    - 依存パッケージをインストール"
	@echo "  make setup      - 初期セットアップ (install + db:generate)"
	@echo "  make init       - 完全な初期化 (setup + db-up + db-init)"
	@echo ""
	@echo "開発:"
	@echo "  make dev        - 開発サーバー起動 (web + api)"
	@echo "  make dev-web    - フロントエンド開発サーバーのみ起動"
	@echo "  make dev-api    - APIサーバーのみ起動"
	@echo "  make stop       - 開発サーバー停止"
	@echo ""
	@echo "ビルド:"
	@echo "  make build      - 本番用ビルド"
	@echo "  make start      - 本番サーバー起動"
	@echo ""
	@echo "データベース:"
	@echo "  make db-up      - MongoDB起動"
	@echo "  make db-down    - MongoDB停止"
	@echo "  make db-logs    - MongoDBログ表示"
	@echo "  make db-init    - MongoDBレプリカセット初期化"
	@echo ""
	@echo "コード品質:"
	@echo "  make lint       - ESLintでコードチェック"
	@echo "  make format     - Prettierでコード整形"
	@echo ""
	@echo "デプロイ:"
	@echo "  make deploy     - Google Cloud Runにデプロイ"
	@echo ""
	@echo "その他:"
	@echo "  make clean      - ビルド成果物とnode_modulesを削除"

# ===========================================
# 初期化
# ===========================================

install:
	pnpm install

setup:
	pnpm install
	pnpm db:generate

init: setup db-up db-init
	@echo "初期化が完了しました"
	@echo "次のコマンドで開発サーバーを起動できます: make dev"

db-init:
	@echo "MongoDBレプリカセットを初期化中..."
	@sleep 5
	docker exec ai-chat-mongodb mongosh --eval "rs.initiate({_id: 'rs0', members: [{_id: 0, host: 'localhost:27017'}]})" || true
	@echo "レプリカセット初期化完了"

# ===========================================
# 開発
# ===========================================

dev: db-up
	@echo "開発サーバーを起動中..."
	@echo "Web: http://localhost:3000"
	@echo "API: http://localhost:3001"
	pnpm dev

dev-web:
	pnpm dev:web

dev-api: db-up
	pnpm dev:api

stop:
	@echo "開発サーバーを停止中..."
	-@lsof -ti :3000 | xargs kill -9 2>/dev/null || true
	-@lsof -ti :3001 | xargs kill -9 2>/dev/null || true
	@echo "停止完了"

# ===========================================
# ビルド
# ===========================================

build:
	pnpm build

start:
	pnpm start

# ===========================================
# データベース
# ===========================================

db-up:
	docker compose up -d
	@echo "MongoDB起動中... (ポート: 27017)"

db-down:
	docker compose down

db-logs:
	docker compose logs -f mongodb

# ===========================================
# コード品質
# ===========================================

lint:
	pnpm lint

format:
	pnpm format

format-check:
	pnpm format:check

# ===========================================
# デプロイ
# ===========================================

deploy:
	@if [ -z "$(GCP_PROJECT_ID)" ]; then \
		echo "エラー: GCP_PROJECT_ID 環境変数を設定してください"; \
		echo "例: make deploy GCP_PROJECT_ID=your-project-id"; \
		exit 1; \
	fi
	./scripts/deploy-manual.sh

deploy-setup:
	@if [ -z "$(GCP_PROJECT_ID)" ]; then \
		echo "エラー: GCP_PROJECT_ID 環境変数を設定してください"; \
		exit 1; \
	fi
	./scripts/setup-gcp.sh

# ===========================================
# クリーンアップ
# ===========================================

clean:
	pnpm clean
	rm -rf node_modules
	rm -rf apps/web/.next
	rm -rf apps/api/dist
