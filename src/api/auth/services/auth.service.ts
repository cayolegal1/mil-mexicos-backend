import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../core/database/prisma.service';
import { User } from '@prisma/client';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { NotificationsService } from '../../notifications/services/notifications.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, name, location, googleId, facebookId, tiktokId } =
      registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password if provided (for email registration)
    let hashedPassword: string | undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    // Set subscription trial (7 days free trial)
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + 7);

    // Create user
    const savedUser = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        location,
        googleId,
        facebookId,
        tiktokId,
        subscriptionTier: 'tier1', // Start with 7-day free trial
        subscriptionEndsAt,
        totalXp: 0,
        level: 1,
        totalDistance: 0,
        totalCheckins: 0,
        totalChallenges: 0,
      },
    });

    // Generate tokens
    const tokens = await this.generateTokens(savedUser);

    // Send welcome notification
    await this.notificationsService.notifyWelcome(savedUser.id);

    return {
      ...tokens,
      user: this.sanitizeUser(savedUser),
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password, googleId, facebookId, tiktokId } = loginDto;

    let user: User | null = null;

    // OAuth login
    if (googleId || facebookId || tiktokId) {
      user = await this.prisma.user.findFirst({
        where: {
          OR: [{ googleId }, { facebookId }, { tiktokId }],
        },
      });

      if (!user) {
        throw new UnauthorizedException('OAuth user not found');
      }
    } else {
      // Email/password login
      if (!email || !password) {
        throw new BadRequestException('Email and password are required');
      }

      user = await this.prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Verify password
      if (!user.password) {
        throw new UnauthorizedException('Password not set for this user');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: this.sanitizeUser(user),
    };
  }

  async refreshToken(userId: number): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return { accessToken };
  }

  async validateUser(userId: number): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user || null;
  }

  async logout(): Promise<{ message: string }> {
    return { message: 'Logged out successfully' };
  }

  async findOrCreateOAuthUser(profile: any, provider: string): Promise<User> {
    const providerIdField = `${provider}Id`;
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: profile.email }, { [providerIdField]: profile.id }],
      },
    });

    if (existingUser) {
      // Update OAuth ID if not set
      if (!(existingUser as any)[providerIdField]) {
        await this.prisma.user.update({
          where: { id: existingUser.id },
          data: { [providerIdField]: profile.id },
        });
      }
      return existingUser;
    }

    // Create new user
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + 7);

    return await this.prisma.user.create({
      data: {
        email: profile.email,
        name: profile.name || profile.displayName,
        avatar: profile.photos?.[0]?.value,
        [providerIdField]: profile.id,
        subscriptionTier: 'tier1',
        subscriptionEndsAt,
        totalXp: 0,
        level: 1,
        totalDistance: 0,
        totalCheckins: 0,
        totalChallenges: 0,
      },
    });
  }

  private async generateTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: user.id, email: user.email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, { expiresIn: '7d' }),
    ]);

    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: User): Partial<User> {
    const { password, ...sanitizedUser } = user;
    return sanitizedUser;
  }
}
