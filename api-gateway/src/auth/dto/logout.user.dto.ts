import { IsString, IsNotEmpty } from 'class-validator';

export class LogoutDto {
    @IsString()
    @IsNotEmpty()
    user_id: string;

}