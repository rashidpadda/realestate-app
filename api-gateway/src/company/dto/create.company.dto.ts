import {
    IsString,
    IsNotEmpty,
    IsEmail,
    MinLength,
    IsBoolean,
    IsOptional,
    IsInt
} from 'class-validator';

export class RegisterCompanyDto {
    @IsString()
    @IsNotEmpty()
    companyName: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty()
    companyEmail: string;

    @IsBoolean()
    @IsOptional()
    verified?: boolean; // default can be set in service → false

    @IsString()
    @IsOptional()
    companyTradeMark?: string;

    @IsInt()
    @IsOptional()
    noOfEmployees?: number;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    city?: string;

    @IsString()
    @IsOptional()
    state?: string;

    @IsString()
    @IsOptional()
    country?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    companyLogo?: string;

    @IsString()
    @IsOptional()
    website?: string;
}
