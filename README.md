# 🌱 plalog

**plalog**（プラログ）は、植物の管理・記録を効率化する園芸管理Webアプリケーションです。水やり、開花、成長イベントの記録、環境データの管理、Google Driveへのバックアップなど、園芸愛好家のための包括的な機能を提供します。

## ✨ 主な機能

- 🌿 **植物管理** - 管理中の植物情報を登録・編集・削除
- 💧 **水やり記録** - 水やりの日時・量を記録、一括実施にも対応
- 🌸 **開花記録** - 開花サイクル（蕾→開花→枯れ→結実）を詳細に記録
- 📅 **成長イベント** - 播種、発芽、植え替え、収穫、休眠、場所変更などを記録
- 📍 **場所管理** - 植物の置き場所を管理、移動履歴を自動追跡
- 🌡️ **環境ログ** - 気温・湿度の記録と集約（時間/日粒度）
- 📊 **環境データインポート** - SwitchBot、Inkbird等のCSVデータ取り込み
- 📄 **Plant Passport** - 植物譲渡時のメタデータをJSON/PDF形式でエクスポート
- ☁️ **Google Drive同期** - データを安全にバックアップ、複数デバイス間で同期
- 📦 **データエクスポート/インポート** - JSON形式でのデータ移行・バックアップ
- 📱 **PWA対応** - オフライン動作、ホーム画面へのインストール

## 🚀 技術スタック

| カテゴリ | 技術 |
|---------|------|
| **フレームワーク** | React 18.3.1 |
| **ビルドツール** | Vite 6.0.5 |
| **言語** | TypeScript 5.6.2 |
| **スタイリング** | Tailwind CSS 3.4.17 |
| **ルーティング** | React Router DOM 6.28.0 |
| **データベース** | IndexedDB (Dexie.js 4.0.10) |
| **認証/同期** | Google OAuth 2.0 + Drive API |
| **PDF生成** | jsPDF 3.0.4 |
| **日付処理** | date-fns 4.1.0 |
| **アイコン** | lucide-react 0.468.0 |
| **PWA** | vite-plugin-pwa 0.21.1 |

## 📋 前提条件

- Node.js 20.x 以上
- npm 10.x 以上
- モダンブラウザ（Chrome、Firefox、Safari、Edge）

## 🛠️ インストール

```bash
# リポジトリをクローン
git clone https://github.com/flat-lw/plalog.git
cd plalog

# 依存関係をインストール
npm install

# 環境変数を設定
cp .env.example .env.local
# .env.local を編集してGoogle Client IDを設定
```

## ⚙️ 環境変数の設定

`.env.local` ファイルを作成し、以下の環境変数を設定してください：

```env
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### Google OAuth 2.0 クライアントIDの取得方法

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新しいプロジェクトを作成または既存のプロジェクトを選択
3. 「APIとサービス」→「認証情報」に移動
4. 「認証情報を作成」→「OAuth 2.0 クライアントID」を選択
5. アプリケーションの種類で「ウェブアプリケーション」を選択
6. 承認済みのJavaScript生成元に以下を追加：
   - `http://localhost:5173`（開発環境）
   - `https://plalog.pages.dev`（本番環境）
7. 「Google Drive API」を有効化
8. クライアントIDをコピーして `.env.local` に貼り付け

## 🏃 開発環境での実行

```bash
# 開発サーバーを起動（HMR有効）
npm run dev

# ブラウザで http://localhost:5173 を開く
```

### Nix開発環境（オプション）

```bash
# Nix Flakesを使用した開発環境のセットアップ
nix flake update
direnv allow  # または nix develop
```

## 🏗️ ビルド

```bash
# 型チェックとビルド
npm run build

# ビルド結果をプレビュー
npm run preview
```

ビルド結果は `dist/` ディレクトリに出力されます。

## 🧪 リンターとフォーマット

```bash
# ESLintを実行
npm run lint

# Prettierでコードをフォーマット（手動実行の場合）
npx prettier --write src/
```

## 📁 プロジェクト構造

```
plalog/
├── src/
│   ├── components/           # 共通UIコンポーネント
│   │   ├── ui/              # Button, Input, Modal等の基本UI
│   │   ├── layout/          # Header, BottomTab等のレイアウト
│   │   └── common/          # Toast, FAB, EmptyState等
│   │
│   ├── features/            # 機能別モジュール
│   │   ├── plants/          # 植物管理
│   │   ├── watering/        # 水やり記録
│   │   ├── flowering/       # 開花記録
│   │   ├── growth-events/   # 成長イベント
│   │   ├── locations/       # 場所管理
│   │   ├── environment/     # 環境データ・CSVインポート
│   │   ├── plant-passport/  # Plant Passport機能
│   │   └── settings/        # 設定・エクスポート・同期
│   │
│   ├── db/                  # データベース層
│   │   ├── database.ts      # Dexieインスタンス
│   │   ├── models/          # 型定義（Plant, Location等）
│   │   └── repositories/    # データアクセス層
│   │
│   ├── hooks/               # カスタムフック
│   ├── types/               # TypeScript型定義
│   ├── utils/               # ユーティリティ関数
│   ├── styles/              # グローバルCSS
│   ├── App.tsx              # ルートコンポーネント
│   ├── Router.tsx           # ルーティング定義
│   └── main.tsx             # エントリーポイント
│
├── docs/                    # ドキュメント
│   ├── TECH_SPECIFICATION.md
│   ├── DATABASE_SPECIFICATION.md
│   ├── PLANT_PASSPORT_SPECIFICATION.md
│   ├── SYNC_SPECIFICATION.md
│   └── ...
│
├── public/                  # 静的ファイル
├── dist/                    # ビルド出力（自動生成）
├── .github/workflows/       # GitHub Actions設定
├── package.json             # npm設定
├── vite.config.ts           # Vite設定
├── tsconfig.json            # TypeScript設定
├── tailwind.config.js       # Tailwind CSS設定
└── README.md                # このファイル
```

## 🗄️ データベース設計

plalogはIndexedDB (Dexie.js) を使用してブラウザローカルにデータを保存します。

### テーブル一覧

| テーブル名 | 説明 |
|-----------|------|
| `plants` | 管理中の植物情報 |
| `locations` | 置き場所 |
| `plantLocationHistory` | 植物の移動履歴 |
| `wateringLogs` | 水やり記録 |
| `growthEvents` | 成長イベント（播種、植え替え、場所変更等） |
| `floweringRecords` | 開花記録（蕾→開花→枯れ→結実） |
| `environmentLogs` | 時間粒度の環境データ |
| `dailyEnvironmentSummaries` | 日粒度の環境サマリー |
| `userProfile` | ユーザープロフィール（Plant Passport用） |

詳細は [docs/DATABASE_SPECIFICATION.md](docs/DATABASE_SPECIFICATION.md) を参照してください。

## 🌐 デプロイ

### Cloudflare Pages（推奨）

このプロジェクトは Cloudflare Pages への自動デプロイに対応しています。

#### GitHub Actionsによる自動デプロイ

1. Cloudflare Pagesプロジェクトを作成
2. GitHubリポジトリのSecretsに以下を追加：
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. `main` ブランチにプッシュすると自動的にデプロイされます

`.github/workflows/deploy.yml` で設定されています。

#### 手動デプロイ

```bash
# ビルド
npm run build

# Cloudflare Pagesにログイン
npx wrangler login

# デプロイ
npx wrangler pages deploy dist --project-name=plalog
```

### その他のホスティングサービス

- **Vercel**: `dist/` ディレクトリをアップロード
- **Netlify**: `npm run build` を実行して `dist/` をデプロイ
- **GitHub Pages**: `dist/` をgh-pagesブランチにプッシュ

## 📱 PWA対応

plalogはPWA（Progressive Web App）として動作します。

### 機能

- ✅ ホーム画面へのインストール
- ✅ オフライン動作（Service Worker）
- ✅ 自動アップデート（Workbox）

### インストール方法

1. ブラウザでplalogを開く
2. アドレスバーのインストールアイコンをクリック
3. 「インストール」ボタンをクリック

モバイルデバイスでは、ホーム画面に追加することでネイティブアプリのように使用できます。

## 🔐 セキュリティとプライバシー

- **ローカルファースト**: すべてのデータはブラウザ内のIndexedDBに保存
- **Google Drive同期**: オプション機能、App Data Folder（非公開領域）を使用
- **OAuth 2.0認証**: セキュアな認証フロー
- **トークン管理**: アクセストークンはlocalStorageに一時保存（有効期限: 1時間）

## 🎯 使い方

### 基本的なワークフロー

1. **植物を登録**: 植物一覧ページで「植物を追加」をクリック
2. **場所を設定**: 場所一覧ページで置き場所を登録
3. **水やり記録**: 植物詳細ページの「水やり」タブで記録
4. **開花記録**: 「開花」タブで蕾→開花→枯れのサイクルを記録
5. **イベント記録**: 「イベント」タブで播種、植え替え等を記録
6. **環境データ**: SwitchBot等のCSVをインポートして環境を分析
7. **バックアップ**: Google Driveと同期してデータを安全に保管

### 植物を譲渡する場合

1. 植物詳細ページの「📄」ボタンをクリック
2. Plant Passport画面で管理者情報を入力
3. JSON/PDF形式でエクスポート
4. 譲渡先にファイルを共有

詳細は [docs/PLANT_PASSPORT_SPECIFICATION.md](docs/PLANT_PASSPORT_SPECIFICATION.md) を参照してください。

## 📚 ドキュメント

詳細な仕様書は `docs/` ディレクトリにあります：

- [技術仕様書](docs/TECH_SPECIFICATION.md) - 技術スタック、アーキテクチャ
- [データベース仕様書](docs/DATABASE_SPECIFICATION.md) - テーブル定義、クエリ例
- [Plant Passport仕様書](docs/PLANT_PASSPORT_SPECIFICATION.md) - エクスポート機能の詳細
- [同期機能仕様書](docs/SYNC_SPECIFICATION.md) - Google Drive連携の詳細
- [環境データ仕様書](docs/ENVIRONMENT_DATASOURCE_SPECIFICATION.md) - CSVインポート
- [UI仕様書](docs/UI_SPECIFICATION.md) - 画面遷移、デザイン
- [アプリケーションフロー図](docs/app-flow-diagram.md) - データフロー

## 🤝 コントリビューション

プルリクエストを歓迎します！以下の手順でコントリビュートしてください：

1. このリポジトリをフォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

### コーディング規約

- TypeScript strictモード有効
- ESLintとPrettierに準拠
- コンポーネントは関数コンポーネント + Hooks
- CSS-in-JSは使用せず、Tailwind CSSで統一

## 🐛 既知の問題

- 大量データ（数万件以上）のCSVインポート時にメモリ不足になる可能性
  - 解決策: バッチ処理を実装済み（`utils/batch.ts`）
- iOSのSafariでPWAインストール後、Service Workerが一部制限される
- Google Drive同期のトークンは1時間で失効するため、再認証が必要

## 🗺️ ロードマップ

- [ ] 植物の写真アップロード機能
- [ ] 水やりリマインダー通知
- [ ] 複数ユーザーでのデータ共有
- [ ] Open Meteo APIとの連携（天気予報）
- [ ] Home Assistant連携の強化
- [ ] 成長グラフの可視化
- [ ] ダークモード対応

## 📝 ライセンス

このプロジェクトは [MIT License](LICENSE) の下でライセンスされています。

## 🙏 謝辞

- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Dexie.js](https://dexie.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

## 📧 お問い合わせ

質問や提案がある場合は、[GitHub Issues](https://github.com/flat-lw/plalog/issues) で報告してください。

---

Made with 🌱 for plant lovers
