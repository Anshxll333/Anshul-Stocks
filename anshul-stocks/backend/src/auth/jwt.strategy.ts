import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

/**
 * JWT strategy that never crashes the boot when JWT_SECRET is missing.
 * Previously the constructor threw, so the entire backend refused to start
 * (no /health, no chat, no market data) if the secret was forgotten.
 * Now the app boots, anonymous chat/market keep working, and every
 * authenticated action fails closed with 401 until a real secret is set.
 */
export const MISSING_JWT_SECRET_PLACEHOLDER =
  'missing-jwt-secret-dev-only-do-not-use-in-production';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly hasRealSecret: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      console.warn(
        '[JwtStrategy] JWT_SECRET is not set — login/register and all JWT-guarded routes are disabled until it is configured. Anonymous chat and market endpoints still work.',
      );
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // A placeholder secret keeps Passport initialisation working; validate()
      // below rejects every token while no real secret is configured, so no
      // token signed with the placeholder can ever authenticate.
      secretOrKey: secret || MISSING_JWT_SECRET_PLACEHOLDER,
    });
    this.hasRealSecret = !!secret;
  }

  async validate(payload: { sub: number; email: string }) {
    if (!this.hasRealSecret) {
      throw new UnauthorizedException(
        'JWT_SECRET is not configured on the server',
      );
    }
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
