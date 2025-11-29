import { prisma } from './prisma';
import cookie from 'cookie';
import { NextApiRequest } from 'next';

const COOKIE_NAME = 'tldraw_user';

export async function getCurrentUser(req: NextApiRequest) {
  const raw = req.headers.cookie;
  if (!raw) return null;

  const parsed = cookie.parse(raw || '');
  const id = parsed[COOKIE_NAME];
  if (!id) return null;

  return prisma.user.findUnique({ where: { id: Number(id) } });
}

export function setUserCookie(res: any, userId: number) {
  res.setHeader(
    'Set-Cookie',
    cookie.serialize('tldraw_user', String(userId), {
      httpOnly: true,
      path: '/',
    })
  );
}
