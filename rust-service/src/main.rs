use actix_cors::Cors;
use actix_web::{web, App, HttpServer, HttpResponse, Result};
use async_graphql::{
    http::{playground_source, GraphQLPlaygroundConfig},
    EmptyMutation, EmptySubscription, Object, Schema,
};
use async_graphql_actix_web::{GraphQLRequest, GraphQLResponse};
use serde_json::json;
use tonic::{transport::Server, Request, Response, Status};

pub mod hello {
    tonic::include_proto!("hello");
}

use hello::hello_service_server::{HelloService, HelloServiceServer};
use hello::{HelloRequest, HelloResponse};

pub struct MyHelloService;

#[tonic::async_trait]
impl HelloService for MyHelloService {
    async fn say_hello(
        &self,
        request: Request<HelloRequest>,
    ) -> std::result::Result<Response<HelloResponse>, Status> {
        let name = request.into_inner().name;
        let reply = HelloResponse {
            message: format!("Hello from Rust gRPC Service! (Request: {})", name),
        };
        Ok(Response::new(reply))
    }
}

async fn start_grpc_server() -> std::result::Result<(), Box<dyn std::error::Error>> {
    let addr = "127.0.0.1:5001".parse()?;
    let hello_service = MyHelloService;

    println!("Rust gRPC Server is running on port 5001");

    Server::builder()
        .add_service(HelloServiceServer::new(hello_service))
        .serve(addr)
        .await?;

    Ok(())
}

struct Query;

#[Object]
impl Query {
    async fn hello(&self) -> String {
        "Hello from Rust GraphQL Service!".to_string()
    }
}

type ServiceSchema = Schema<Query, EmptyMutation, EmptySubscription>;

async fn graphql_handler(
    schema: web::Data<ServiceSchema>,
    req: GraphQLRequest,
) -> GraphQLResponse {
    schema.execute(req.into_inner()).await.into()
}

async fn graphql_playground() -> Result<HttpResponse> {
    let source = playground_source(GraphQLPlaygroundConfig::new("/graphql"));
    Ok(HttpResponse::Ok()
        .content_type("text/html; charset=utf-8")
        .body(source))
}

async fn index() -> Result<HttpResponse> {
    Ok(HttpResponse::Ok().json(json!({
        "message": "Rust GraphQL Server"
    })))
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let schema = Schema::build(Query, EmptyMutation, EmptySubscription)
        .finish();

    // Start gRPC server in a separate task
    tokio::spawn(async {
        if let Err(e) = start_grpc_server().await {
            eprintln!("gRPC server error: {}", e);
        }
    });

    println!("Rust GraphQL Server is running on http://localhost:5000");
    println!("GraphQL Playground: http://localhost:5000");

    HttpServer::new(move || {
        App::new()
            .wrap(
                Cors::default()
                    .allow_any_origin()
                    .allow_any_method()
                    .allow_any_header()
            )
            .app_data(web::Data::new(schema.clone()))
            .route("/", web::get().to(index))
            .route("/graphql", web::post().to(graphql_handler))
            .route("/", web::get().to(graphql_playground))
    })
    .bind(("127.0.0.1", 5000))?
    .run()
    .await
}
