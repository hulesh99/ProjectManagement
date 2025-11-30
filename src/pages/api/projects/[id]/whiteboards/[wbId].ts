import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../../lib/prisma";
import { getCurrentUser } from "../../../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);
  if (!user) return res.status(401).json({ error: "login required" });

  const projectId = Number(req.query.id);
  const wbId = Number(req.query.wbId);

  // Load project + shares
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { shares: true },
  });

  if (!project) return res.status(404).json({ error: "project not found" });

  const isOwner = project.ownerId === user.id;
  const isShared = project.shares.some((s: any) => s.userId === user.id);
  if (!isOwner && !isShared) return res.status(403).json({ error: "no access" });

  // Handle GET (load)
  if (req.method === "GET") {
    const whiteboard = await prisma.whiteboard.findUnique({
      where: { id: wbId },
    });

    return res.json({ whiteboard });
  }

  // Handle PATCH (save)
  if (req.method === "PATCH") {
    const { data } = req.body;
    if (!data) return res.status(400).json({ error: "missing data" });

    const updated = await prisma.whiteboard.update({
      where: { id: wbId },
      data: { data },
    });

    return res.json({ ok: true, updated });
  }

  if (req.method === "DELETE") {
    // Make sure whiteboard belongs to the project
    const whiteboard = await prisma.whiteboard.findUnique({
      where: { id: wbId },
    });

    if (!whiteboard || whiteboard.projectId !== projectId) {
      return res.status(404).json({ error: "whiteboard not found" });
    }

    await prisma.whiteboard.delete({
      where: { id: wbId },
    });

    return res.json({ ok: true });
  }

  return res.status(405).json({ error: "method not allowed" });
}
