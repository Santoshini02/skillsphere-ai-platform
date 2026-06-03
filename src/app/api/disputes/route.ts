import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { disputes, users, gigs, notifications } from "@/db/schema";
import { eq, desc, or } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const condition =
      payload.role === "admin"
        ? undefined
        : or(eq(disputes.raisedById, payload.userId), eq(disputes.againstId, payload.userId));

    const disputesList = await db
      .select({
        id: disputes.id,
        gigId: disputes.gigId,
        raisedById: disputes.raisedById,
        againstId: disputes.againstId,
        reason: disputes.reason,
        status: disputes.status,
        resolution: disputes.resolution,
        evidence: disputes.evidence,
        createdAt: disputes.createdAt,
        gigTitle: gigs.title,
      })
      .from(disputes)
      .leftJoin(gigs, eq(disputes.gigId, gigs.id))
      .where(condition)
      .orderBy(desc(disputes.createdAt));

    // Enrich with user names
    const enriched = await Promise.all(
      disputesList.map(async (d) => {
        const [raiser] = await db.select({ name: users.name }).from(users).where(eq(users.id, d.raisedById)).limit(1);
        const [against] = await db.select({ name: users.name }).from(users).where(eq(users.id, d.againstId)).limit(1);
        return { ...d, raisedByName: raiser?.name, againstName: against?.name };
      })
    );

    return NextResponse.json({ disputes: enriched });
  } catch (error) {
    console.error("Disputes error:", error);
    return NextResponse.json({ error: "Failed to fetch disputes" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { gigId, againstId, reason } = await request.json();

    const [dispute] = await db
      .insert(disputes)
      .values({
        gigId,
        raisedById: payload.userId,
        againstId,
        reason,
        status: "open",
        evidence: [],
      })
      .returning();

    // Notify admin
    const admins = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    for (const admin of admins) {
      await db.insert(notifications).values({
        userId: admin.id,
        type: "dispute",
        title: "New Dispute Filed",
        message: `${payload.name} filed a dispute`,
        link: "/admin",
      });
    }

    return NextResponse.json({ dispute, message: "Dispute filed successfully" });
  } catch (error) {
    console.error("Dispute create error:", error);
    return NextResponse.json({ error: "Failed to file dispute" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "admin")
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    const { disputeId, status, resolution } = await request.json();

    const [updated] = await db
      .update(disputes)
      .set({ status, resolution })
      .where(eq(disputes.id, disputeId))
      .returning();

    // Notify both parties
    if (updated) {
      for (const userId of [updated.raisedById, updated.againstId]) {
        await db.insert(notifications).values({
          userId,
          type: "dispute_update",
          title: "Dispute Updated",
          message: `Your dispute has been ${status}`,
          link: "/disputes",
        });
      }
    }

    return NextResponse.json({ dispute: updated });
  } catch (error) {
    console.error("Dispute update error:", error);
    return NextResponse.json({ error: "Failed to update dispute" }, { status: 500 });
  }
}
