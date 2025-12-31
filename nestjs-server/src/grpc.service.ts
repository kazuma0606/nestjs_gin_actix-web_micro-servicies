import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc, Client, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { Observable } from 'rxjs';

interface HelloRequest {
  name: string;
}

interface HelloResponse {
  message: string;
}

interface HelloService {
  sayHello(data: HelloRequest): Observable<HelloResponse>;
}

@Injectable()
export class GrpcService implements OnModuleInit {
  @Client({
    transport: Transport.GRPC,
    options: {
      package: 'hello',
      protoPath: join(__dirname, '../proto/hello.proto'),
      url: 'localhost:4001',
    },
  })
  private goClient: ClientGrpc;

  @Client({
    transport: Transport.GRPC,
    options: {
      package: 'hello',
      protoPath: join(__dirname, '../proto/hello.proto'),
      url: 'localhost:5001',
    },
  })
  private rustClient: ClientGrpc;

  private goHelloService: HelloService;
  private rustHelloService: HelloService;

  onModuleInit() {
    this.goHelloService = this.goClient.getService<HelloService>('HelloService');
    this.rustHelloService = this.rustClient.getService<HelloService>('HelloService');
  }

  async callGoService(name: string): Promise<string> {
    try {
      const response = await new Promise<HelloResponse>((resolve, reject) => {
        this.goHelloService.sayHello({ name }).subscribe({
          next: (data) => resolve(data),
          error: (err) => reject(err),
        });
      });
      return `Go gRPC Response: ${response.message}`;
    } catch (error) {
      return `Error connecting to Go gRPC service: ${error.message}`;
    }
  }

  async callRustService(name: string): Promise<string> {
    try {
      const response = await new Promise<HelloResponse>((resolve, reject) => {
        this.rustHelloService.sayHello({ name }).subscribe({
          next: (data) => resolve(data),
          error: (err) => reject(err),
        });
      });
      return `Rust gRPC Response: ${response.message}`;
    } catch (error) {
      return `Error connecting to Rust gRPC service: ${error.message}`;
    }
  }
}
