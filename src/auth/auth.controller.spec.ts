import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    validateAdmin: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return bearer token on login', async () => {
    const loginDto = {
      email: 'admin@infnova.tech',
      password: 'AdminPassword123!',
    };
    const mockAdmin = { id: '1', email: 'admin@infnova.tech' };
    mockAuthService.validateAdmin.mockResolvedValue(mockAdmin);
    mockAuthService.login.mockResolvedValue({ access_token: 'mock-token' });

    const res = await controller.login(loginDto);
    expect(res).toEqual({ access_token: 'mock-token' });
    expect(mockAuthService.validateAdmin).toHaveBeenCalledWith(loginDto);
    expect(mockAuthService.login).toHaveBeenCalledWith(mockAdmin);
  });
});
