import { Module } from '@nestjs/common';
import { GrpcClientService } from './grpc-client.service';

@Module({
    providers: [GrpcClientService],
    exports: [GrpcClientService], // 👈 allow other modules to use it
})
export class GrpcClientModule { }
