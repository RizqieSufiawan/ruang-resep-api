import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  // Satu akun admin, kredensialnya dari .env (bukan ditulis di kode).
  async login(username: string, password: string) {
    const adminUser = this.config.getOrThrow<string>('ADMIN_USERNAME');
    const adminPass = this.config.getOrThrow<string>('ADMIN_PASSWORD');

    if (username !== adminUser || password !== adminPass) {
      throw new UnauthorizedException('Username atau password salah');
    }

    const payload = { sub: 1, username };
    return { access_token: await this.jwtService.signAsync(payload) };
  }
}
