import { Injectable } from '@nestjs/common';
import { RegisterCompanyInterface } from './interface/index.company.interface';
import { Company } from './entities/companies.model';
import { InjectModel } from '@nestjs/sequelize';
import { MicroserviceException } from 'libs/exception/microservice-exception';
import { ApiResponse } from 'libs/utils/apiResponse';
import { Op } from 'sequelize';
import { GlobalPagintion } from 'libs/interface/pagination.interface';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company)
    private readonly companyModel: typeof Company,

  ) { }

  async registerCompany(registerCompanyInterface: RegisterCompanyInterface) {
    try {
      const {
        companyName,
        companyEmail,
        companyTradeMark,
        noOfEmployees,
        address,
        city,
        state,
        country,
        phone,
        companyLogo,
        website,
        verified = false,
      } = registerCompanyInterface;

      // Check for existing company by unique fields
      const existingCompany = await this.companyModel.findOne({
        where: {
          [Op.or]: [
            { companyName },
            { companyEmail },
            ...(companyTradeMark ? [{ companyTradeMark }] : []),
          ],
        },
      });

      if (existingCompany) {
        if (existingCompany.companyName === companyName) {
          throw MicroserviceException.Conflict("Company with this name already exists");
        }
        if (existingCompany.companyEmail === companyEmail) {
          throw MicroserviceException.Conflict("Company with this email already exists");
        }
        if (companyTradeMark && existingCompany.companyTradeMark === companyTradeMark) {
          throw MicroserviceException.Conflict("Company with this trade mark already exists");
        }
      }

      // Create new company
      const company = await this.companyModel.create({
        companyName,
        companyEmail,
        companyTradeMark,
        noOfEmployees,
        address,
        city,
        state,
        country,
        phone,
        companyLogo,
        website,
        verified,
      });


      const companyData = {
        // companyId: company.companyId,
        companyName: company.companyName,
        companyEmail: company.companyEmail,
        companyTradeMark: company.companyTradeMark,
        website: company.website,
        companyLogo: company.companyLogo,
        verified: company.verified
      };

      return new ApiResponse(
        "Company registered successfully",
        201,
        companyData,
        undefined,
        '',
        true
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error.message || "An unexpected error occurred",
      );
    }
  }


  async getCompanyDetailById(companyId: number) {
    try {
      const company = await this.companyModel.findOne({ where: { companyId } });

      if (!company) {
        throw MicroserviceException.NotFound('Company not found');
      }

      const getCompanyData = {
        companyId: company.companyId?.toString(),
        companyName: company.companyName,
        companyEmail: company.companyEmail,
        companyTradeMark: company.companyTradeMark,
        verified: company.verified,
        noOfEmployees: company.noOfEmployees,
        address: company.address,
        city: company.city,
        state: company.state,
        country: company.country,
        phone: company.phone,
        companyLogo: company.companyLogo,
        website: company.website,
      };

      return new ApiResponse(
        'Company fetched successfully',
        200,
        getCompanyData,
        undefined,
        '',
        true
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error.message || 'An unexpected error occurred',
      );
    }
  }


  async getAllCompaniesList(globalPagintion: GlobalPagintion) {
    const { page, pageSize, search = '' } = globalPagintion;
    try {
      const whereClause: any = {};

      if (search && search.trim() !== '') {
        // Assuming companyName and companyEmail are searchable fields
        whereClause['$or'] = [
          { companyName: { $like: `%${search}%` } },
          { companyEmail: { $like: `%${search}%` } },
          { companyTradeMark: { $like: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * pageSize;
      const { rows: companies, count: total } = await this.companyModel.findAndCountAll({
        where: whereClause,
        offset,
        limit: pageSize,
        order: [['companyId', 'DESC']]
      });

      // Map companies to the expected GetCompanyData format
      const data = companies.map((company: any) => ({
        companyId: company.companyId?.toString(),
        companyName: company.companyName,
        companyEmail: company.companyEmail,
        companyTradeMark: company.companyTradeMark,
        verified: company.verified,
        noOfEmployees: company.noOfEmployees,
        address: company.address,
        city: company.city,
        state: company.state,
        country: company.country,
        phone: company.phone,
        companyLogo: company.companyLogo,
        website: company.website,
      }));

      return new ApiResponse(
        'Companies fetched successfully',
        200,
        data,
        {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        },
        '',
        true,
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error.message || 'An unexpected error occurred',
      );
    }
  }

  async updateCompanyById(
    companyId: number,
    updateData: RegisterCompanyInterface
  ) {
    try {
      const [affectedRows, [updatedCompany]] = await this.companyModel.update(
        updateData,
        {
          where: { companyId },
          returning: true,
        }
      );

      if (!affectedRows || !updatedCompany) {
        throw MicroserviceException.NotFound('Company not found');
      }

      // Map only the required fields
      const responseData = {
        companyId: updatedCompany.companyId?.toString(),
        companyName: updatedCompany.companyName,
        companyEmail: updatedCompany.companyEmail,
        companyTradeMark: updatedCompany.companyTradeMark,
        verified: updatedCompany.verified,
        noOfEmployees: updatedCompany.noOfEmployees,
        address: updatedCompany.address,
        city: updatedCompany.city,
        state: updatedCompany.state,
        country: updatedCompany.country,
        phone: updatedCompany.phone,
        companyLogo: updatedCompany.companyLogo,
        website: updatedCompany.website,
      };

      return new ApiResponse(
        'Company updated successfully',
        200,
        responseData,
        undefined,
        '',
        true
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error?.message || 'An unexpected error occurred'
      );
    }
  }



  async deleteCompanyById(companyId: number) {
    try {
      const company = await this.companyModel.findOne({ where: { companyId } });

      if (!company) {
        throw MicroserviceException.NotFound('Company not found');
      }

      await company.destroy();

      return new ApiResponse(
        'Company deleted successfully',
        200,
        null,
        undefined,
        '',
        true
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error.message || 'An unexpected error occurred'
      );
    }
  }




}


