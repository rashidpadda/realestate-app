import { Controller, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { GrpcMethod } from '@nestjs/microservices';
import { GlobalPagintion } from 'libs/interface/pagination.interface';
import type { LoginRequestInterface, LogoutRequestInterface, RegisterRequestInterface, Verify2FARequestInterface } from './interface/index.interface';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) { }


  @GrpcMethod('UsersService', 'Register')
  createUser(registerRequest: RegisterRequestInterface) {
    return this.usersService.create(registerRequest);
  }

  @GrpcMethod('UsersService', 'Login')
  signInUser(signInData: LoginRequestInterface) {
    return this.usersService.signIn(signInData);
  }

  @GrpcMethod('UsersService', 'Verify2FA')
  verify2FaLogin(verify2FAData: Verify2FARequestInterface) {
    return this.usersService.verify2FaLogin(verify2FAData);
  }

  @GrpcMethod('UsersService', 'Logout')
  async userLogout(logoutRequestData: LogoutRequestInterface) {
    return this.usersService.userLogout(logoutRequestData);
  }

  @GrpcMethod('UsersService', 'ListUsers')
  getAllUsers(globalPagintion: GlobalPagintion) {
    return this.usersService.getAllUsers(globalPagintion);
  }

}
