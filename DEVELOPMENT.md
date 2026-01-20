# Mochi言語 開発ドキュメント

## プロジェクト概要

**Mochi（もち）** は TypeScript + Bun で実装された静的型付けオブジェクト指向プログラミング言語です。

## 現在の状態

### 完了済み

- [x] Lexer（字句解析器）
- [x] Parser（構文解析器）
- [x] Type Checker（型検査器）
- [x] Interpreter（インタプリタ）
- [x] REPL
- [x] CLI
- [x] VSCode拡張（シンタックスハイライト）
- [x] Biome lint設定
- [x] TypeScript型チェック設定
- [x] テスト（75件全てパス）

### 実装済み機能

| 機能 | 状態 |
|------|------|
| 基本型（int, float, string, bool, null） | ✅ |
| 配列（Array<T>） | ✅ |
| 変数宣言（let, const） | ✅ |
| 制御構文（if/else, while, for） | ✅ |
| 関数定義・呼び出し | ✅ |
| ラムダ式 | ✅ |
| クラス定義 | ✅ |
| 継承（extends, super） | ✅ |
| 高階関数（map, filter, reduce） | ✅ |
| 組み込み関数（print, len, abs, etc.） | ✅ |

## コマンド

```bash
# REPL起動
bun start

# ファイル実行
bun start examples/hello.mochi

# テスト実行
bun test

# 型チェック
bun typecheck

# Lint
bunx lint
```

## ディレクトリ構成

```
src/
├── index.ts                 # CLIエントリーポイント
├── lexer/
│   ├── token.ts             # トークン型定義
│   ├── keywords.ts          # キーワードマップ
│   └── lexer.ts             # Lexer本体
├── parser/
│   ├── ast.ts               # ASTノード定義
│   └── parser.ts            # Parser本体
├── types/
│   ├── environment.ts       # 型環境・型定義
│   └── checker.ts           # Type Checker本体
├── interpreter/
│   ├── values.ts            # 実行時の値定義
│   ├── environment.ts       # 実行環境
│   ├── builtins.ts          # 組み込み関数
│   └── interpreter.ts       # Interpreter本体
└── repl/
    └── repl.ts              # REPL

src/**/*.test.ts             # テストコード（各モジュールと同じディレクトリ）
examples/                    # サンプルプログラム
vscode-mochi/                # VSCode拡張
```

## 設定ファイル

| ファイル | 用途 |
|----------|------|
| `tsconfig.json` | TypeScript設定（*.test.tsを除外） |
| `biome.json` | Biome lint設定（anyとnon-null assertionは警告） |

## Lintの警告について

現在以下の警告が残っています（意図的に警告レベルに設定）:

- `noExplicitAny`: catch節の`error: any`など
- `noNonNullAssertion`: Map.get()後の`!`など

これらは実行時に問題ないパターンで使用しているため、警告のままにしています。

## 今後の拡張候補

### 優先度高
- [ ] エラーメッセージに行番号・列番号を含める
- [ ] より詳細な型エラーメッセージ
- [ ] breakとcontinue文

### 優先度中
- [ ] インターフェース/トレイト
- [ ] ジェネリクス
- [ ] パターンマッチング
- [ ] モジュールシステム（import/export）

### 優先度低
- [ ] 例外処理（try/catch）
- [ ] 非同期処理（async/await）
- [ ] 標準ライブラリ拡充

## アーキテクチャ

```
ソースコード (.mochi)
    ↓
┌─────────────────┐
│  Lexer          │  文字列 → トークン列
└─────────────────┘
    ↓
┌─────────────────┐
│  Parser         │  トークン列 → AST
└─────────────────┘
    ↓
┌─────────────────┐
│  Type Checker   │  AST → 型エラー検出
└─────────────────┘
    ↓
┌─────────────────┐
│  Interpreter    │  AST → 実行結果
└─────────────────┘
```

## 重要な実装ポイント

### 1. キーワード判定での Object.prototype 対策
`src/lexer/keywords.ts` で `Object.hasOwn()` を使用して、`toString` などのプロトタイプメソッドとの衝突を回避。

### 2. クラスメソッドの this バインディング
`src/interpreter/interpreter.ts` の `callMethod()` で `this.currentThis` を設定してメソッド内から `this` を参照可能に。

### 3. TypeScript の noUncheckedIndexedAccess 対応
配列アクセス時に `as Type` でキャストすることで、厳格な型チェックに対応。

## テスト

```bash
# 全テスト実行
bun test

# 特定のテストファイル
bun test src/lexer/lexer.test.ts
bun test src/parser/parser.test.ts
bun test src/interpreter/interpreter.test.ts
```

## VSCode拡張のインストール

```bash
cd vscode-mochi
# VSCodeの拡張機能フォルダにコピー
# macOS: ~/.vscode/extensions/
# Windows: %USERPROFILE%\.vscode\extensions\
```

## 最終更新

- 日付: 2026-01-20
- コミット: `c8fff93` - Implement Mochi programming language with TypeScript type checking
- 状態: 全機能実装完了、75テストパス、型チェック通過
