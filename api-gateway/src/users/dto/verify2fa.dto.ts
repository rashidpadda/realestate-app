import { IsString, IsNotEmpty } from 'class-validator';

export class Verify2FADto {
    @IsString()
    @IsNotEmpty()
    otp: string;

    @IsString()
    @IsNotEmpty()
    token: string;
}
