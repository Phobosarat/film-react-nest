import { LogLevel } from '@nestjs/common';
import { TSKVLogger } from './tskv.logger';

describe('TSKVLogger', () => {
  let logger: TSKVLogger;

  beforeEach(() => {
    logger = new TSKVLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('should format a message as TSKV', () => {
      expect(logger.formatMessage('log', 'Test message')).toBe(
        'level=log\tmessage=Test message\toptionalParams=[]',
      );
    });

    it('should include optional parameters', () => {
      expect(
        logger.formatMessage('log', 'Films loaded', 'FilmsService', 6),
      ).toBe(
        'level=log\tmessage=Films loaded\toptionalParams=["FilmsService",6]',
      );
    });

    it('should serialize object messages', () => {
      expect(logger.formatMessage('debug', { id: 1, title: 'Film' })).toBe(
        'level=debug\tmessage={"id":1,"title":"Film"}\toptionalParams=[]',
      );
    });

    it('should serialize numeric messages', () => {
      expect(logger.formatMessage('log', 42)).toBe(
        'level=log\tmessage=42\toptionalParams=[]',
      );
    });

    it('should serialize boolean messages', () => {
      expect(logger.formatMessage('log', false)).toBe(
        'level=log\tmessage=false\toptionalParams=[]',
      );
    });

    it('should serialize null messages', () => {
      expect(logger.formatMessage('log', null)).toBe(
        'level=log\tmessage=null\toptionalParams=[]',
      );
    });

    it('should serialize undefined messages', () => {
      expect(logger.formatMessage('log', undefined)).toBe(
        'level=log\tmessage=undefined\toptionalParams=[]',
      );
    });

    it('should preserve empty messages', () => {
      expect(logger.formatMessage('log', '')).toBe(
        'level=log\tmessage=\toptionalParams=[]',
      );
    });

    it('should preserve equals signs in values', () => {
      expect(logger.formatMessage('log', 'x=10')).toBe(
        'level=log\tmessage=x=10\toptionalParams=[]',
      );
    });

    it('should escape special characters', () => {
      const message = 'A\\B\tC\nD\rE\0F';

      expect(logger.formatMessage('log', message)).toBe(
        'level=log\tmessage=A\\\\B\\tC\\nD\\rE\\0F\toptionalParams=[]',
      );
    });

    it('should not create extra fields or records', () => {
      const result = logger.formatMessage(
        'log',
        'First\tSecond\nThird\rFourth',
      );

      expect(result.split('\t')).toHaveLength(3);
      expect(result).not.toContain('\n');
      expect(result).not.toContain('\r');
    });

    it('should escape special characters in optional parameters', () => {
      const result = logger.formatMessage('log', 'Test', 'A\tB\nC');

      expect(result).toBe(
        'level=log\tmessage=Test\toptionalParams=["A\\\\tB\\\\nC"]',
      );
    });

    it('should preserve error information', () => {
      const error = new Error('Test error');
      error.stack = 'Error: Test error\nStack trace';

      expect(logger.formatMessage('error', error)).toBe(
        'level=error\tmessage=Error: Test error\\nStack trace\toptionalParams=[]',
      );
    });

    it('should use the error message when stack is unavailable', () => {
      const error = new Error('Test error');
      error.stack = undefined;

      expect(logger.formatMessage('error', error)).toBe(
        'level=error\tmessage=Test error\toptionalParams=[]',
      );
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
          `level=${level}\tmessage=Test message\toptionalParams=["TestContext"]`,
        );
      },
    );
  });
});
