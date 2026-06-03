import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { proposals, gigs, users, notifications, freelancerProfiles } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const url = new URL(request.url);
    const gigId = url.searchParams.get("gigId");

    let proposalsList;
    if (gigId) {
      proposalsList = await db
        .select({
          id: proposals.id,
          gigId: proposals.gigId,
          freelancerId: proposals.freelancerId,
          description: proposals.description,
          bidAmount: proposals.bidAmount,
          estimatedDays: proposals.estimatedDays,
          status: proposals.status,
          createdAt: proposals.createdAt,
          freelancerName: users.name,
        })
        .from(proposals)
        .leftJoin(users, eq(proposals.freelancerId, users.id))
        .where(eq(proposals.gigId, parseInt(gigId)))
        .orderBy(desc(proposals.createdAt));
    } else if (payload.role === "freelancer") {
      proposalsList = await db
        .select({
          id: proposals.id,
          gigId: proposals.gigId,
          freelancerId: proposals.freelancerId,
          description: proposals.description,
          bidAmount: proposals.bidAmount,
          estimatedDays: proposals.estimatedDays,
          status: proposals.status,
          createdAt: proposals.createdAt,
          gigTitle: gigs.title,
          gigCategory: gigs.category,
          gigBudgetMin: gigs.budgetMin,
          gigBudgetMax: gigs.budgetMax,
        })
        .from(proposals)
        .leftJoin(gigs, eq(proposals.gigId, gigs.id))
        .where(eq(proposals.freelancerId, payload.userId))
        .orderBy(desc(proposals.createdAt));
    } else {
      // Client - get proposals for their gigs
      const clientGigs = await db.select({ id: gigs.id }).from(gigs).where(eq(gigs.clientId, payload.userId));
      const gigIds = clientGigs.map((g) => g.id);

      if (gigIds.length === 0) {
        return NextResponse.json({ proposals: [] });
      }

      proposalsList = await db
        .select({
          id: proposals.id,
          gigId: proposals.gigId,
          freelancerId: proposals.freelancerId,
          description: proposals.description,
          bidAmount: proposals.bidAmount,
          estimatedDays: proposals.estimatedDays,
          status: proposals.status,
          createdAt: proposals.createdAt,
          freelancerName: users.name,
          gigTitle: gigs.title,
        })
        .from(proposals)
        .leftJoin(users, eq(proposals.freelancerId, users.id))
        .leftJoin(gigs, eq(proposals.gigId, gigs.id))
        .where(eq(gigs.clientId, payload.userId))
        .orderBy(desc(proposals.createdAt));
    }

    return NextResponse.json({ proposals: proposalsList });
  } catch (error) {
    console.error("Proposals error:", error);
    return NextResponse.json({ error: "Failed to fetch proposals" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "freelancer")
      return NextResponse.json({ error: "Only freelancers can submit proposals" }, { status: 403 });

    const { gigId, description, bidAmount, estimatedDays } = await request.json();

    if (!gigId || !description || !bidAmount || !estimatedDays) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Check if already applied
    const existing = await db
      .select()
      .from(proposals)
      .where(and(eq(proposals.gigId, gigId), eq(proposals.freelancerId, payload.userId)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "You already applied to this gig" }, { status: 409 });
    }

    const [proposal] = await db
      .insert(proposals)
      .values({
        gigId,
        freelancerId: payload.userId,
        description,
        bidAmount,
        estimatedDays,
        status: "pending",
      })
      .returning();

    // Notify the client
    const [gig] = await db.select().from(gigs).where(eq(gigs.id, gigId)).limit(1);
    if (gig) {
      await db.insert(notifications).values({
        userId: gig.clientId,
        type: "proposal",
        title: "New Proposal Received",
        message: `${payload.name} submitted a proposal for "${gig.title}"`,
        link: `/gigs/${gigId}`,
      });
    }

    return NextResponse.json({ proposal, message: "Proposal submitted successfully" });
  } catch (error) {
    console.error("Proposal create error:", error);
    return NextResponse.json({ error: "Failed to submit proposal" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { proposalId, status } = await request.json();

    const [proposal] = await db
      .update(proposals)
      .set({ status })
      .where(eq(proposals.id, proposalId))
      .returning();

    if (status === "accepted") {
      // Update gig status and assigned freelancer
      await db
        .update(gigs)
        .set({ status: "in_progress", assignedTo: proposal.freelancerId })
        .where(eq(gigs.id, proposal.gigId));

      // Reject other proposals for this gig
      await db
        .update(proposals)
        .set({ status: "rejected" })
        .where(and(eq(proposals.gigId, proposal.gigId), eq(proposals.status, "pending")));

      // Notify freelancer
      const [gig] = await db.select().from(gigs).where(eq(gigs.id, proposal.gigId)).limit(1);
      await db.insert(notifications).values({
        userId: proposal.freelancerId,
        type: "proposal_accepted",
        title: "Proposal Accepted! 🎉",
        message: `Your proposal for "${gig?.title}" has been accepted`,
        link: `/gigs/${proposal.gigId}`,
      });
    }

    return NextResponse.json({ proposal });
  } catch (error) {
    console.error("Proposal update error:", error);
    return NextResponse.json({ error: "Failed to update proposal" }, { status: 500 });
  }
}
