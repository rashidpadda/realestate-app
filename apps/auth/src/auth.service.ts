import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { scryptSync, randomBytes } from 'crypto';
import { User } from 'libs/entities/user.model';
import { MicroserviceException } from 'libs/exception/microservice-exception';
import { CreateUserDto } from './dto/create.user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) { }
  async create(createUserDto: CreateUserDto) {
    try {
      const existingEmail = await this.userModel.findOne({ where: { email: createUserDto.email } });

      if (existingEmail) {
        throw MicroserviceException.Conflict('User with this email already exists');
      }

      const existingUserName = await this.userModel.findOne({ where: { username: createUserDto.userName } });
      if (existingUserName) {
        throw MicroserviceException.Conflict('User with this username already exists');
      }

      if (createUserDto.password !== createUserDto.confirmPassword) {
        throw MicroserviceException.Conflict("Passwords do not match");
      }

      if (!createUserDto.password) {
        throw MicroserviceException.BadRequest('Password is required');
      }

      // Use Node.js crypto module for password hashing instead of bcrypt
      // Generate a short salt and hash, limit total length to max 20 chars
      const salt = randomBytes(4).toString('hex').slice(0, 4); // 4 hex chars
      const hashedPassword = scryptSync(createUserDto.password, salt, 8).toString('hex').slice(0, 14); // 14 hex chars
      const passwordHashWithSalt = `${salt}:${hashedPassword}`; // total 4+1+14 = 19 chars


      const user = await this.userModel.create({
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName,
        username: createUserDto.userName,
        email: createUserDto.email,
        password_hash: passwordHashWithSalt,
        role: createUserDto.role as any, // Fix: ensure role is compatible with model enum
      });
      return {
        email: user.email,
        username: user.username,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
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

  async findOne(user_id: number): Promise<User | null> {
    return this.userModel.findByPk(user_id);
  }
}
