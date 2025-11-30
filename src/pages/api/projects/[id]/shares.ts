// pages/api/projects/[id]/shares.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../../lib/prisma";
import { getCurrentUser } from "../../../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);
  if (!user) return res.status(401).json({ error: "login required" });

  const projectId = Number(req.query.id);
  if (!projectId) return res.status(400).json({ error: "invalid project id" });

  // Fetch project for owner verification
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { shares: true },
  });

  if (!project) return res.status(404).json({ error: "project not found" });

  const isOwner = project.ownerId === user.id;
  if (!isOwner) return res.status(403).json({ error: "only owner can manage shares" });

  // --------------------------------------------------
  // GET — List shared users
  // --------------------------------------------------
  if (req.method === "GET") {
    const shares = await prisma.projectShare.findMany({
      where: { projectId },
      include: { user: true },
    });

    return res.json({ shares });
  }

  // --------------------------------------------------
  // POST — Share project with a user
  // --------------------------------------------------
  if (req.method === "POST") {
    const { username } = req.body;

    if (!username) return res.status(400).json({ error: "username required" });

    const normalized = username.trim().toLowerCase();

    const targetUser = await prisma.user.findUnique({
      where: { username: normalized },
    });

    if (!targetUser) return res.status(404).json({ error: "user not found" });

    if (targetUser.id === user.id)
      return res.status(400).json({ error: "you can't share with yourself" });

    try {
      const share = await prisma.projectShare.create({
        data: {
          projectId,
          userId: targetUser.id,
        },
      });

      return res.status(201).json({ share });
    } catch (err) {
      return res.status(400).json({ error: "user already has access" });
    }
  }

  // --------------------------------------------------
  // DELETE — Remove shared access
  // --------------------------------------------------
  if (req.method === "DELETE") {
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ error: "userId required" });

    await prisma.projectShare.deleteMany({
      where: { projectId, userId: Number(userId) },
    });

    return res.json({ ok: true });
  }

  return res.status(405).end();
}
