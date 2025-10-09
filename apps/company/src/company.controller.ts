import { Controller } from '@nestjs/common';
import { CompanyService } from './company.service';
import { GrpcMethod } from '@nestjs/microservices';
import type { RegisterCompanyInterface } from './interface/index.company.interface';
import { GlobalPagintion } from 'libs/interface/pagination.interface';

@Controller()
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @GrpcMethod('CompanyService', 'RegisterCompany')
  registerCompany(registerCompanyData: RegisterCompanyInterface) {
    return this.companyService.registerCompany(registerCompanyData);
  }

  @GrpcMethod('CompanyService', 'GetCompany')
  getCompanyDetailById(data: { companyId: number }) {
    console.log(data, 'data');
    return this.companyService.getCompanyDetailById(data.companyId);
  }
  @GrpcMethod('CompanyService', 'ListCompanies')
  getAllCompaniesList(globalPagintion: GlobalPagintion) {
    return this.companyService.getAllCompaniesList(globalPagintion);
  }

  @GrpcMethod('CompanyService', 'DeleteCompany')
  deleteCompanyById(data: { companyId: number }) {
    return this.companyService.deleteCompanyById(data.companyId);
  }

  @GrpcMethod('CompanyService', 'UpdateCompany')
  updateCompanyById(data: { companyId: number } & RegisterCompanyInterface) {
    const { companyId, ...updateData } = data;
    return this.companyService.updateCompanyById(companyId, updateData as RegisterCompanyInterface);
  }
}
