import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  AllowNull,
} from 'sequelize-typescript';
import type { InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { UserRole, UsersTwoFAStatus } from '../enum/user.role';

@Table({ tableName: 'users' })
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  @PrimaryKey
  @AutoIncrement
  @Column({ field: 'user_id', type: DataType.INTEGER })
  declare userId: CreationOptional<number>;

  @Column({ field: 'user_name', type: DataType.STRING })
  declare userName: string;

  @Column({ field: 'first_name', type: DataType.STRING })
  declare firstName: string;

  @Column({ field: 'last_name', type: DataType.STRING })
  declare lastName: string;

  @Column({ field: 'email', type: DataType.STRING, unique: true })
  declare email: string;

  @Column({ field: 'password_hash', type: DataType.STRING })
  declare passwordHash: string;

  @Column({
    field: 'role',
    type: DataType.ENUM(...Object.values(UserRole)),
    defaultValue: UserRole.CUSTOMER,
  })
  declare role: CreationOptional<UserRole>;

  @AllowNull(true)
  @Column({ field: 'country', type: DataType.STRING })
  declare country?: string;

  @AllowNull(true)
  @Column({ field: 'two_fa_secret', type: DataType.STRING })
  declare twoFaSecret?: string;

  @AllowNull(false)
  @Column({ field: 'is_two_fa_enabled', type: DataType.BOOLEAN, defaultValue: false })
  declare isTwoFaEnabled: boolean;

  @Column({
    field: 'two_fa_status',
    type: DataType.ENUM(...Object.values(UsersTwoFAStatus)),
    defaultValue: UsersTwoFAStatus.PENDING,
  })
  declare twoFAStatus: UsersTwoFAStatus;

  @CreatedAt
  @Column({ field: 'created_at', type: DataType.DATE })
  declare createdAt: CreationOptional<Date>;

  @UpdatedAt
  @Column({ field: 'updated_at', type: DataType.DATE })
  declare updatedAt: CreationOptional<Date>;
}
