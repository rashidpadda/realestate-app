import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthService } from './auth.service';


@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService
  ) { }

  @GrpcMethod('AuthService', 'Register')
  async createUser(data: any) {
    return await this.authService.create(data);
  }

  // @GrpcMethod('UsersService', 'GetUser')
  // async getUser(data: { id: number }) {
  //   const user = await this.usersService.findOne(data.id);
  // }
}
