import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { compare, hash } from 'bcryptjs';
import { Model } from 'mongoose';
import type { UserRole } from '../common/enums';
import { env } from '../config/load-env';
import { MailService } from '../mail/mail.service';
import { User, type UserDocument } from '../users/schemas/user.schema';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { JwtPayload } from './types/authenticated-user';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  favorites: string[];
}

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

const DEMO_EMAILS: Record<UserRole, string> = {
  admin: 'admin@puravida.demo',
  customer: 'turista@puravida.demo',
};

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.userModel.exists({ email: dto.email });
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese correo');
    }

    const created = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      passwordHash: await hash(dto.password, BCRYPT_ROUNDS),
      role: 'customer',
      isDemo: false,
    });

    void this.mailService
      .send({
        to: created.email,
        subject: 'Tu cuenta en Pura Vida Tours fue creada',
        text: [
          `Hola ${created.name},`,
          '',
          'Tu cuenta en Pura Vida Tours (DEMO) fue creada correctamente.',
          'Ya puedes iniciar sesión y reservar tours.',
          '',
          'Si no creaste esta cuenta, puedes ignorar este mensaje.',
          '',
          'Pura Vida Tours (DEMO) - pago simulado, sin cargos reales.',
        ].join('\n'),
      })
      .catch(() => undefined);

    return this.issueTokens(created);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    // passwordHash is `select: false`, so it must be requested explicitly.
    const user = await this.userModel.findOne({ email: dto.email }).select('+passwordHash');
    if (!user || !(await compare(dto.password, user.passwordHash))) {
      // Same message for both cases: do not reveal which emails exist.
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return this.issueTokens(user);
  }

  /**
   * One-click login for the seeded tourist demo account only. The admin demo
   * account is intentionally NOT exposed here: it can only be reached through
   * the normal email/password login.
   */
  async loginAsDemo(role: UserRole): Promise<AuthResult> {
    if (role !== 'customer') {
      throw new ForbiddenException('Solo la cuenta demo de turista está disponible.');
    }
    const user = await this.userModel.findOne({ email: DEMO_EMAILS.customer, isDemo: true });
    if (!user) {
      throw new NotFoundException(
        'La cuenta demo no existe. Ejecuta `npm run seed` para crearla.',
      );
    }
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Sesión expirada. Inicia sesión de nuevo.');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Token inválido');
    }

    const user = await this.userModel.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('La cuenta ya no existe');
    }
    return this.issueTokens(user);
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.toPublicUser(user);
  }

  toPublicUser(user: UserDocument): PublicUser {
    return {
      id: user.id as string,
      name: user.name,
      email: user.email,
      role: user.role,
      favorites: (user.favorites ?? []).map((favorite) => String(favorite)),
    };
  }

  private async issueTokens(user: UserDocument): Promise<AuthResult> {
    const base = { sub: user.id as string, email: user.email, role: user.role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync({ ...base, type: 'access' } satisfies JwtPayload),
      this.jwtService.signAsync(
        { ...base, type: 'refresh' } satisfies JwtPayload,
        { secret: env.JWT_REFRESH_SECRET, expiresIn: env.JWT_REFRESH_TTL as never },
      ),
    ]);

    return { user: this.toPublicUser(user), accessToken, refreshToken };
  }
}
