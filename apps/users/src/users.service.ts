import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { GlobalPagintion } from 'libs/interface/pagination.interface';
import { User } from './entities/user.model';
import {
  LoginRequestInterface,
  LogoutRequestInterface,
  RegisterRequestInterface,
  Verify2FARequestInterface,
} from './interface/index.interface';
import { MicroserviceException } from 'libs/exception/microservice-exception';
import { Op } from 'sequelize';
import { User2faService } from './user-twofa.service';
import { JwtService } from '@nestjs/jwt';
import { CustomCacheService } from 'cache/custom.cache.service';
import * as bcrypt from 'bcryptjs';
import { UsersTwoFAStatus } from './enum/user.role';
import { ApiResponse } from 'libs/utils/apiResponse';
import { EnvConfigService } from 'libs/config/src';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private user2faService: User2faService,
    private readonly jwtService: JwtService,
    private cacheService: CustomCacheService,
    private envConfig: EnvConfigService,
  ) { }

  async getAllUsers(globalPagintion: GlobalPagintion) {
    try {
      const { page, pageSize, search } = globalPagintion;
      const whereClause: any = {};

      if (search && search.trim() !== '') {
        // Assuming companyName and companyEmail are searchable fields
        whereClause['$or'] = [
          { userName: { $like: `%${search}%` } },
          { email: { $like: `%${search}%` } },
          { firstName: { $like: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * pageSize;
      const { rows: users, count: total } = await this.userModel.findAndCountAll({
        where: whereClause,
        offset,
        limit: pageSize,
        order: [['userId', 'DESC']],
      });

      const userData = users.map((user: any) => ({
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        country: user.country,
        role: user.role,
      }));

      return new ApiResponse(
        'Companies fetched successfully',
        200,
        userData,
        {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
        '',
        true,
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(error.message || 'An unexpected error occurred');
    }
  }

  async getUserDetailById(userId: number) {
    try {
      const user = await this.userModel.findOne({ where: { userId } });
      if (!user) {
        throw MicroserviceException.NotFound('User not found');
      }
      const userData = {
        userId: user.userId as number,
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        country: user.country,
        role: user.role,
      };

      return new ApiResponse('User fetched successfully', 200, userData, undefined, '', true);
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(error.message || 'An unexpected error occurred');
    }
  }

  async deleteUserById(userId: number) {
    try {
      const user = await this.userModel.findOne({ where: { userId } });
      if (!user) {
        throw MicroserviceException.NotFound('User not found');
      }
      await user.destroy();
      return new ApiResponse('User deleted successfully', 200, null, undefined, '', true);
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(error.message || 'An unexpected error occurred');
    }
  }

  async updateUserById(userId: number, updateData: RegisterRequestInterface) {
    try {
      // Use update with returning option to get updated user in one query
      const [affectedRows, [updatedUser]] = await this.userModel.update(updateData, {
        where: { userId },
        returning: true,
      });

      if (!affectedRows || !updatedUser) {
        throw MicroserviceException.NotFound('User not found');
      }

      // Prepare response data (return only relevant fields)
      const updatedUserData = {
        userId: updatedUser.userId?.toString(),
        userName: updatedUser.userName,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        country: updatedUser.country,
        role: updatedUser.role,
      };

      return new ApiResponse(
        'User updated successfully.',
        200,
        updatedUserData,
        undefined,
        '',
        true,
      );
    } catch (error) {
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(error?.message || 'An unexpected error occurred');
    }
  }

  async create(registerRequestInterface: RegisterRequestInterface) {
    try {
      const existingEmail = await this.userModel.findOne({
        where: { email: registerRequestInterface.email },
      });

      if (existingEmail) {
        throw MicroserviceException.Conflict('User with this email already exists');
      }

      const existingUserName = await this.userModel.findOne({
        where: { userName: registerRequestInterface.userName },
      });
      if (existingUserName) {
        throw MicroserviceException.Conflict('User with this username already exists');
      }

      if (registerRequestInterface.password !== registerRequestInterface.confirmPassword) {
        throw MicroserviceException.Conflict('Passwords do not match');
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
        passwordHash: passwordHash,
        role: registerRequestInterface.role,
        twoFAStatus: UsersTwoFAStatus.PENDING,
        isTwoFaEnabled: false,
        country: registerRequestInterface.country,
      });

      // Generate 2FA secret and QR code
      const { secret, qrCode } = await this.user2faService.generateTwoFa(user.email);

      // Update user with 2FA secret
      await user.update({
        twoFaSecret: secret,
        isTwoFaEnabled: true,
      });

      const payload = {
        sub: user.userId,
        email: user.email,
        userName: user.userName,
      };

      const jwtSecret = this.envConfig.get('JWT_SECRET');
      const token = await this.jwtService.signAsync(payload, {
        secret: jwtSecret,
        expiresIn: '10m',
      });

      return {
        email: user.email,
        userName: user.userName,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        twoFAstatus: user.twoFAStatus,
        qrCode: qrCode,
        isTwoFaEnabled: user.isTwoFaEnabled,
        token: token,
        emailVerificationSent: true,
      };
    } catch (error) {
      // Always rethrow MicroserviceException so it can be handled by NestJS microservice exception filter
      if (error instanceof MicroserviceException) {
        throw error;
      }
      // Handle all other errors
      throw MicroserviceException.InternalError(error.message || 'An unexpected error occurred');
    }
    // Create the user
    // For now, set a dummy password hash since password is not provided in DTO
  }

  async signIn(signInData: LoginRequestInterface) {
    const { userName, password } = signInData;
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
      const check = await bcrypt.compare(password, user.passwordHash);
      if (!check) {
        throw MicroserviceException.BadRequest('Invalid credentials');
      }

      const quickPayload = {
        email: user.email,
        userName: user.userName,
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
      };

      const jwtSecret = this.envConfig.get('JWT_SECRET') || 'supersecret';
      const emailVerificationToken = await this.jwtService.signAsync(quickPayload, {
        secret: jwtSecret,
        expiresIn: '1h',
      });
      const nodeEnv = this.envConfig.get('NODE_ENV');
      const otp =
        nodeEnv === 'prod' ? Math.floor(100000 + Math.random() * 900000).toString() : '123456';

      await this.cacheService.set(`auth:otp:${user.userId}`, otp, 5 * 60);

      return {
        emailVerificationToken: emailVerificationToken,
        email: user.email,
        otp: otp,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    } catch (error: any) {
      // Do not use 'await' on non-Promise values; just handle the error.
      if (error instanceof MicroserviceException) {
        throw error;
      }
      throw MicroserviceException.InternalError(
        error && typeof error === 'object' && 'message' in error
          ? error.message
          : 'An unexpected error occurred',
      );
    }
  }

  async verify2FaLogin(verify2FARequestInterface: Verify2FARequestInterface) {
    try {
      const { token, otp } = verify2FARequestInterface;
      if (!token || !otp) {
        throw MicroserviceException.BadRequest('2FA token and OTP are required');
      }

      const jwtSecret = this.envConfig.get('JWT_SECRET');
      const nodeEnv = this.envConfig.get('NODE_ENV');
      const jwtExpiresIn = this.envConfig.get('JWT_EXPIRES_IN') || '1h';

      const payload = await this.jwtService.verifyAsync(token, {
        secret: jwtSecret,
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
        throw MicroserviceException.BadRequest('2FA secret is missing for this user.');
      }

      if (nodeEnv === 'prod') {
        const isValid = this.user2faService.verify2Fa(otp, user.twoFaSecret);
        if (!isValid) throw MicroserviceException.BadRequest('Invalid 2FA code');
      }

      await this.userModel.update(
        { twoFAStatus: UsersTwoFAStatus.COMPLETED, isTwoFaEnabled: true },
        { where: { userId: user.userId } },
      );
      // Use JWT_SECRET for main access token
      const accessToken = await this.jwtService.signAsync(
        {
          userId: user.userId,
          email: user.email,
          userName: user.userName,
        },
        {
          secret: jwtSecret,
          expiresIn: jwtExpiresIn,
        },
      );

      // Parse expiresIn to seconds if possible, fallback to 3600 (1h)
      let expiresInSeconds = 3600;
      if (typeof jwtExpiresIn === 'string') {
        if (/^\d+$/.test(jwtExpiresIn)) {
          expiresInSeconds = parseInt(jwtExpiresIn, 10);
        } else if (jwtExpiresIn.endsWith('h')) {
          expiresInSeconds = parseInt(jwtExpiresIn) * 3600;
        } else if (jwtExpiresIn.endsWith('m')) {
          expiresInSeconds = parseInt(jwtExpiresIn) * 60;
        }
      }

      await this.cacheService.set(`auth:token:${user.userId}`, accessToken, expiresInSeconds);
      return {
        accessToken: accessToken,
        userId: Number(user.userId),
        userName: user.userName,
        email: user.email,
        isTwoFaEnabled: user.isTwoFaEnabled,
        twoFaSecret: user.twoFaSecret,
        twoFAstatus: user.twoFAStatus,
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
      message: 'User signed out successfully, token invalidated',
    };
  }
}
