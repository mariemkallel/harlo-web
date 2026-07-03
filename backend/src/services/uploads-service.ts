import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

const ALLOWED_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getS3Client(): S3Client {
  const region = process.env.AWS_REGION;
  if (!region) throw new Error('AWS_REGION is not set');
  return new S3Client({ region });
}

function getBucket(): string {
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) throw new Error('S3_BUCKET_NAME is not set');
  return bucket;
}

interface PresignResult {
  uploadUrl: string;
  publicUrl: string;
}

async function createPresignedUpload(
  contentType: string,
  fileSizeBytes: number
): Promise<PresignResult> {
  if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
    throw new Error('INVALID_CONTENT_TYPE');
  }
  if (fileSizeBytes > MAX_SIZE_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const ext = contentType.split('/')[1];
  const key = `uploads/${randomUUID()}.${ext}`;
  const bucket = getBucket();
  const client = getS3Client();

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: fileSizeBytes,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const region = process.env.AWS_REGION;
  const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

  return { uploadUrl, publicUrl };
}

export { createPresignedUpload };
