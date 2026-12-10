import { LogLevel } from '@nestjs/common';
import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('should format a message as valid JSON', () => {
      const result = logger.formatMessage('log', 'Test message');

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: 'Test message',
        optionalParams: [],
      });
    });

    it('should include optional parameters', () => {
      const result = logger.formatMessage(
        'log',
        'Films loaded',
        'FilmsService',
        6,
      );

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: 'Films loaded',
        optionalParams: ['FilmsService', 6],
      });
    });

    it('should preserve object messages', () => {
      const message = { id: 1, title: 'Film' };

      const result = logger.formatMessage('debug', message);

      expect(JSON.parse(result)).toEqual({
        level: 'debug',
        message,
        optionalParams: [],
      });
    });

    it('should preserve null messages', () => {
      const result = logger.formatMessage('log', null);

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: null,
        optionalParams: [],
      });
    });

    it('should correctly escape special characters', () => {
      const message = 'First line\nSecond line\t"quoted"\\';

      const result = logger.formatMessage('log', message);

      expect(JSON.parse(result).message).toBe(message);
      expect(result).not.toContain('\n');
      expect(result).not.toContain('\t');
    });
  });

  describe('logging methods', () => {
    const cases: [LogLevel, 'log' | 'error' | 'warn' | 'debug'][] = [
      ['log', 'log'],
      ['error', 'error'],
      ['warn', 'warn'],
      ['debug', 'debug'],
      ['verbose', 'log'],
      ['fatal', 'error'],
    ];

    it.each(cases)(
      'should write %s messages using console.%s',
      (level, consoleMethod) => {
        const spy = jest
          .spyOn(console, consoleMethod)
          .mockImplementation(() => undefined);

        logger[level]('Test message', 'TestContext');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(
          JSON.stringify({
            level,
            message: 'Test message',
            optionalParams: ['TestContext'],
          }),
        );
      },
    );
  });
});
