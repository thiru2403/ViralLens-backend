
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from '../users/user.schema';
import { RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly users: Model<User>,

    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const normalized = dto.email.toLowerCase().trim();

    const existingUser = await this.users.exists({
      email: normalized,
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.users.create({
      name: dto.name,
      email: normalized,
      passwordHash,
      dob: new Date(dto.dob),
      country: dto.country,
      phone: dto.phone,
    });

    return this.issue(
      String(user._id),
      user.id,
      user.email,
    );
  }

  async login(email: string, password: string) {
    const user = await this.users.findOne({
      email: email.toLowerCase().trim(),
    });

    if (
      !user ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    return this.issue(
      String(user._id),
      user.id,
      user.email,
    );
  }

  private issue(
    mongoId: string,
    publicId: string,
    email: string,
  ) {
    const accessToken = this.jwt.sign({
      sub: mongoId,
      email,
    });

    return {
      accessToken,
      user: {
        id: publicId,
        email,
      },
    };
  }
}
