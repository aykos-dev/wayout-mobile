import { API_BASE_URL, ApiError } from '@/api/client';
import { useAuth } from '@/state/auth';

export type UploadedMedia = {
  url: string;
};

/**
 * Uploads one or more local image URIs to the user-facing media endpoint.
 * Returns the public URLs the server stored them under. Throws on network
 * or validation error so callers can surface a toast.
 *
 * We use FormData directly (not axios) to keep the runtime tiny and match
 * the rest of the API client which already uses `fetch`.
 */
export async function uploadReviewPhotos(uris: string[]): Promise<string[]> {
  if (uris.length === 0) return [];
  const token = useAuth.getState().accessToken;
  if (!token) throw new ApiError('not_authenticated', 401, null);

  const form = new FormData();
  uris.forEach((uri, idx) => {
    // RN's FormData type intentionally accepts the { uri, name, type } object.
    // Detect the mime crudely from the extension — the server re-validates.
    const ext = (uri.split('.').pop() ?? 'jpg').toLowerCase();
    const mime =
      ext === 'png'
        ? 'image/png'
        : ext === 'webp'
          ? 'image/webp'
          : ext === 'gif'
            ? 'image/gif'
            : ext === 'heic'
              ? 'image/heic'
              : ext === 'heif'
                ? 'image/heif'
                : 'image/jpeg';
    form.append('files', {
      uri,
      name: `review-${Date.now()}-${idx}.${ext}`,
      type: mime,
    } as unknown as Blob);
  });

  const url = `${API_BASE_URL.replace(/\/$/, '')}/media/upload`;
  const response = await fetch(url, {
    method: 'POST',
    body: form,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      // NOTE: do NOT set Content-Type — RN's fetch needs to fill in the
      // multipart boundary itself. Setting it here breaks the upload.
    },
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new ApiError(`upload_failed_${response.status}`, response.status, body);
  }
  return (body as { urls?: string[] }).urls ?? [];
}
