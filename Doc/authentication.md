# 認証設計 (Authentication Architecture)

本アプリケーションでは、バックエンド（Laravel）とフロントエンド（Next.js）が分離された環境において、もっともセキュアかつモダンな**「Laravel Sanctum API Token + Next.js HTTP Only Cookie」**による認証システムを採用します。

## 1. 認証アーキテクチャの概要

Next.js Server Actionsを活用することで、ブラウザ（JavaScript）側に認証トークンを一切露出させない仕組みを構築します。これにより、クロスサイトスクリプティング（XSS）攻撃によるトークン流出を根本的に防ぐことができます。

### 認証フロー

1. **ログイン実行**: ユーザーがNext.jsのクライアント画面（UI）でメールアドレスとパスワードを入力します。
2. **Server Action呼び出し**: 入力された認証情報は、Next.jsの「Server Action」(`POST /actions/authActions.ts`) へ送信されます。
3. **APIによるトークン発行**: Server Actionから背後のLaravel API (`POST /api/login`) へリクエストをプロキシします。
4. **トークンのセキュアな保存**: Laravelでの認証に成功し、Laravel Sanctumから**APIトークン（プレーンテキスト）**が返却されると、Next.jsのServer Actionはそれを**HTTP Only**かつ**Secure**属性を設定したCookieに保存します。
5. **認証済みAPI通信**: その後、保護されたAPIへリクエストを送る場合、Next.jsのServer Action内でCookieからトークンを取り出し、リクエストヘッダに `Authorization: Bearer <token>` を自動付与してLaravelへ送ります。
6. **ログアウト**: ユーザーがログアウトボタンを押すと、Server Actionを経由してLaravel API(`POST /api/logout`)で該当のトークンを失効（削除）させ、同時にNext.jsのCookieも破棄します。

---

## 2. バックエンド (Laravel) の実装設計

Laravelは純粋なAPIサーバーとして振る舞い、画面（セッション）に依存しないトークン認証を提供します。

### 導入コンポーネント
- **Laravel Sanctum**: トークンの発行と検証を担当します。導入設定を反映し、`$user->createToken()` でトークンを生成します。
- **User モデル**: `HasApiTokens` トレイトを付与し、APIトークン関連のメソッドを利用可能にします。
- **ミドルウェア**: 保護すべきルート（チャット、クイズ等）には `auth:sanctum` ミドルウェアを適用します。

### API エンドポイント
以下のようなエンドポイントをコントローラーに実装し、型安全（`declare(strict_types=1)`）を遵守します。

| メソッド | エンドポイント | 説明 | 要認証 |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | メールアドレス・パスワードを検証し、APIトークンを発行する | - |
| `POST` | `/api/logout` | 受け取ったトークンをDBから削除（失効）させる | ◯ (`auth:sanctum`) |
| `GET` | `/api/user` | 現在認証されているユーザー情報を取得する | ◯ (`auth:sanctum`) |

---

## 3. フロントエンド (Next.js) の実装設計

フロントエンドは、ユーザーからの入力を受け取って画面を描画する役割と、中間層としてブラウザとLaravel間のセキュアな橋渡しをする役割を担います。

### コンポーネントおよびファイル構成

- **`src/actions/authActions.ts` (Server Actions)**
  - `loginAction`: フォームデータを受け取り、Laravel APIの `/api/login` へリクエスト。成功時 `cookies().set('api_token', ...)` で書き込み。
  - `logoutAction`: Laravel APIの `/api/logout` を叩いてトークンを無効化し、`cookies().delete('api_token')` で破棄。
  - `checkAuthAction` / `getUser`: Cookieからトークンを取得し、有効なユーザーが存在するかチェック。
- **`src/api/client.ts` (API Clientの拡張)**
  - Next.jsで定義している `apiClient` がリクエストを発行する前に、`cookies().get('api_token')` が存在すれば自動で `Authorization: Bearer` ヘッダを付加するインターセプター機能を実装。
- **`src/middleware.ts` (Next.js Middleware)**
  - `/` (アプリケーションの主要画面) 等、要認証のルートにアクセスされた際にCookieが存在するか確認し、なければログイン画面(`/login`)にリダイレクトする Edge Middleware を設定。
- **`src/app/login/page.tsx` (Login UI)**
  - Container/Presentational パターンに則り、`LoginContainer` と `LoginForm` コンポーネントを作成。
  - `useActionState` や `useFormStatus` (またはReact 19 Hooks) を用いて、処理中のローディング表示やエラーメッセージを滑らかに実装。
