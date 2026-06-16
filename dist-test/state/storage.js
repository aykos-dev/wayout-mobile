"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeJson = exports.readJson = void 0;
const async_storage_1 = __importDefault(require("@react-native-async-storage/async-storage"));
async function readJson(key, fallback) {
    const raw = await async_storage_1.default.getItem(key);
    if (!raw)
        return fallback;
    try {
        return JSON.parse(raw);
    }
    catch {
        return fallback;
    }
}
exports.readJson = readJson;
async function writeJson(key, value) {
    await async_storage_1.default.setItem(key, JSON.stringify(value));
}
exports.writeJson = writeJson;
