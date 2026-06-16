"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quickRegister = void 0;
const client_1 = require("./client");
const mappers_1 = require("./mappers");
async function quickRegister(profile) {
    const response = await (0, client_1.apiRequest)('/auth/quick-register', {
        method: 'POST',
        body: {
            fullName: profile.name,
            phone: profile.phone,
            ...(profile.email ? { email: profile.email } : {}),
        },
    });
    return {
        accessToken: response.accessToken,
        profile: (0, mappers_1.mapApiUser)(response.user, profile),
    };
}
exports.quickRegister = quickRegister;
