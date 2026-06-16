import type { ApiPublicTourParams } from './types';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

type ExpoConstantsShape = typeof Constants & {
  expoConfig?: {
    extra?: { apiBaseUrl?: string };
    hostUri?: string;
  } | null;
  manifest?: {
    debuggerHost?: string;
    packagerOpts?: { host?: string };
  } | null;
  manifest2?: {
    extra?: {
      expoClient?: {
        hostUri?: string;
        extra?: { apiBaseUrl?: string };
      };
    };
  } | null;
};

const expoConstants = Constants as ExpoConstantsShape;

function getExpoExtraApiBaseUrl() {
  return (
    expoConstants.expoConfig?.extra?.apiBaseUrl ??
    expoConstants.manifest2?.extra?.expoClient?.extra?.apiBaseUrl
  );
}

function getDevServerHost() {
  const hostUri =
    expoConstants.expoConfig?.hostUri ??
    expoConstants.manifest2?.extra?.expoClient?.hostUri ??
    expoConstants.manifest?.debuggerHost ??
    expoConstants.manifest?.packagerOpts?.host;

  if (!hostUri) return undefined;
  return hostUri.replace(/^https?:\/\//, '').split(':')[0];
}

function getLocalApiBaseUrl() {
  const devHost = getDevServerHost();
  if (__DEV__ && devHost && devHost !== 'localhost' && devHost !== '127.0.0.1') {
    return `http://${devHost}:3000/v1`;
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000/v1' : 'http://localhost:3000/v1';
}

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  (__DEV__ ? getLocalApiBaseUrl() : undefined) ??
  getExpoExtraApiBaseUrl() ??
  getLocalApiBaseUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'DELETE' | 'PATCH';
  token?: string | null;
  body?: unknown;
  query?: Record<string, unknown>;
};

function buildUrl(path: string, query?: Record<string, unknown>) {
  const url = new URL(path.replace(/^\//, ''), `${API_BASE_URL.replace(/\/$/, '')}/`);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, String(item)));
      return;
    }
    url.searchParams.set(key, String(value));
  });

  return url.toString();
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new ApiError(`API request failed: ${response.status}`, response.status, body);
  }

  return body as T;
}

export function publicTourQueryKey(params: ApiPublicTourParams) {
  return ['tours', params] as const;
}
