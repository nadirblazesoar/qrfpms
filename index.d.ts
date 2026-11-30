// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
export declare const API: string;
export declare const KEY_URL: string;
export declare const USAGE: string;

export declare class MemecoinApiError extends Error {
  constructor(message: string, status?: number, code?: string, retryAfter?: number);
  name: 'MemecoinApiError';
  status?: number;
  code?: string;
  retryAfter?: number;
  toJSON(): { name: string; message: string; status?: number; code?: string; retryAfter?: number };
}

export interface CallOptions {
  key?: string;
  baseUrl?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  retry?: boolean | number;
  baseDelayMs?: number;
  [key: string]: unknown;
}

export declare function judge(...args: any[]): any;
export declare function scanOnce(...args: any[]): any;
export declare function line(...args: any[]): any;
export declare function run(args: { _: string[]; [key: string]: unknown }): Promise<{ data: any; text: string } | null>;
