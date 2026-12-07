import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';

describe('AuthModule configuration', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('reads JWT settings at initialization after environment configuration loads', async () => {
    const secret = 'local-test-secret-loaded-after-module-import';
    vi.stubEnv('JWT_SECRET', secret);
    vi.stubEnv('JWT_EXPIRES_IN', '2h');

    const module = await Test.createTestingModule({ imports: [AuthModule] })
      .overrideProvider(AuthService)
      .useValue({})
      .compile();

    try {
      const jwt = module.get(JwtService);
      const token = jwt.sign({ sub: 1, username: 'test-admin' });
      const payload = jwt.verify(token, { secret });
      expect(payload.sub).toBe(1);
      expect(payload.exp - payload.iat).toBe(2 * 60 * 60);
    } finally {
      await module.close();
    }
  });
});
