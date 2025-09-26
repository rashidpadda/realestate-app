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

@Table({ tableName: 'companies' })
export class Company extends Model<InferAttributes<Company>, InferCreationAttributes<Company>> {
    @PrimaryKey
    @AutoIncrement
    @Column({ field: 'company_id', type: DataType.INTEGER })
    declare companyId: CreationOptional<number>;

    @Column({ field: 'company_name', type: DataType.STRING })
    declare companyName: string;

    @Column({ field: 'company_email', type: DataType.STRING, unique: true })
    declare companyEmail: string;

    @AllowNull(true)
    @Column({ field: 'verified', type: DataType.BOOLEAN, defaultValue: false })
    declare verified?: boolean;

    @AllowNull(true)
    @Column({ field: 'company_trade_mark', type: DataType.STRING })
    declare companyTradeMark?: string;

    @AllowNull(true)
    @Column({ field: 'no_of_employees', type: DataType.INTEGER })
    declare noOfEmployees?: number;

    @AllowNull(true)
    @Column({ field: 'address', type: DataType.STRING })
    declare address?: string;

    @AllowNull(true)
    @Column({ field: 'city', type: DataType.STRING })
    declare city?: string;

    @AllowNull(true)
    @Column({ field: 'state', type: DataType.STRING })
    declare state?: string;

    @AllowNull(true)
    @Column({ field: 'country', type: DataType.STRING })
    declare country?: string;

    @AllowNull(true)
    @Column({ field: 'phone', type: DataType.STRING })
    declare phone?: string;

    @AllowNull(true)
    @Column({ field: 'company_logo', type: DataType.STRING })
    declare companyLogo?: string;

    @AllowNull(true)
    @Column({ field: 'website', type: DataType.STRING })
    declare website?: string;

    @CreatedAt
    @Column({ field: 'created_at', type: DataType.DATE })
    declare createdAt: CreationOptional<Date>;

    @UpdatedAt
    @Column({ field: 'updated_at', type: DataType.DATE })
    declare updatedAt: CreationOptional<Date>;
}
