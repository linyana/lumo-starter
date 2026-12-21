import { Global, Module } from '@nestjs/common';
import { PresenceService } from '../index.js';

@Global()
@Module({
	providers: [PresenceService],
	exports: [PresenceService],
})
export class PresenceModule {}
