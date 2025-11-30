import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../lib/prisma";
import { getCurrentUser } from "../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);

  if (!user) return res.status(401).json({ error: "login required" });

  if (req.method === "GET") {
    const owned = await prisma.project.findMany({
      where: { ownerId: user.id },
      include: { owner: true },
    });

    const shared = await prisma.project.findMany({
      where: { shares: { some: { userId: user.id } } },
      include: { owner: true },
    });

    return res.json({ owned, shared });
  }

  if (req.method === "POST") {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "name required" });

    const project = await prisma.project.create({
      data: {
        name,
        description: description || "",
        ownerId: user.id,
      },
    });

    return res.json({ project });
  }

  return res.status(405).end();
}
