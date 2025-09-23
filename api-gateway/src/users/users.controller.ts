import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import { firstValueFrom } from 'rxjs';

@Controller('users')
export class UsersController {
    private usersService: any;

    constructor(private readonly grpcClientService: GrpcClientService) { }

    private getUsersService() {
        if (!this.usersService) {
            this.usersService = this.grpcClientService.getService<any>('UsersService');
        }
        return this.usersService;
    }

    @Get(':id')
    async getUser(@Param('id') id: string) {
        const obs$ = this.getUsersService().GetUser({ id: Number(id) });
        return await firstValueFrom(obs$);
    }

}
