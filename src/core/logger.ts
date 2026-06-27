import type { ScopedLogger } from './types';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

export class Logger implements ScopedLogger {
  constructor(
    private readonly scope: string = '',
    private readonly minLevel: LogLevel = 'info'
  ) {}

  child(scope: string): ScopedLogger {
    if (this.scope) return new Logger(`${this.scope}:${scope}`, this.minLevel);
    else return new Logger(`${scope}`, this.minLevel);
  }

  debug(message: string, meta?: unknown): void {
    this.log('debug', message, meta);
  }

  info(message: string, meta?: unknown): void {
    this.log('info', message, meta);
  }

  warn(message: string, meta?: unknown): void {
    this.log('warn', message, meta);
  }

  error(message: string, meta?: {error: Error, [key: string]: unknown}): void {
    const { error, ...restMeta } = meta || {};
    this.log('error', message, restMeta);
    if (error) console.error(error);
  }

  private log(level: LogLevel, message: string, meta?: unknown): void {
    if (LEVEL_ORDER[level] < LEVEL_ORDER[this.minLevel]) {
      return;
    }

    const args = [`[WebCompanion][${this.scope}] ${message}`];
    if (meta !== undefined) {
      args.push(meta as string);
    }

    if (level === 'debug') {
      console.debug(...args);
      return;
    }

    if (level === 'info') {
      console.info(...args);
      return;
    }

    if (level === 'warn') {
      console.warn(...args);
      return;
    }

    console.error(...args);
  }
}
