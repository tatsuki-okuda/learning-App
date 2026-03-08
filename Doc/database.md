# データベーススキーマ設計 (Database Schema)

LLM連動型Laravel学習アプリ向けの主要データベース設計です。ユーザーの学習状況や弱点をトラッキングし、AIによるパーソナライズされたクイズ生成に活用します。

---

## 1. `users` (ユーザーテーブル)
| カラム名 | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | BigInt(PK) | ユーザーID |
| `name` | String | ユーザー名 |
| `email` | String | メールアドレス |
| `password` | String | パスワードハッシュ |
| `created_at` | Timestamp | 登録日時 |
| `updated_at` | Timestamp | 更新日時 |

---

## 2. `chat_histories` (チャット履歴テーブル)
AI（Ollama）との質疑応答の履歴を保存します。
| カラム名 | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | BigInt(PK) | 履歴ID |
| `user_id` | BigInt(FK) | ユーザーID |
| `prompt` | Text | ユーザーが送信したプロンプト |
| `response` | Text | AIからの返答文 |
| `created_at` | Timestamp | 生成日時 |
| `updated_at` | Timestamp | 更新日時 |

---

## 3. `quiz_categories` (クイズカテゴリテーブル)
Laravelの学習分野（弱点分析用）のマスターテーブル。
| カラム名 | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | BigInt(PK) | カテゴリID |
| `name` | String | 分野名 (例: `Routing`, `Eloquent`, `Architecture`, `Testing`) |
| `description` | String | 分野の説明 |

---

## 4. `quizzes` (クイズデータテーブル)
AI生成やシステム固定のクイズ情報を保持します。
| カラム名 | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | BigInt(PK) | クイズID |
| `category_id` | BigInt(FK) | カテゴリID |
| `question` | Text | 問題文 |
| `options` | JSON | 選択肢データ（JSON配列） |
| `correct_idx` | Int | 正解の選択肢インデックス |
| `explanation`| Text | 解説文 |
| `difficulty` | Int | 難易度(1:基礎 - 5:発展) |
| `created_at` | Timestamp | 作成日時 |

---

## 5. `quiz_results` (クイズ回答履歴テーブル)
ユーザーの回答結果を保存し、弱点の分析に利用します。
| カラム名 | 型 | 説明 |
| :--- | :--- | :--- |
| `id` | BigInt(PK) | 成績ID |
| `user_id` | BigInt(FK) | ユーザーID |
| `quiz_category_id` | BigInt(FK)| 分析用カテゴリID |
| `is_correct` | Boolean | 正解したかどうか |
| `score` | Int | 難易度等に応じた獲得スコア |
| `answered_at`| Timestamp | 回答日時 |

※ 分析API (`Analytics API`) は、このテーブルから `user_id` 別・ `category_id` 別に `is_correct` の割合を集計し、トータルスコアや最も正答率が低い弱点分野を特定します。
