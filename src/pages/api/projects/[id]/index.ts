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

  if (req.method === "PUT") {
    if (!isOwner) return res.status(403).json({ error: "only owner can edit project" });

    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        name,
        description: description ?? project.description,
      },
    });

    return res.json({ project: updated });
  }

  if (req.method === "DELETE") {
    if (!isOwner) return res.status(403).json({ error: "only owner can delete project" });

    try {
      await prisma.whiteboard.deleteMany({ where: { projectId } });
      await prisma.projectShare.deleteMany({ where: { projectId } });

      await prisma.project.delete({ where: { id: projectId } });

      return res.json({ ok: true });
    } catch (err) {
      console.error("Delete error:", err);
      return res.status(500).json({ error: "failed to delete project" });
    }
  }

  return res.json({ project, whiteboards });
}
