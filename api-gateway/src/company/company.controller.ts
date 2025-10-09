import { Controller, Post, Body, Get, Param, Query, Delete, Put, UseGuards } from '@nestjs/common';
import { GrpcClientService } from '../grpc-clients/grpc-client.service';
import callGrpc from '../utils/callGrpc';
import { RegisterCompanyDto } from './dto/create.company.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';



@Controller('company')
// @UseGuards(JwtAuthGuard)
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
    // @Roles(Role.ADMIN)
    // @UseGuards(RolesGuard)
    async register(@Body() body: RegisterCompanyDto) {
        return await callGrpc(
            () => this.getCompanyService(),
            'RegisterCompany',
            body,
            'Failed to register company'
        );
    }

    @Get('lists')
    async getAllCompanyList(
        @Query('page') page?: number,
        @Query('pageSize') pageSize?: number,
        @Query('search') search?: string
    ) {
        return await callGrpc(
            () => this.getCompanyService(),
            'ListCompanies',
            {
                page: page ? Number(page) : 1,
                pageSize: pageSize ? Number(pageSize) : 10,
                search: search || ''
            },
            'Failed to get company list'
        );
    }
    @UseGuards(JwtAuthGuard)
    @Get(':companyId')
    async getCompanyDetailById(@Param('companyId') companyId: number) {
        console.log(companyId, "companyId");
        return await callGrpc(
            () => this.getCompanyService(),
            'GetCompany',
            { companyId: companyId },
            'Failed to get company'
        );
    }

    @Delete('delete/:companyId')
    async deleteCompanyById(@Param('companyId') companyId: number) {
        return await callGrpc(
            () => this.getCompanyService(),
            'DeleteCompany',
            { companyId: companyId },
            'Failed to delete the company'
        );
    }

    @Put('update/:companyId')
    async updateCompanyById(
        @Param('companyId') companyId: number,
        @Body() body: RegisterCompanyDto
    ) {
        const payload = { companyId: Number(companyId), ...body };
        return callGrpc(
            () => this.getCompanyService(),
            'UpdateCompany',
            payload,
            'Failed to update the company'
        );
    }


}
