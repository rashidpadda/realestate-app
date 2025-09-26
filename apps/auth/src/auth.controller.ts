import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import type {
  RegisterRequestInterface,
  LoginRequestInterface,
  Verify2FARequestInterface,
  LogoutRequestInterface
} from './interface/index.interface';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @GrpcMethod('AuthService', 'Register')
  createUser(registerRequest: RegisterRequestInterface) {
    return this.authService.create(registerRequest);
  }

  @GrpcMethod('AuthService', 'Login')
  signInUser(signInData: LoginRequestInterface) {
    return this.authService.signIn(signInData);
  }

  @GrpcMethod('AuthService', 'Verify2FA')
  verify2FaLogin(verify2FAData: Verify2FARequestInterface) {
    return this.authService.verify2FaLogin(verify2FAData);
  }

  @GrpcMethod('AuthService', 'Logout')
  async userLogout(logoutRequestData: LogoutRequestInterface): Promise<any> {
    return this.authService.userLogout(logoutRequestData);
  }
}
