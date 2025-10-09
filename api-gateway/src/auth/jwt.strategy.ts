import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { EnvConfigService } from 'libs/config/src/env-config.service';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly envConfigService: EnvConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: envConfigService.get('JWT_SECRET')
        });
    }

    validate(payload: any) {
        return {
            userId: payload.userId,
            email: payload.email,
            userName: payload.userName,
            firstName: payload.firstName,
            lastName: payload.lastName,
        };
    }
}
