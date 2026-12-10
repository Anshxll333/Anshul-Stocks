import { Module } from '@nestjs/common';
import { DebugController } from './debug.controller';
import { DebugGuard } from './debug.guard';
import { AuthModule } from '../auth/auth.module';
import { AiModule } from '../ai/ai.module';
import { ProvidersModule } from '../providers/providers.module';
import { CacheModule } from '../cache/cache.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [AuthModule, AiModule, ProvidersModule, CacheModule, DatabaseModule],
  controllers: [DebugController],
  providers: [DebugGuard],
})
export class DebugModule {}
