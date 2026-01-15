# ============================================
#  CYBERPUNK WEATHER APP - Root Makefile
# ============================================

.PHONY: install dev build start clean lint format check help

# デフォルトターゲット
.DEFAULT_GOAL := help

# カラー定義
CYAN := \033[36m
GREEN := \033[32m
YELLOW := \033[33m
RESET := \033[0m

# プロジェクトディレクトリ
APP_DIR := weather-app

# ============================================
#  MAIN COMMANDS
# ============================================

## install: 依存関係をインストール
install:
	@echo "$(CYAN)>>> Installing dependencies...$(RESET)"
	cd $(APP_DIR) && npm install
	@echo "$(GREEN)>>> Installation complete!$(RESET)"

## dev: 開発サーバーを起動
dev:
	@echo "$(CYAN)>>> Starting development server...$(RESET)"
	@echo "$(GREEN)>>> Open http://localhost:3000$(RESET)"
	cd $(APP_DIR) && npm run dev

## build: プロダクションビルド
build:
	@echo "$(CYAN)>>> Building for production...$(RESET)"
	cd $(APP_DIR) && npm run build
	@echo "$(GREEN)>>> Build complete!$(RESET)"

## start: インストール + 開発サーバー起動
start: install dev

## prod: プロダクションサーバー起動
prod:
	@echo "$(CYAN)>>> Starting production server...$(RESET)"
	cd $(APP_DIR) && npm run start

# ============================================
#  CODE QUALITY
# ============================================

## lint: ESLintでコードチェック
lint:
	@echo "$(CYAN)>>> Running ESLint...$(RESET)"
	cd $(APP_DIR) && npm run lint

## format: Prettierでコードフォーマット
format:
	@echo "$(CYAN)>>> Formatting code...$(RESET)"
	cd $(APP_DIR) && npx prettier --write "**/*.{ts,tsx,js,jsx,json,css,md}"
	@echo "$(GREEN)>>> Formatting complete!$(RESET)"

## check: TypeScriptの型チェック
check:
	@echo "$(CYAN)>>> Type checking...$(RESET)"
	cd $(APP_DIR) && npx tsc --noEmit
	@echo "$(GREEN)>>> Type check passed!$(RESET)"

# ============================================
#  CLEANUP
# ============================================

## clean: ビルド成果物を削除
clean:
	@echo "$(YELLOW)>>> Cleaning build artifacts...$(RESET)"
	rm -rf $(APP_DIR)/node_modules
	rm -rf $(APP_DIR)/.next
	rm -rf $(APP_DIR)/out
	@echo "$(GREEN)>>> Clean complete!$(RESET)"

## clean-cache: キャッシュのみ削除
clean-cache:
	@echo "$(YELLOW)>>> Cleaning cache...$(RESET)"
	rm -rf $(APP_DIR)/.next
	@echo "$(GREEN)>>> Cache cleaned!$(RESET)"

# ============================================
#  UTILITIES
# ============================================

## analyze: バンドルサイズ分析
analyze:
	@echo "$(CYAN)>>> Analyzing bundle...$(RESET)"
	cd $(APP_DIR) && ANALYZE=true npm run build

## update: 依存関係の更新確認
update:
	@echo "$(CYAN)>>> Checking for updates...$(RESET)"
	cd $(APP_DIR) && npx npm-check-updates

## upgrade: 依存関係をアップグレード
upgrade:
	@echo "$(CYAN)>>> Upgrading dependencies...$(RESET)"
	cd $(APP_DIR) && npx npm-check-updates -u && npm install
	@echo "$(GREEN)>>> Upgrade complete!$(RESET)"

# ============================================
#  HELP
# ============================================

## help: 利用可能なコマンド一覧
help:
	@echo ""
	@echo "$(CYAN)╔════════════════════════════════════════════════════════════╗$(RESET)"
	@echo "$(CYAN)║     CYBERPUNK WEATHER APP - Available Commands             ║$(RESET)"
	@echo "$(CYAN)╚════════════════════════════════════════════════════════════╝$(RESET)"
	@echo ""
	@echo "$(GREEN)Main Commands:$(RESET)"
	@echo "  make install    - Install dependencies"
	@echo "  make dev        - Start development server"
	@echo "  make build      - Build for production"
	@echo "  make start      - Install + start dev server"
	@echo "  make prod       - Start production server"
	@echo ""
	@echo "$(GREEN)Code Quality:$(RESET)"
	@echo "  make lint       - Run ESLint"
	@echo "  make format     - Format code with Prettier"
	@echo "  make check      - TypeScript type check"
	@echo ""
	@echo "$(GREEN)Cleanup:$(RESET)"
	@echo "  make clean      - Remove node_modules and .next"
	@echo "  make clean-cache- Remove .next cache only"
	@echo ""
	@echo "$(GREEN)Utilities:$(RESET)"
	@echo "  make analyze    - Analyze bundle size"
	@echo "  make update     - Check for dependency updates"
	@echo "  make upgrade    - Upgrade all dependencies"
	@echo ""
