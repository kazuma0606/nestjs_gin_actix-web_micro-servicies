import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MicroserviceService {
  async queryGoService(): Promise<string> {
    try {
      const response = await axios.post('http://localhost:4000/graphql', {
        query: '{ hello }',
      });
      return `Go Service Response: ${JSON.stringify(response.data)}`;
    } catch (error) {
      return `Error connecting to Go service: ${error.message}`;
    }
  }

  async queryRustService(): Promise<string> {
    try {
      const response = await axios.post('http://localhost:5000/graphql', {
        query: '{ hello }',
      });
      return `Rust Service Response: ${JSON.stringify(response.data)}`;
    } catch (error) {
      return `Error connecting to Rust service: ${error.message}`;
    }
  }
}
