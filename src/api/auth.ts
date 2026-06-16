import type { TravelerProfile } from '@/types';
import { apiRequest } from './client';
import { mapApiUser } from './mappers';
import type { ApiAuthResponse } from './types';

export async function quickRegister(profile: TravelerProfile) {
  const response = await apiRequest<ApiAuthResponse>('/auth/quick-register', {
    method: 'POST',
    body: {
      fullName: profile.name,
      phone: profile.phone,
      ...(profile.email ? { email: profile.email } : {}),
    },
  });

  return {
    accessToken: response.accessToken,
    profile: mapApiUser(response.user, profile),
  };
}
