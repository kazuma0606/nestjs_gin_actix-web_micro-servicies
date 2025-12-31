# NestJS + Go + Rust GraphQL & gRPC Microservices Test

このプロジェクトは、NestJS、Go（Gin）、Rust（Actix-web）の3つのサーバーをGraphQLとgRPCで連携させるテスト環境です。

## 構成

- **NestJS Server** (Port 3000): メインサーバー。GoとRustのマイクロサービスにGraphQLクエリとgRPC通信を送信
- **Go Service**:
  - Port 4000: GraphQLサーバー（Gin）
  - Port 4001: gRPCサーバー
- **Rust Service**:
  - Port 5000: GraphQLサーバー（Actix-web）
  - Port 5001: gRPCサーバー（Tonic）

## セットアップと起動

### 1. Goサーバーの起動（GraphQL + gRPC）

```bash
cd go-service
go run main.go grpc_server.go
```

### 2. Rustサーバーの起動（GraphQL + gRPC）

```bash
cd rust-service
cargo run
```

### 3. NestJSサーバーの起動

```bash
cd nestjs-server
npm start
```

## テスト方法

### GraphQLテスト

#### 各サーバーの直接テスト

#### Goサーバー (http://localhost:4000/graphql)
```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ hello }"}'
```

#### Rustサーバー (http://localhost:5000/graphql)
```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ hello }"}'
```

### NestJSメインサーバー経由でのテスト

NestJSサーバーのGraphQLプレイグラウンド (http://localhost:3000/graphql) で以下のクエリを実行:

```graphql
query {
  hello
  testGoService
  testRustService
}
```

または、curlでテスト:

```bash
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ testGoService }"}'

curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ testRustService }"}'
```

### gRPCテスト

NestJSメインサーバー経由でgRPCサービスをテスト:

```graphql
query {
  testGoGrpcService
  testRustGrpcService
}
```

または、curlでテスト:

```bash
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ testGoGrpcService }"}'

curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ testRustGrpcService }"}'
```

## 期待される結果

### GraphQL
- `testGoService`: GoサービスからのGraphQLレスポンスをJSON形式で返す
- `testRustService`: RustサービスからのGraphQLレスポンスをJSON形式で返す

### gRPC
- `testGoGrpcService`: GoサービスからのgRPCレスポンスを返す（例: "Go gRPC Response: Hello from Go gRPC Service! (Request: NestJS)"）
- `testRustGrpcService`: RustサービスからのgRPCレスポンスを返す（例: "Rust gRPC Response: Hello from Rust gRPC Service! (Request: NestJS)"）

## プロトコルバッファ

gRPC通信には共通のprotoファイル（`proto/hello.proto`）を使用しています。
