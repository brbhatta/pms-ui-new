// `src/framework/api/frontendLog.ts`
import { LogLevel } from './errors';

export type FrontendLogOptions = {
  service?: string;
  message: string;
  dbid?: string;
  url?: string;
  type?: string;
  fid?: string;
  data?: Record<string, unknown>;
  level?: LogLevel;
  team?: string;
  error?: unknown; // allow passing an Error (or anything) directly
};

export const DefaultFrontendLogOptions: Partial<
    Omit<FrontendLogOptions, 'fid' | 'service' | 'message'>
> = {
  type: 'javascript',
  data: {
    userAgent: navigator.userAgent,
  },
};

export async function frontendLog(options: FrontendLogOptions): Promise<void> {
  const {
    service = getServiceDefault(),
    message,
    dbid = DefaultFrontendLogOptions.dbid,
    url = DefaultFrontendLogOptions.url,
    type = DefaultFrontendLogOptions.type,
    fid = getFidDefault(),
    data,
    level = DefaultFrontendLogOptions.level,
    team = DefaultFrontendLogOptions.team,
    error,
  } = options;

  const payload = {
    message,
    service,
    dbid,
    url,
    type,
    fid,
    data: {
      ...DefaultFrontendLogOptions.data,
      ...data,
      ...(error ? { error: serializeError(error) } : null),
    },
    level,
    team,
  };

  try {
    await fetch('/api/errorlogger/log', {
      method: 'POST',
      body: JSON.stringify(payload),
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-REQUESTED-WITH': 'fetch',
        'X-METADATA': 'skip',
      },
    });
  } catch (e) {
    console.error('Unable to post to error log', e);
  }
}

function getServiceDefault(): string | undefined {
  return getAppNamespace();
}

function getFidDefault(): string | undefined {
  return getFidOrNull() ?? undefined;
}

function getAppNamespace(): string | undefined {
  // Prefer an explicit global if your app sets it (optional)
  const w = window as unknown as {
    __APP_NAMESPACE__?: string;
    APP_NAMESPACE?: string;
  };

  return w.__APP_NAMESPACE__ ?? w.APP_NAMESPACE ?? undefined;
}

function getFidOrNull(): string | null {
  // Prefer a global, otherwise try localStorage key `fid`
  const w = window as unknown as { __FID__?: string; FID?: string };

  const fromGlobal = w.__FID__ ?? w.FID;
  if (typeof fromGlobal === 'string' && fromGlobal.trim().length > 0) return fromGlobal;

  try {
    const fromStorage = localStorage.getItem('fid');
    return fromStorage && fromStorage.trim().length > 0 ? fromStorage : null;
  } catch {
    return null;
  }
}

function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message,
      stack: err.stack,
      cause: (err as { cause?: unknown }).cause,
    };
  }

  if (typeof err === 'object' && err !== null) {
    try {
      return JSON.parse(JSON.stringify(err)) as Record<string, unknown>;
    } catch {
      return { value: String(err) };
    }
  }

  return { value: String(err) };
}