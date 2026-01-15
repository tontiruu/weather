# OpenWeatherMap API セットアップガイド

このガイドでは、Cyber Weather Appで実際の天気データを表示するためのAPIキー設定方法を説明します。

> **Note**: APIキーがなくてもアプリは動作します！デモモードでモックデータが表示されます。

---

## 目次

1. [OpenWeatherMapとは](#1-openweathermapとは)
2. [アカウント作成](#2-アカウント作成)
3. [APIキー発行](#3-apiキー発行)
4. [環境変数の設定](#4-環境変数の設定)
5. [動作確認](#5-動作確認)
6. [トラブルシューティング](#6-トラブルシューティング)

---

## 1. OpenWeatherMapとは

[OpenWeatherMap](https://openweathermap.org/) は、世界中の天気データを提供する人気のAPIサービスです。

### 無料プラン（Free Tier）の特徴

| 項目 | 内容 |
|------|------|
| 料金 | **完全無料** |
| API呼び出し制限 | 1,000回/日、60回/分 |
| 利用可能データ | 現在の天気、5日間予報 |
| 更新頻度 | 10分ごと |
| クレジットカード | **不要** |

個人利用であれば無料プランで十分です！

---

## 2. アカウント作成

### Step 1: OpenWeatherMapにアクセス

1. ブラウザで [https://openweathermap.org/](https://openweathermap.org/) を開きます

### Step 2: サインアップページへ移動

1. 画面右上の **「Sign In」** ボタンをクリック
2. 表示されたページで **「Create an Account」** リンクをクリック

### Step 3: アカウント情報を入力

以下の情報を入力します：

```
Username: お好きなユーザー名（英数字）
Email: メールアドレス
Password: パスワード（8文字以上、英数字混合推奨）
Repeat Password: パスワード再入力
```

### Step 4: 利用規約への同意

1. **「I am 16 years old and over」** にチェック
2. **「I agree with Privacy Policy...」** にチェック
3. 「I consent to receive communications...」は任意（ニュースレター）

### Step 5: reCAPTCHA認証

1. 「I'm not a robot」にチェックを入れる
2. 画像選択の指示に従う

### Step 6: アカウント作成完了

1. **「Create Account」** ボタンをクリック
2. 登録したメールアドレスに確認メールが届きます
3. メール内の **確認リンク** をクリックしてアカウントを有効化

---

## 3. APIキー発行

### Step 1: APIキーページにアクセス

1. [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys) にアクセス
2. または、ログイン後に右上のユーザー名をクリック → **「My API Keys」** を選択

### Step 2: APIキーを確認

アカウント作成時に自動で1つのAPIキーが発行されています。

```
Key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Name: Default
Status: Active
```

この **32文字の英数字** がAPIキーです。

### Step 3: APIキーをコピー

1. 表示されているAPIキーの右側にある **コピーアイコン** をクリック
2. または、キーを選択して `Ctrl+C`（Mac: `Cmd+C`）でコピー

> **重要**: APIキーは他人に共有しないでください！

### 新しいAPIキーを作成する場合

1. 「Create key」セクションで名前を入力（例: `cyber-weather`）
2. **「Generate」** ボタンをクリック
3. 新しいキーが一覧に追加されます

---

## 4. 環境変数の設定

### Step 1: .env.local ファイルを作成

プロジェクトのルートディレクトリ（`weather-app/`）に `.env.local` ファイルを作成します。

#### ターミナルで作成する場合

```bash
# プロジェクトディレクトリに移動
cd weather-app

# .env.local ファイルを作成
touch .env.local
```

#### 手動で作成する場合

1. `weather-app` フォルダを開く
2. 新規ファイルを作成
3. ファイル名を `.env.local` にする（先頭のドットを忘れずに！）

### Step 2: APIキーを記述

`.env.local` ファイルを開き、以下を記述します：

```env
# OpenWeatherMap API Key
NEXT_PUBLIC_OPENWEATHERMAP_API_KEY=ここにあなたのAPIキーを貼り付け
```

#### 例

```env
NEXT_PUBLIC_OPENWEATHERMAP_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

> **注意**:
> - `=` の前後にスペースを入れないでください
> - クォーテーション（`"`や`'`）は不要です
> - ファイルの最後に空行を1行入れてください

### Step 3: .gitignore の確認

`.env.local` がGitにコミットされないことを確認します。

```bash
cat .gitignore | grep env
```

以下のような行があれば安全です：

```
.env*.local
```

---

## 5. 動作確認

### Step 1: 開発サーバーを再起動

環境変数を反映させるため、開発サーバーを再起動します。

```bash
# 現在のサーバーを停止 (Ctrl+C)

# 再起動
npm run dev
```

### Step 2: ブラウザで確認

1. [http://localhost:3000](http://localhost:3000) を開く
2. 画面右上の **「Demo Mode」** バッジが消えていれば成功！
3. 都市を検索して実際の天気データが表示されることを確認

### Step 3: コンソールで確認

ブラウザの開発者ツール（F12）→ Console タブで以下を確認：

```
Weather loaded: Tokyo  ← 都市名が表示されれば成功
```

---

## 6. トラブルシューティング

### APIキーが反映されない

#### 症状
- 「Demo Mode」バッジが表示されたまま
- コンソールに「API key not found」エラー

#### 解決方法

1. **サーバーを再起動したか確認**
   ```bash
   # Ctrl+C で停止してから
   npm run dev
   ```

2. **ファイル名が正しいか確認**
   ```bash
   ls -la .env*
   # .env.local が表示されるはず
   ```

3. **環境変数名が正しいか確認**
   ```bash
   cat .env.local
   # NEXT_PUBLIC_OPENWEATHERMAP_API_KEY=xxxxx
   ```
   - `NEXT_PUBLIC_` プレフィックスが必須です

4. **キャッシュをクリア**
   ```bash
   rm -rf .next
   npm run dev
   ```

---

### 401 Unauthorized エラー

#### 症状
- コンソールに「401」エラー
- 「Invalid API key」メッセージ

#### 解決方法

1. **APIキーが正しくコピーされているか確認**
   - 前後に余分なスペースがないか
   - 全32文字がコピーされているか

2. **APIキーがアクティブか確認**
   - [OpenWeatherMap API Keys](https://home.openweathermap.org/api_keys) にアクセス
   - Status が「Active」になっているか確認

3. **新規アカウントの場合**
   - APIキーの有効化に最大2時間かかることがあります
   - しばらく待ってから再試行してください

---

### 429 Too Many Requests エラー

#### 症状
- コンソールに「429」エラー
- 「Rate limit exceeded」メッセージ

#### 解決方法

無料プランのAPI呼び出し制限（60回/分）を超えています。

1. **1分ほど待ってから再試行**
2. **頻繁にリロードしない**
3. **開発中は自動更新を無効にする**
   ```typescript
   useWeather(city, { autoRefresh: false });
   ```

---

### CORS エラー

#### 症状
- コンソールに「CORS policy」エラー

#### 解決方法

Next.jsのAPI Routeを経由してリクエストしているため、通常は発生しません。
発生する場合は以下を確認：

1. **直接ブラウザからAPIを呼んでいないか**
2. **`/api/weather` ルートが正しく設定されているか**

---

### 都市が見つからない

#### 症状
- 「City not found」エラー
- 検索結果が表示されない

#### 解決方法

1. **英語で都市名を入力**
   - ✅ `Tokyo`
   - ❌ `東京`

2. **国コードを追加**
   - `Tokyo,JP`
   - `London,UK`
   - `New York,US`

---

## APIキーなしでの動作

APIキーが設定されていない場合、アプリは自動的に **デモモード** で動作します。

### デモモードの特徴

- 画面右上に **「Demo Mode (Mock Data)」** バッジが表示
- 東京の固定データが表示される
- 都市検索は動作するが、データは切り替わらない
- すべてのUI・アニメーション機能は正常に動作

### デモモードの用途

- UIデザインの確認
- アニメーションのテスト
- APIキー取得前の動作確認

---

## まとめ

1. [OpenWeatherMap](https://openweathermap.org/) で無料アカウントを作成
2. APIキーをコピー
3. `.env.local` ファイルを作成して設定
4. 開発サーバーを再起動
5. 実際の天気データを楽しむ！

何か問題があれば、このガイドのトラブルシューティングセクションを参照してください。

---

**Happy Coding!** ⚡🌤️
