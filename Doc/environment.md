# 環境構築手順 (Environment Setup)

本プロジェクトは、フロントエンドに **Next.js**、バックエンドに **Laravel (Laravel Sail)**、ローカルLLMとして **Ollama** を利用します。

---

## 1. 事前準備
以下のソフトウェアがローカルマシンにインストールされていることを確認してください。
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Node.js](https://nodejs.org/) (v20推奨)
- [Ollama](https://ollama.com/)

---

## 2. LLM環境 (Ollama)
Ollamaを起動し、必要なモデルをプルします。本プロジェクトでは軽量かつ多言語対応のモデルを推奨します。

```bash
# Ollamaの起動とモデルのプル（例：gemma:2b または llm-jp等）
ollama run gemma:2b
```
※ Ollamaはデフォルトで `http://localhost:11434` でリクエストを受け付けます。

---

## 3. バックエンド環境 (Laravel Sail)

1. ディレクトリに移動します。
```bash
cd backend
```

2. パッケージをインストールします。
```bash
docker run --rm \
    -u "$(id -u):$(id -g)" \
    -v "$(pwd):/var/www/html" \
    -w /var/www/html \
    laravelsail/php83-composer:latest \
    composer install --ignore-platform-reqs
```

3. 環境変数を設定します。
```bash
cp .env.example .env
```
※ `.env` 内でOllamaのAPIエンドポイントを適宜設定してください（例: `OLLAMA_URL=http://host.docker.internal:11434`）。

4. Laravel Sail を起動します。
```bash
./vendor/bin/sail up -d
```

5. アプリケーションキーの生成とマイグレーションを実行します。
```bash
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
```

バックエンドAPIは `http://localhost` で稼働します。

---

## 4. フロントエンド環境 (Next.js)

1. ディレクトリに移動します。
```bash
cd frontend
```

2. 依存関係をインストールします。
```bash
npm install
```

3. 開発サーバーを起動します。
```bash
npm run dev
```

フロントエンドは `http://localhost:3000` で稼働します。
