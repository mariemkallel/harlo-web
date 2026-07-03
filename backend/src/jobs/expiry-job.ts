import cron from 'node-cron';
import { prisma } from '../lib/prisma';

function startExpiryJob(): void {
  cron.schedule('* * * * *', async () => {
    const { count } = await prisma.statusPost.updateMany({
      where: { status: 'ACTIVE', expiresAt: { lte: new Date() } },
      data: { status: 'EXPIRED' },
    });
    if (count > 0) {
      console.log(`[expiry-job] Marked ${count} post(s) as expired`);
    }
  });
}

export { startExpiryJob };
