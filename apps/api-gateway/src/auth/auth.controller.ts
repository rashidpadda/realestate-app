import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import { firstValueFrom } from 'rxjs';

@Controller('auth')
export class AuthController {
    private authService: any;

    constructor(private readonly grpcClientService: GrpcClientService) { }

    private getAuthService() {
        if (!this.authService) {
            this.authService = this.grpcClientService.getService<any>('AuthService');
        }
        return this.authService;
    }


    @Post('signup')
    async Register(@Body() body: any) {
        try {
            const obs$ = this.getAuthService().Register(body);
            return await firstValueFrom(obs$);
        } catch (error) {
            return { success: false, error: error?.details || error?.message || String(error), message: 'Failed to create user' };
        }
    }
}
