import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator';

export class LoginUserDto {
    @IsNotEmpty({ message: 'Email or UserName is required' })
    @IsString()
    userName: string;

    @IsNotEmpty({ message: 'Password is required' })
    @IsString()
    @MinLength(6, { message: 'Password must be at least 6 characters' })
    password: string;

    @IsOptional()
    @IsString()
    twoFactorCode?: string;
}
