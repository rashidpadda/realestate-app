import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { GlobalPagintion } from 'libs/interface/pagination.interface';
import { User } from './entities/user.model';
import { LoginRequestInterface, LogoutRequestInterface, RegisterRequestInterface, Verify2FARequestInterface } from './interface/index.interface';
import { MicroserviceException } from 'libs/exception/microservice-exception';
import { Op } from 'sequelize';
import { User2faService } from './user-twofa.service';
import { JwtService } from '@nestjs/jwt';
import { CustomCacheService } from 'cache/custom.cache.service';
import * as bcrypt from 'bcryptjs';
import { UsersTwoFAStatus } from './enum/user.role';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private user2faService: User2faService,
    private readonly jwtService: JwtService,
    private cacheService: CustomCacheService,

  ) { }

  async getAllUsers(globalPagintion: GlobalPagintion) {
    try {
      const { page, pageSize, search } = globalPagintion
      const whereClause: any = {};

      if (search && search.trim() !== '') {
        // Assuming companyName and companyEmail are searchable fields
        whereClause['$or'] = [
          { userName: { $like: `%${search}%` } },
          { email: { $like: `%${search}%` } },
          { firstName: { $like: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * pageSize;
      const { rows: users, count: total } = await this.userModel.findAndCountAll({
        where: whereClause,
        offset,
        limit: pageSize,
        order: [['userId', 'DESC']]
      });



    } catch (error) {

    }
  }


  async create(registerRequestInterface: RegisterRequestInterface) {
    try {
      const existingEmail = await this.userModel.findOne({ where: { email: registerRequestInterface.email } });

      if (existingEmail) {
        throw MicroserviceException.Conflict('User with this email already exists');
      }

      const existingUserName = await this.userModel.findOne({ where: { userName: registerRequestInterface.userName } });
      if (existingUserName) {
        throw MicroserviceException.Conflict('User with this username already exists');
      }

      if (registerRequestInterface.password !== registerRequestInterface.confirmPassword) {
        throw MicroserviceException.Conflict("Passwords do not match");
      }

      if (!registerRequestInterface.password) {
        throw MicroserviceException.BadRequest('Password is required');
      }

      // Generate a short salt and hash, limit total length to max 20 chars
      const passwordHash = await bcrypt.hash(registerRequestInterface.password, 10);


      const user = await this.userModel.create({
        firstName: registerRequestInterface.firstName,
        lastName: registerRequestInterface.lastName,
        userName: registerRequestInterface.userName,
        email: registerRequestInterface.email,
        password_hash: passwordHash,
        role: registerRequestInterface.role as any,
        twoFAstatus: UsersTwoFAStatus.PENDING,
        isTwoFaEnabled: false
      });

      // Generate 2FA secret and QR code
      const { secret, qrCode } = await this.user2faService.generateTwoFa(
        user.email,
      );

      // Update user with 2FA secret
      await user.update({
        twoFaSecret: secret,
        isTwoFaEnabled: true,
      });


      const payload = {
        sub: user.user_id,
        email: user.email,
        userName: user.userName,
      };

      const token = await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: '10m',
      });


      return {
        email: user.email,
        userName: user.userName,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        twoFAstatus: user.twoFAstatus,
        qrCode: qrCode,
        isTwoFaEnabled: user.isTwoFaEnabled,
        token: token,
        emailVerificationSent: true
      };

    } catch (error) {
      // Always rethrow MicroserviceException so it can be handled by NestJS microservice exception filter
      if (error instanceof MicroserviceException) {
        throw error;
      }
      // Handle all other errors
      throw MicroserviceException.InternalError(
        error.message || 'An unexpected error occurred',
      );
    };

    // Create the user
    // For now, set a dummy password hash since password is not provided in DTO

  }

  async signIn(signInData: LoginRequestInterface) {
    const { userName, password } = signInData
    try {
      // Allow user to sign in with either userName or email
      const user = await this.userModel.findOne({
        where: {
          [Op.or]: [{ userName: userName }, { email: userName }],
        },
        // raw: true,
      });
      if (!user) {
        throw MicroserviceException.NotFound('User not found.');
      }
      const check = await bcrypt.compare(password, user.password_hash);
      if (!check) {
        throw MicroserviceException.BadRequest('Invalid credentials');
      }

      const quickPayload = {
        email: user.email,
        userName: user.userName,
        user_id: user.user_id,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      const emailVerificationToken = await this.jwtService.signAsync(
        quickPayload,
        {
          secret: process.env.JWT_SECRET || 'default_secret',
          expiresIn: '10m',
        },
      );
      const otp =
        process.env.NODE_ENV === 'prod'
          ? Math.floor(100000 + Math.random() * 900000).toString()
          : '123456';

      await this.cacheService.set(`auth:otp:${user.user_id}`, otp, 5 * 60);

      return {
        emailVerificationToken: emailVerificationToken,
        email: user.email,
        otp: otp,
        firstName: user.firstName,
        lastName: user.lastName,
      };

    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      // Handle all other errors
      throw MicroserviceException.InternalError(
        error.message || 'An unexpected error occurred',
      );
    };

  }

  async verify2FaLogin(verify2FARequestInterface: Verify2FARequestInterface) {
    try {
      const { token, otp } = verify2FARequestInterface;
      if (!token || !otp) {
        throw MicroserviceException.BadRequest(
          '2FA token and OTP are required',
        );
      }

      console.log({
        title: 'verify',
        token: token,
        otp: otp,
        JWT_SECRET: process.env.JWT_SECRET,
      });

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      if (!payload || !payload.userName) {
        throw MicroserviceException.BadRequest('Invalid or expired 2FA token');
      }

      const user = await this.userModel.findOne({
        where: { userName: payload.userName },
        // raw: true,
      });

      if (!user) throw MicroserviceException.BadRequest('User not found');
      if (!user.twoFaSecret) {
        throw MicroserviceException.BadRequest(
          '2FA secret is missing for this user.',
        );
      }

      if (process.env.NODE_ENV === 'prod') {
        const isValid = await this.user2faService.verify2Fa(
          otp,
          user.twoFaSecret,
        );
        if (!isValid)
          throw MicroserviceException.BadRequest('Invalid 2FA code');
      }

      await this.userModel.update(
        { twoFAstatus: UsersTwoFAStatus.COMPLETED, isTwoFaEnabled: true },
        { where: { user_id: user.user_id } },
      );
      // Use JWT_SECRET for main access token
      const accessToken = await this.jwtService.signAsync(
        {
          user_id: user.user_id,
          email: user.email,
          userName: user.userName,
        },
        {
          secret: process.env.JWT_SECRET,
          expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        },
      );
      await this.cacheService.set(
        `auth:token:${user.user_id}`,
        accessToken,
        parseInt(process.env.JWT_EXPIRES_IN || '1h', 10),
      );
      return {
        accessToken: accessToken,
        user_id: Number(user.user_id),
        userName: user.userName,
        email: user.email,
        isTwoFaEnabled: user.isTwoFaEnabled,
        twoFaSecret: user.twoFaSecret,
        twoFAstatus: user.twoFAstatus,
        firstName: user.firstName,
        lastName: user.lastName,
        country: user.country,
        // roleIds: admin.roleIds,
      };
    } catch (error) {
      throw MicroserviceException.BadRequest(error.message);
    }
  }

  async userLogout(logoutRequestData: LogoutRequestInterface) {
    const userId = logoutRequestData.userId;
    if (!userId) {
      throw MicroserviceException.BadRequest('User ID is required');
    }
    await this.cacheService.del(`auth:token:${userId}`);
    return {
      message: 'User signed out successfully, token invalidated'
    };
  }

}
