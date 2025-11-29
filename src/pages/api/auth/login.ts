import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';
import { setUserCookie } from '../../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { username } = req.body;
  const normalized = username.trim().toLowerCase();

  let user = await prisma.user.findUnique({ where: { username: normalized } });

  if (!user) {
    user = await prisma.user.create({
      data: { username: normalized }
    });
  }

  setUserCookie(res, user.id);
  res.json({ user });
}
