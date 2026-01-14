import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(
    firstName: string,
    email: string,
    password: string,
    phone?: string,
  ): Promise<{
    data: { _id: string; email: string; role: string; firstName: string };
    accessToken: string;
  }> {
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltOrRounds);

    const newUser = await this.usersService.createClient({
      firstName,
      email,
      password: hashedPassword,
      phone,
    });

    const payload = {
      sub: newUser._id,
      email: newUser.email,
      role: newUser.role,
      apiKey: newUser.apiKey,
    };

    return {
      data: {
        _id: newUser._id,
        email: newUser.email,
        role: newUser.role,
        firstName: newUser.firstName,
      },
      accessToken: await this.jwtService.signAsync(payload),
    };
  }

  async signIn(
    email: string,
    pass: string,
  ): Promise<{
    data: { _id: string; email: string; role: string; firstName: string };
    accessToken: string;
  }> {
    const user = await this.usersService.findOne(email);
    if (!user) {
      throw new BadRequestException('Datos incorrectos');
    }

    const isMatch = await bcrypt.compare(pass, user?.password);

    if (!isMatch) {
      throw new UnauthorizedException('Datos incorrectos');
    }

    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
      apiKey: user.apiKey,
    };
    return {
      data: {
        _id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
      },
      accessToken: await this.jwtService.signAsync(payload),
    };
  }

  async profile(email: string) {
    return await this.usersService.findOneWithoutPassword(email);
  }
}
