import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { EnvConfigService } from 'libs/config/src/env-config.service';
import { EnvConfigModule } from 'libs/config/src/env-config.module';

@Module({
    imports: [
        EnvConfigModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [EnvConfigModule],
            inject: [EnvConfigService],
            useFactory: (envConfigService: EnvConfigService) => {
                const secret = envConfigService.get('JWT_SECRET', 'supersecret');
                const expiresIn = envConfigService.get('JWT_EXPIRES_IN', '1h');

                return {
                    secret,
                    signOptions: { expiresIn },
                };
            },
        }),
    ],
    providers: [JwtStrategy],
    exports: [JwtModule, PassportModule],
})
export class AuthModule { }
