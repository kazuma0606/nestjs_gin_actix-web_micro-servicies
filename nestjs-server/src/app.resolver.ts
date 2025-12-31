import { Resolver, Query } from '@nestjs/graphql';
import { MicroserviceService } from './microservice.service';
import { GrpcService } from './grpc.service';

@Resolver()
export class AppResolver {
  constructor(
    private readonly microserviceService: MicroserviceService,
    private readonly grpcService: GrpcService,
  ) {}

  @Query(() => String)
  async testGoService(): Promise<string> {
    return this.microserviceService.queryGoService();
  }

  @Query(() => String)
  async testRustService(): Promise<string> {
    return this.microserviceService.queryRustService();
  }

  @Query(() => String)
  hello(): string {
    return 'Hello from NestJS Main Server!';
  }

  @Query(() => String)
  async testGoGrpcService(): Promise<string> {
    return this.grpcService.callGoService('NestJS');
  }

  @Query(() => String)
  async testRustGrpcService(): Promise<string> {
    return this.grpcService.callRustService('NestJS');
  }
}
