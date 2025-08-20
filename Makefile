# Docker 用 Makefile

.PHONY: help build up down logs restart clean

help: ## このヘルプを表示
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

setup: ## 初回セットアップ
	@echo "環境変数ファイルをコピーしています..."
	@cp .env.docker.example .env.docker
	@echo "✅ .env.docker ファイルが作成されました"
	@echo "⚠️  認証情報を設定してください:"
	@echo "   - OpenAI API Key"
	@echo "   - Twilio Account SID, Auth Token, Phone Number"

build: ## Dockerイメージをビルド
	docker-compose build

up: ## サービスを起動
	docker-compose up -d

down: ## サービスを停止
	docker-compose down

logs: ## アプリケーションログを表示
	docker-compose logs -f app

logs-all: ## すべてのサービスのログを表示
	docker-compose logs -f

restart: ## サービスを再起動
	docker-compose restart

clean: ## コンテナとボリュームを削除
	docker-compose down -v
	docker system prune -f

db-reset: ## データベースをリセット
	docker-compose down -v
	docker-compose up -d postgres
	@echo "データベースの起動を待機中..."
	@sleep 10
	docker-compose up -d app

status: ## サービスステータスを確認
	docker-compose ps

shell: ## アプリケーションコンテナにアクセス
	docker-compose exec app sh

db-shell: ## データベースにアクセス
	docker-compose exec postgres psql -U postgres -d ai_cs_telephone