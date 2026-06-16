"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuth = exports.defaultProfile = void 0;
var auth_1 = require("@/state/auth");
Object.defineProperty(exports, "defaultProfile", { enumerable: true, get: function () { return auth_1.defaultProfile; } });
Object.defineProperty(exports, "useAuth", { enumerable: true, get: function () { return auth_1.useAuth; } });
