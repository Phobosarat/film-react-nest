import { Module, LoggerService } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TSKVLogger } from './tskv.logger';

export const APP_LOGGER = Symbol('APP_LOGGER');

@Module({
  imports: [ConfigModule],
  providers: [
    DevLogger,
    JsonLogger,
    TSKVLogger,
    {
      provide: APP_LOGGER,
      inject: [ConfigService, DevLogger, JsonLogger, TSKVLogger],
      useFactory: (
        configService: ConfigService,
        devLogger: DevLogger,
        jsonLogger: JsonLogger,
        tskvLogger: TSKVLogger,
      ): LoggerService => {
        const loggerType = configService.get<string>('LOGGER_TYPE', 'dev');

        switch (loggerType) {
          case 'dev':
            return devLogger;
          case 'json':
            return jsonLogger;
          case 'tskv':
            return tskvLogger;
          default:
            throw new Error(`Unsupported logger type: ${loggerType}`);
        }
      },
    },
  ],
  exports: [APP_LOGGER],
})
export class LoggerModule {}
