import type { NextApiRequest, NextApiResponse } from "next";
import cookie from "cookie";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader(
    "Set-Cookie",
    cookie.serialize("tldraw_user", "", {
      httpOnly: true,
      path: "/",
      maxAge: 0
    })
  );

  return res.json({ ok: true });
}
