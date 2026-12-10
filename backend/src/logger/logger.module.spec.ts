import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TSKVLogger } from './tskv.logger';
import { APP_LOGGER, LoggerModule } from './logger.module';

describe('LoggerModule', () => {
  const createModule = (loggerType?: string) =>
    Test.createTestingModule({
      imports: [LoggerModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: jest.fn(
          (_key: string, defaultValue: string) => loggerType ?? defaultValue,
        ),
      })
      .compile();

  it.each([
    ['dev', DevLogger],
    ['json', JsonLogger],
    ['tskv', TSKVLogger],
  ] as const)(
    'should select the correct logger for %s',
    async (loggerType, LoggerClass) => {
      const module = await createModule(loggerType);

      try {
        expect(module.get(APP_LOGGER)).toBeInstanceOf(LoggerClass);
      } finally {
        await module.close();
      }
    },
  );

  it('should use DevLogger by default', async () => {
    const module = await createModule();

    try {
      expect(module.get(APP_LOGGER)).toBeInstanceOf(DevLogger);
    } finally {
      await module.close();
    }
  });

  it('should reject an unsupported logger type', async () => {
    await expect(createModule('invalid')).rejects.toThrow(
      'Unsupported logger type: invalid',
    );
  });
});
