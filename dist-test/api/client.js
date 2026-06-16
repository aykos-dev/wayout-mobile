"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicTourQueryKey = exports.apiRequest = exports.ApiError = exports.API_BASE_URL = void 0;
const react_native_1 = require("react-native");
const expo_constants_1 = __importDefault(require("expo-constants"));
const expoConstants = expo_constants_1.default;
function getExpoExtraApiBaseUrl() {
    return (expoConstants.expoConfig?.extra?.apiBaseUrl ??
        expoConstants.manifest2?.extra?.expoClient?.extra?.apiBaseUrl);
}
function getDevServerHost() {
    const hostUri = expoConstants.expoConfig?.hostUri ??
        expoConstants.manifest2?.extra?.expoClient?.hostUri ??
        expoConstants.manifest?.debuggerHost ??
        expoConstants.manifest?.packagerOpts?.host;
    if (!hostUri)
        return undefined;
    return hostUri.replace(/^https?:\/\//, '').split(':')[0];
}
function getLocalApiBaseUrl() {
    const devHost = getDevServerHost();
    if (__DEV__ && devHost && devHost !== 'localhost' && devHost !== '127.0.0.1') {
        return `http://${devHost}:3000/v1`;
    }
    return react_native_1.Platform.OS === 'android' ? 'http://10.0.2.2:3000/v1' : 'http://localhost:3000/v1';
}
exports.API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ??
    (__DEV__ ? getLocalApiBaseUrl() : undefined) ??
    getExpoExtraApiBaseUrl() ??
    getLocalApiBaseUrl();
class ApiError extends Error {
    status;
    body;
    constructor(message, status, body) {
        super(message);
        this.status = status;
        this.body = body;
    }
}
exports.ApiError = ApiError;
function buildUrl(path, query) {
    const url = new URL(path.replace(/^\//, ''), `${exports.API_BASE_URL.replace(/\/$/, '')}/`);
    Object.entries(query ?? {}).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '')
            return;
        if (Array.isArray(value)) {
            value.forEach((item) => url.searchParams.append(key, String(item)));
            return;
        }
        url.searchParams.set(key, String(value));
    });
    return url.toString();
}
async function apiRequest(path, options = {}) {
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
    return body;
}
exports.apiRequest = apiRequest;
function publicTourQueryKey(params) {
    return ['tours', params];
}
exports.publicTourQueryKey = publicTourQueryKey;
