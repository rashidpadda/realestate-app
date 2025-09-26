import { Controller, Post, Body } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import { CreateUserDto } from './dto/create.user.dto';
import { LoginUserDto } from './dto/login.user.dto';
import { Verify2FADto } from './dto/verify2fa.dto';
import callGrpc from '../utils/callGrpc';
import { LogoutDto } from './dto/logout.user.dto';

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
    async register(@Body() body: CreateUserDto) {
        return await callGrpc(
            () => this.getAuthService(),
            'Register',
            body,
            'Failed to create user'
        );

    }

    @Post('signin')
    async login(@Body() { userName, password }: LoginUserDto) {
        return callGrpc(
            () => this.getAuthService(),
            'Login',
            { userName, password },
            'Login failed'
        );
    }

    @Post('verify-2fa')
    async verify2FA(@Body() { token, otp }: Verify2FADto) {
        return await callGrpc(
            () => this.getAuthService(),
            'Verify2FA',
            { token, otp },
            'Invalid 2FA code'
        );
    }


    @Post('logout')
    async logout(@Body() body: LogoutDto) {
        if (!body) {
            throw new Error('user_id is required');
        }
        return await callGrpc(
            () => this.getAuthService(),
            'Logout',
            body,
            'Failed to logout'
        );
    }

    // @Post('refresh')
    // async refresh(@Body() body: authInterface.RefreshTokenRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'RefreshToken',
    //         body,
    //         'Failed to refresh token'
    //     );
    // }

    // @Post('validate')
    // async validate(@Body() body: authInterface.ValidateTokenRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'ValidateToken',
    //         body,
    //         'Failed to validate token'
    //     );
    // }

    // @Post('request-password-reset')
    // async requestPasswordReset(@Body() body: authInterface.RequestPasswordResetRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'RequestPasswordReset',
    //         body,
    //         'Failed to request password reset'
    //     );
    // }

    // @Post('reset-password')
    // async resetPassword(@Body() body: authInterface.ResetPasswordRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'ResetPassword',
    //         body,
    //         'Failed to reset password'
    //     );
    // }

    // @Post('change-password')
    // async changePassword(@Body() body: authInterface.ChangePasswordRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'ChangePassword',
    //         body,
    //         'Failed to change password'
    //     );
    // }

    // @Post('generate-2fa')
    // async generate2FA(@Body() body: authInterface.Generate2FARequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'Generate2FA',
    //         body,
    //         'Failed to generate 2FA secret'
    //     );
    // }

    // @Post('verify-2fa')
    // async verify2FA(@Body() body: authInterface.Verify2FARequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'Verify2FA',
    //         body,
    //         'Invalid 2FA code'
    //     );
    // }

    // @Post('verify-email')
    // async verifyEmail(@Body() body: authInterface.VerifyEmailRequestInterface) {
    //     return await callGrpc(
    //         () => this.getAuthService(),
    //         'VerifyEmail',
    //         body,
    //         'Failed to verify email'
    //     );
    // }



}
