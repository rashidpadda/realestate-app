import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientGrpc, ClientOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { EnvConfigService } from 'libs/config/src';

@Injectable()
export class GrpcClientService implements OnModuleInit {
    private readonly logger = new Logger(GrpcClientService.name);
    private services: Record<string, any> = {};

    constructor(private readonly config: EnvConfigService) { }

    async onModuleInit() {
        // Define multiple services
        const grpcServices = [
            {
                name: 'UsersService',
                pkg: 'users',
                proto: join(process.cwd(), 'proto/users.proto'),
                host: this.config.get('GRPC_USERS_HOST', 'localhost'),
                port: this.config.get('GRPC_USERS_PORT', '50051'),
            },
            {
                name: 'CompanyService',
                pkg: 'company',
                proto: join(process.cwd(), 'proto/company.proto'),
                host: this.config.get('GRPC_COMPANY_HOST', 'localhost'),
                port: this.config.get('GRPC_COMPANY_PORT', '50052'),
            },
        ];

        const { ClientProxyFactory } = await import('@nestjs/microservices');

        for (const svc of grpcServices) {
            try {
                const options: ClientOptions = {
                    transport: Transport.GRPC,
                    options: {
                        package: svc.pkg,
                        protoPath: svc.proto,
                        url: `${svc.host}:${svc.port}`,
                    },
                };

                const client = (ClientProxyFactory.create(options) as unknown) as ClientGrpc;

                // Wait for client to be ready
                const grpcClient = (client as any)?.grpcClient;
                if (grpcClient?.waitForReady) {
                    await new Promise<void>((resolve, reject) => {
                        grpcClient.waitForReady(Date.now() + 5000, (err: any) => {
                            if (err) {
                                this.logger.error(`❌ ${svc.name} failed to connect: ${err.message}`);
                                // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
                                reject(new Error(`Failed to connect to ${svc.name}: ${err.message}`));
                            } else {
                                this.logger.log(`✅ ${svc.name} connected at ${svc.host}:${svc.port}`);
                                resolve();
                            }
                        });
                    });
                }

                this.services[svc.name] = client.getService<any>(svc.name);
            } catch (err) {
                this.logger.error(`Error initializing ${svc.name}: ${err instanceof Error ? err.message : String(err)}`);
            }
        }

        // Log summary
        this.logger.log(
            `gRPC services initialized: ${Object.keys(this.services).join(', ') || 'None'}`,
        );
    }

    getService<T = any>(serviceName: string): T {
        const service = this.services[serviceName];
        if (!service) {
            this.logger.warn(`⚠️ Requested gRPC service not found: ${serviceName}`);
        }
        return service;
    }
}
