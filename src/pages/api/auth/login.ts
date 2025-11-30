import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';
import cookie from 'cookie';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { username } = req.body;

  const normalized = username.trim().toLowerCase();

  let user = await prisma.user.findUnique({
    where: { username: normalized },
  });

  if (!user) {
    user = await prisma.user.create({
      data: { username: normalized },
    });
  }

  // Set login cookie
  res.setHeader("Set-Cookie",
    cookie.serialize("tldraw_user", String(user.id), {
      httpOnly: true,
      path: "/",
    })
  );

  return res.json({ user });
}
