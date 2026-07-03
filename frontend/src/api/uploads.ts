import { apiFetch } from './client';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

async function getPresignedUploadUrl(
  token: string,
  file: File
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const res = await apiFetch(`${BASE_URL}/api/uploads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ contentType: file.type, fileSizeBytes: file.size }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to get upload URL');
  return json.data as { uploadUrl: string; publicUrl: string };
}

async function uploadFileToS3(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!res.ok) throw new Error('Upload to S3 failed');
}

export { getPresignedUploadUrl, uploadFileToS3 };
