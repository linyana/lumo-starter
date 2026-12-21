import { Module } from '@nestjs/common';
import { SessionsModule } from '../sessions/sessions.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { TokenService } from './token.service.js';

@Module({
	imports: [SessionsModule],
	controllers: [AuthController],
	providers: [AuthService, TokenService],
	exports: [TokenService],
})
export class AuthModule {}
