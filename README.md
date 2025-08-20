# AI カスタマーサポート電話システム

Twilioと生成AI APIを利用した、顧客からの電話問い合わせに自動で回答するカスタマーサポートシステムです。

## 機能概要

- **音声通話受付**: Twilio Voice APIによる電話受付
- **音声認識**: OpenAI Whisper APIによる音声のテキスト変換  
- **類似質問検索**: OpenAI Embeddings APIによるベクトル検索
- **AI回答生成**: OpenAI GPT-4による自動回答生成
- **音声合成**: OpenAI TTS APIによる回答の音声出力
- **管理画面**: React製の質問・回答管理システム

## 技術スタック

### バックエンド
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Twilio Voice API
- OpenAI API (Whisper, GPT-4, TTS, Embeddings)

### フロントエンド  
- React + TypeScript + Vite
- TailwindCSS
- React Query

## セットアップ手順

### Docker を使用する場合（推奨）

#### 1. 前提条件
- Docker & Docker Compose
- Twilioアカウント
- OpenAIアカウント

#### 2. Docker での起動

```bash
# リポジトリをクローン
git clone <repository-url>
cd ai-cs-telephone

# 環境変数ファイルを作成
cp .env.docker.example .env.docker

# .env.docker を編集して認証情報を設定
# （詳細は下記の「認証情報の取得方法」を参照）

# Dockerコンテナを起動
docker-compose up -d

# ログを確認
docker-compose logs -f app
```

アプリケーションは http://localhost:3000 でアクセス可能になります。

### ローカル環境で直接実行する場合

#### 1. 前提条件

- Node.js 18.x以上
- PostgreSQL 14.x以上
- Twilioアカウント
- OpenAIアカウント

### 2. 依存関係のインストール

```bash
# ルートディレクトリで
npm install

# クライアントディレクトリで
cd client
npm install
cd ..
```

### 3. 環境変数の設定

`.env.example`をコピーして`.env`ファイルを作成し、必要な値を設定してください。

```bash
cp .env.example .env
```

**必要な環境変数:**

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ai_cs_telephone"

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Server
PORT=3000
NODE_ENV=development
```

### 4. データベースのセットアップ

```bash
# Prisma Clientの生成
npm run db:generate

# データベースのマイグレーション
npm run db:push

# テストデータの投入
npx ts-node scripts/seed.ts
```

### 5. Twilioの設定

1. Twilioコンソールにログイン
2. 電話番号を取得
3. Webhookの設定:
   - Voice Webhook URL: `https://your-domain.com/api/voice/incoming`
   - HTTP POST methodを選択

### 6. アプリケーションの起動

```bash
# 開発環境での起動（サーバーとクライアント同時起動）
npm run dev

# または個別に起動
npm run dev:server  # サーバーのみ
npm run dev:client  # クライアントのみ
```

### 7. 本番環境への展開

```bash
# ビルド
npm run build

# 本番環境での起動
npm start
```

## 使用方法

### 1. 管理画面での質問・回答登録

1. `http://localhost:3000`にアクセス
2. 「質問管理」タブで新しい質問と回答を登録
3. AI回答生成機能を使用して回答案を自動生成可能

### 2. 電話での問い合わせテスト

1. 設定したTwilio電話番号に発信
2. 音声ガイダンスに従い質問を話す
3. システムが自動で類似質問を検索し、AI回答を生成
4. 合成された音声で回答が再生される

### 3. 通話履歴の確認

- 管理画面の「通話履歴」タブで全ての通話記録を確認
- 音声認識されたテキストと生成された回答を確認可能

### 4. システムテスト

- 管理画面の「テスト」タブで質問検索とAI回答生成をテスト可能

## API仕様

### 主要エンドポイント

- `POST /api/voice/incoming` - Twilio着信Webhook
- `GET /api/questions` - 質問一覧取得
- `POST /api/questions` - 質問作成
- `POST /api/questions/search` - 類似質問検索
- `POST /api/ai/generate-answer` - AI回答生成
- `GET /api/calls` - 通話履歴取得

## データベーススキーマ

### 主要テーブル

- `questions` - 質問データ
- `answers` - 回答データ  
- `calls` - 通話履歴
- `admins` - 管理者情報

## トラブルシューティング

### よくある問題

1. **音声認識が正しく動作しない**
   - OpenAI APIキーが正しく設定されているか確認
   - Twilio Webhookが正しく設定されているか確認

2. **類似質問検索で結果が返らない**
   - データベースに質問データが登録されているか確認
   - Embeddingが正しく生成されているか確認

3. **Twilio通話が接続されない**
   - TwilioのWebhook URLが正しく設定されているか確認
   - サーバーが外部からアクセス可能か確認（ngrokなどを使用）

## 開発

### プロジェクト構造

```
ai-cs-telephone/
├── src/
│   ├── server/          # バックエンドコード
│   │   ├── services/    # ビジネスロジック
│   │   ├── routes/      # APIルート
│   │   ├── config/      # 設定ファイル
│   │   └── utils/       # ユーティリティ
│   └── shared/          # 共有型定義
├── client/              # フロントエンドコード
│   ├── src/
│   │   ├── components/  # Reactコンポーネント
│   │   ├── pages/       # ページコンポーネント
│   │   ├── services/    # API呼び出し
│   │   └── types/       # 型定義
├── prisma/              # データベーススキーマ
├── scripts/             # ユーティリティスクリプト
└── README.md
```

### 開発時のコマンド

```bash
# データベースリセット
npm run db:push

# Prisma Studioでデータ確認
npm run db:studio

# テストデータ再投入
npx ts-node scripts/seed.ts
```

## 🔑 認証情報の取得方法

### 1. OpenAI API キー

1. [OpenAI Platform](https://platform.openai.com/) にアクセス
2. アカウント作成またはログイン
3. 右上のアカウントメニューから「API keys」を選択
4. 「Create new secret key」をクリック
5. 生成されたキーをコピー（`sk-...` で始まる文字列）

**必要な権限**: 以下のAPIへのアクセス
- GPT-4 (Chat Completions)
- Whisper (Audio transcriptions)
- TTS (Text-to-speech)
- Embeddings

**料金**: 従量課金制（詳細は[OpenAI Pricing](https://openai.com/pricing)参照）

### 2. Twilio アカウント情報

#### アカウント作成
1. [Twilio Console](https://console.twilio.com/) にアクセス
2. アカウント作成（無料トライアルあり）
3. 電話番号認証を完了

#### 必要な情報の取得

**Account SID と Auth Token:**
1. Twilioコンソールのダッシュボードで確認
2. 「Account SID」と「Auth Token」をコピー

**電話番号の取得:**
1. コンソールの「Phone Numbers」→「Manage」→「Buy a number」
2. 日本の番号または国際番号を購入
3. 購入した番号をコピー（+81 または +1 から始まる形式）

#### Webhook URL の設定
1. 購入した電話番号の設定画面を開く
2. 「Voice Configuration」セクションで以下を設定:
   - **Webhook URL**: `https://your-domain.com/api/voice/incoming`
   - **HTTP Method**: POST
   - **Status Callback URL**: `https://your-domain.com/api/voice/recording-status`

**本番環境での注意点:**
- ngrokやサーバーの公開URLが必要
- HTTPS必須
- Webhook URLがインターネットからアクセス可能である必要あり

### 3. 環境変数の設定例

```env
# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+815012345678

# Database (Docker使用時は自動設定)
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_cs_telephone
```

## 🔧 開発・テスト用のセットアップ

### ngrok を使用したローカル開発

Twilioのwebhookをローカル環境でテストするため：

```bash
# ngrokをインストール
npm install -g ngrok

# アプリケーションを起動
docker-compose up -d

# 別ターミナルでngrokを起動
ngrok http 3000

# 表示されたhttps URLをTwilioのwebhook URLに設定
# 例: https://xxxxx.ngrok.io/api/voice/incoming
```

## 💰 料金目安

### OpenAI
- **GPT-4**: $0.03/1K tokens (入力) + $0.06/1K tokens (出力)
- **Whisper**: $0.006/分
- **TTS**: $0.015/1K characters
- **Embeddings**: $0.0001/1K tokens

### Twilio
- **電話番号**: 月額約$1.15/番号
- **音声通話**: 約$0.0085/分（受信）
- **録音**: $0.0025/分

**月間100通話（平均2分）の場合の概算:**
- OpenAI: 約$5-10
- Twilio: 約$3-5
- 合計: 約$10-20/月

## ライセンス

MIT