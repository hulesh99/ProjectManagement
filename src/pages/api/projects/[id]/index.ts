import { prisma } from "../../../../lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";
import { getCurrentUser } from "../../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);
  if (!user) return res.status(401).json({ error: "login required" });

  const projectId = Number(req.query.id);

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { owner: true, shares: true },
  });

  if (!project) return res.status(404).json({ error: "not found" });

  const isOwner = project.ownerId === user.id;
  const isShared = project.shares.some((s: any) => s.userId === user.id);
  if (!isOwner && !isShared) return res.status(403).json({ error: "no access" });

  const whiteboards = await prisma.whiteboard.findMany({
    where: { projectId: projectId },
    orderBy: { createdAt: "asc" },
  });

  return res.json({ project, whiteboards });
}
