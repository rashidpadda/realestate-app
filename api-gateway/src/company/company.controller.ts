import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import callGrpc from '../utils/callGrpc';
import { RegisterCompanyDto } from './dto/create.company.dto';

@Controller('company')
export class CompanyController {
    private companyService: any;

    constructor(private readonly grpcClientService: GrpcClientService) { }

    private getCompanyService() {
        if (!this.companyService) {
            this.companyService = this.grpcClientService.getService<any>('CompanyService');
        }
        return this.companyService;
    }

    @Post('register')
    async register(@Body() body: RegisterCompanyDto) {
        return await callGrpc(
            () => this.getCompanyService(),
            'RegisterCompany',
            body,
            'Failed to register company'
        );

    }

    @Get(':companyId')
    async getCompanyDetailById(@Param('companyId') companyId: number) {
        return await callGrpc(
            () => this.getCompanyService(),
            'GetCompany',
            { companyId: companyId },
            'Failed to get company'
        );
    }

}
