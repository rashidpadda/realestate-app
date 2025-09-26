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
import { UserRole, UsersTwoFAStatus } from 'libs/enum/user.enum';

@Table({ tableName: 'users' })
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare user_id: CreationOptional<number>;

  @Column(DataType.STRING)
  declare userName: string;

  @Column(DataType.STRING)
  declare firstName: string;

  @Column(DataType.STRING)
  declare lastName: string;

  @Column({ type: DataType.STRING, unique: true })
  declare email: string;

  @Column(DataType.STRING)
  declare password_hash: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    defaultValue: UserRole.CUSTOMER,
  })
  declare role: CreationOptional<UserRole>;

  @AllowNull(true)
  @Column(DataType.STRING)
  declare country?: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  declare twoFaSecret?: string;

  @AllowNull(true)
  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare isTwoFaEnabled: boolean;

  @Column({
    type: DataType.ENUM(...Object.values(UsersTwoFAStatus)),
    defaultValue: UsersTwoFAStatus.PENDING,
  })
  declare twoFAstatus: UsersTwoFAStatus;

  @CreatedAt
  @Column({ type: DataType.DATE })
  declare createdAt: CreationOptional<Date>;

  @UpdatedAt
  @Column({ type: DataType.DATE })
  declare updatedAt: CreationOptional<Date>;
}
