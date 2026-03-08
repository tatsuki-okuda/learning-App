# フロントエンドアーキテクチャ設計 (Next.js & Async React)

本プラットフォームのフロントエンドは、Next.jsの機能（App Router、Server Actions）を最大限に活用しつつ、パフォーマンスの問題をUIの「調整(Coordination)の問題」として捉える「Async React」のパラダイムを取り入れています。これにより、Fatコンポーネント化を防ぎつつ、ネットワーク通信の遅延を感じさせない滑らかなユーザー体験を実現します。

---

## 1. 全体構造 (Container / Presentational Pattern)

UIコンポーネントは、責務に応じて厳格に「Container (Smart)」と「Presentational (Dumb)」に分離されます。

### Presentational Components (Dumb Components)
- **役割**: UIの「見た目」と「ユーザーとのインタラクションの受け口」のみを担当します。
- **制約**:
  - 内部に独自の状態（`useState` や APIのレスポンスデータ等）や副作用（`useEffect`）を持ちません。
  - すべてのデータやコールバック関数（Action等）は、親の Container から `Props` として受け取ります。
  - このため、再利用が容易であり、Storybook等でのUIテストがシンプルになります。

### Container Components (Smart Components)
- **役割**: データの管理、Server Actionsの呼び出し、ローディングや楽観的更新(Optimistic Updates)の状態管理を担当します。
- **制約**:
  - HTMLのマークアップ（デザイン）は最小限に留め、実際の描画は子である Presentational Components に委譲します。
  - `<Suspense>` や `useOptimistic`, `useTransition`, `useActionState` などのHooksを活用し、非同期通信間の各種ステート（busy, loading, done）を管理します。

---

## 2. Server Actions によるデータ通信

これまでクライアント側で行っていた直接のAPI通信（`fetch`）は、**Next.js Server Actions** に隠蔽されます。

- **`src/actions/` ディレクトリ**:
  - ファイルの先頭に `"use server"` ディレクティブを付与し、クライアントから呼び出されるサーバーサイドの中継層を整備します。
  - Laravel (バックエンドAPI) との通信、認証情報の付与、およびエラーハンドリングを集約して行います。
  - レスポンスは標準フォーマット（例: `{ success: boolean, data?: T, error?: string }`）に統一し、クライアント側で型安全に扱えるようにします。

---

## 3. Async React の思想とトランジション制御

ネットワークを介する操作（Event → Update → Render → Commit）の間にある非同期の空白期間を、過度なローディングスピナー等で埋めるのではなく、アニメーションや楽観的UI更新を用いて滑らかに繋ぎます。

- **トランジション (`useTransition` / `startTransition`)**:
  - 優先度の低い状態更新をトランジションとしてマークし、UIのハングアップを防ぎます。
- **楽観的UI更新 (`useOptimistic`)**:
  - ユーザーがアクション（例: チャットの送信、クイズの回答）を行った際、サーバーからの応答を待たずにUIを即座に次の状態へ移行させます。レスポンスが返ってきた段階で正しい状態に解決（revert または commit）されます。
- **Action Props Pattern**:
  - Presentational Component へは `action={handleAction}` のようにアクションをPropsとして渡し、コンポーネント側でクリック時にトランジションを発火させるパターンを用います。これにより、コンポーネントを利用する側（Container）のコードが宣言的になります。

---

## 4. ディレクトリ構成概要

```text
frontend/src/
 ├── actions/              # Server Actions (ex: chatActions.ts, quizActions.ts)
 ├── api/                  # 汎用的なfetchラッパーなど (Server Action内部で利用)
 ├── app/                  # App Routerの設定、ページコンポーネント
 ├── components/
 │    ├── UI/              # 汎用的なデザイン部品 (Card, Button 等)
 │    └── Features/        # 機能単位のまとまり (Chat, Quiz, Mentorship)
 │         ├── Chat/
 │         │    ├── ChatContainer.tsx    # 状態管理・アクション制御 (Smart)
 │         │    ├── ChatWindow.tsx       # UI描画 (Dumb)
 │         │    └── Chat.module.css
 │         ...
 ├── hooks/                # 共通のカスタムフック
 └── types/                # TypeScript型定義
```

このアーキテクチャにより、UI部品としての再利用性を高めながらも、複雑になりがちな非同期通信やエラーハンドリングを安全かつ宣言的に記述することが可能になります。
