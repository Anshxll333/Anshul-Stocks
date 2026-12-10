import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { MISSING_JWT_SECRET_PLACEHOLDER } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /** Throws a clear 503 instead of signing with an undefined/empty secret. */
  private assertJwtConfigured() {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret || secret === MISSING_JWT_SECRET_PLACEHOLDER) {
      throw new ServiceUnavailableException(
        'JWT_SECRET is not configured on the server — set a fresh random JWT_SECRET in the backend .env (or Render dashboard) and restart the backend.',
      );
    }
  }

  async register(registerDto: {
    email: string;
    passwordHash: string;
    fullName: string;
  }) {
    this.assertJwtConfigured();
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(registerDto.passwordHash, salt);

    const user = await this.usersService.create({
      email: registerDto.email,
      passwordHash,
      fullName: registerDto.fullName,
    });

    const payload = { email: user.email, sub: user.id };
    return {
      success: true,
      message: 'Registration successful',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }

  async login(loginDto: { email: string; passwordHash: string }) {
    this.assertJwtConfigured();
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(
      loginDto.passwordHash,
      user.passwordHash,
    );
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { email: user.email, sub: user.id };
    return {
      success: true,
      message: 'Login successful',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }
}
