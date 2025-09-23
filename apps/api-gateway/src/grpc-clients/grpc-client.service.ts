import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc, Transport, ClientOptions } from '@nestjs/microservices';
import { join } from 'path';

@Injectable()
export class GrpcClientService implements OnModuleInit {
    private client: ClientGrpc;
    private services: Record<string, any> = {};

    async onModuleInit() {
        const options: ClientOptions = {
            transport: Transport.GRPC,
            options: {
                package: ['auth', 'users'],
                protoPath: [
                    join(process.cwd(), 'apps/api-gateway/src/proto/auth.proto'),
                    join(process.cwd(), 'apps/api-gateway/src/proto/users.proto'),
                ],
                url: process.env.GRPC_URL || 'localhost:50051',
            },
        };

        const { ClientProxyFactory } = await import('@nestjs/microservices');
        this.client = (ClientProxyFactory.create(options) as unknown) as ClientGrpc;

        // Defensive: Only wait for ready if grpcClient exists
        const grpcClient = (this.client as any)?.grpcClient;
        if (grpcClient && typeof grpcClient.waitForReady === 'function') {
            await new Promise<void>((resolve, reject) => {
                grpcClient.waitForReady(Date.now() + 5000, (err: any) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        } else {
            // Optionally log a warning or throw if grpcClient is missing
            // For now, just proceed
        }

        this.services['AuthService'] = this.client.getService<any>('AuthService');
        this.services['UsersService'] = this.client.getService<any>('UsersService');
    }

    getService<T = any>(serviceName: string): T {
        return this.services[serviceName];
    }
}
