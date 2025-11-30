import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../../lib/prisma";
import { getCurrentUser } from "../../../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);
  if (!user) return res.status(401).json({ error: "login required" });

  const projectId = Number(req.query.id);

  // Load project with shares
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { shares: true },
  });

  if (!project) return res.status(404).json({ error: "project not found" });

  const isOwner = project.ownerId === user.id;
  const isShared = project.shares.some((s: any) => s.userId === user.id);

  if (!isOwner && !isShared) {
    return res.status(403).json({ error: "no access" });
  }

  // GET → List whiteboards
  if (req.method === "GET") {
    const whiteboards = await prisma.whiteboard.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    });

    return res.json({ whiteboards });
  }

  // POST → Create a new whiteboard
  if (req.method === "POST") {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name required" });

    const whiteboard = await prisma.whiteboard.create({
      data: {
        name,
        projectId,
        data: JSON.stringify({}), // empty TLDraw document initially
      },
    });

    return res.json({ whiteboard });
  }

  return res.status(405).json({ error: "method not allowed" });
}
