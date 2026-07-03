import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { createPresignedUpload } from '../services/uploads-service';

const uploadsRouter = Router();

const presignSchema = z.object({
  contentType: z.string().min(1),
  fileSizeBytes: z.number().int().positive(),
});

uploadsRouter.post('/', authenticate, async (req, res) => {
  const parsed = presignSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  try {
    const result = await createPresignedUpload(
      parsed.data.contentType,
      parsed.data.fileSizeBytes
    );
    return res.status(200).json({ data: result });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_CONTENT_TYPE') {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }
    if (err instanceof Error && err.message === 'FILE_TOO_LARGE') {
      return res.status(400).json({ error: 'File must be 5 MB or smaller' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export { uploadsRouter };
