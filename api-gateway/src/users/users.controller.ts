import { Controller, Get, Param, Post, Body, Query, Put, Delete } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import callGrpc from '../utils/callGrpc';
import { UpdateUserDto } from './dto/update.user.dto';
import { CreateUserDto } from './dto/create.user.dto';
import { LoginUserDto } from './dto/login.user.dto';
import { Verify2FADto } from './dto/verify2fa.dto';
import { LogoutDto } from './dto/logout.user.dto';

@Controller('user')
export class UsersController {
    private usersService: any;

    constructor(private readonly grpcClientService: GrpcClientService) { }

    private getUsersService() {
        if (!this.usersService) {
            this.usersService = this.grpcClientService.getService<any>('UsersService');
        }
        return this.usersService;
    }


    @Post('signup')
    async register(@Body() body: CreateUserDto) {
        return await callGrpc(
            () => this.getUsersService(),
            'Register',
            body,
            'Failed to create user'
        );

    }

    @Post('signin')
    async login(@Body() { userName, password }: LoginUserDto) {
        return callGrpc(
            () => this.getUsersService(),
            'Login',
            { userName, password },
            'Login failed'
        );
    }

    @Post('verify-2fa')
    async verify2FA(@Body() { token, otp }: Verify2FADto) {
        return await callGrpc(
            () => this.getUsersService(),
            'Verify2FA',
            { token, otp },
            'Invalid 2FA code'
        );
    }


    @Post('logout')
    async logout(@Body() body: LogoutDto) {
        console.log(body, "body")
        if (!body) {
            throw new Error('userId is required');
        }
        return await callGrpc(
            () => this.getUsersService(),
            'Logout',
            body,
            'Failed to logout'
        );
    }

    @Get('list')
    async getAllUsers(
        @Query('page') page?: number,
        @Query('pageSize') pageSize?: number,
        @Query('search') search?: string
    ) {
        return await callGrpc(
            () => this.getUsersService(),
            'ListUsers',
            {
                page: page ? Number(page) : 1,
                pageSize: pageSize ? Number(pageSize) : 10,
                search: search || ''
            },
            'Failed to fetch users'
        );
    }


    @Get(':userId')
    async getUserDetailById(@Param('userId') userId: number) {
        return await callGrpc(
            () => this.getUsersService(),
            'GetUser',
            { userId: userId },
            'Failed to get user'
        );
    }

    @Delete('delete/:userId')
    async deleteUserById(@Param('userId') userId: number) {
        return await callGrpc(
            () => this.getUsersService(),
            'DeleteUser',
            { userId: userId },
            'Failed to delete the user'
        );
    }

    @Put('update/:userId')
    async updateCompanyById(
        @Param('userId') userId: number,
        @Body() body: UpdateUserDto
    ) {
        const payload = { userId: Number(userId), ...body };
        return callGrpc(
            () => this.getUsersService(),
            'UpdateUser',
            payload,
            'Failed to update the user'
        );
    }

}
