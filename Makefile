# Game Theory Lab — sık kullanılan komutlar.
# Windows'ta Git Bash / MSYS üzerinden çalışır (GNU Make).

.DEFAULT_GOAL := help
.PHONY: help install dev build preview test watch lint typecheck check icons clean reset

help: ## Komut listesini göster
	@grep -hE '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

install: ## Bağımlılıkları kur (temiz, lock dosyasına sadık)
	npm ci

dev: ## Geliştirme sunucusunu başlat
	npm run dev

build: ## Production derlemesi (tip kontrolü dahil)
	npm run build

preview: ## Derlenmiş çıktıyı yerelde sun
	npm run preview

test: ## Testleri bir kez çalıştır
	npm test

watch: ## Testleri izleme modunda çalıştır
	npm run test:watch

lint: ## Linter
	npm run lint

typecheck: ## Yalnızca tip kontrolü (derleme yok)
	npx tsc -b --noEmit

check: typecheck lint test ## Commit öncesi tam kontrol

icons: ## favicon.svg'den PNG ikonları yeniden üret
	node scripts/generate-icons.mjs

clean: ## Derleme ve önbellek çıktılarını sil
	rm -rf dist node_modules/.tmp node_modules/.vite coverage

reset: clean ## clean + bağımlılıkları sıfırdan kur
	rm -rf node_modules
	npm install
