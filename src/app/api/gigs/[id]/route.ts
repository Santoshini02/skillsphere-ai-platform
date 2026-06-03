import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { gigs, proposals, users, freelancerProfiles, reviews } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const gigId = parseInt(id);

    const [gig] = await db
      .select({
        id: gigs.id,
        clientId: gigs.clientId,
        title: gigs.title,
        description: gigs.description,
        category: gigs.category,
        skills: gigs.skills,
        budgetMin: gigs.budgetMin,
        budgetMax: gigs.budgetMax,
        location: gigs.location,
        duration: gigs.duration,
        milestones: gigs.milestones,
        status: gigs.status,
        assignedTo: gigs.assignedTo,
        progress: gigs.progress,
        createdAt: gigs.createdAt,
        clientName: users.name,
        clientAvatar: users.avatar,
        clientLocation: users.location,
      })
      .from(gigs)
      .leftJoin(users, eq(gigs.clientId, users.id))
      .where(eq(gigs.id, gigId))
      .limit(1);

    if (!gig) {
      return NextResponse.json({ error: "Gig not found" }, { status: 404 });
    }

    const proposalsList = await db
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
        freelancerAvatar: users.avatar,
      })
      .from(proposals)
      .leftJoin(users, eq(proposals.freelancerId, users.id))
      .where(eq(proposals.gigId, gigId));

    // Get freelancer profiles for proposal submitters
    const enrichedProposals = await Promise.all(
      proposalsList.map(async (p) => {
        const [profile] = await db
          .select()
          .from(freelancerProfiles)
          .where(eq(freelancerProfiles.userId, p.freelancerId))
          .limit(1);
        return { ...p, profile };
      })
    );

    // Get reviews for this gig
    const gigReviews = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        reviewerName: users.name,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.gigId, gigId));

    return NextResponse.json({ gig, proposals: enrichedProposals, reviews: gigReviews });
  } catch (error) {
    console.error("Gig detail error:", error);
    return NextResponse.json({ error: "Failed to fetch gig" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const gigId = parseInt(id);
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.progress !== undefined) updateData.progress = body.progress;
    if (body.assignedTo !== undefined) updateData.assignedTo = body.assignedTo;
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;

    const [updated] = await db
      .update(gigs)
      .set(updateData)
      .where(eq(gigs.id, gigId))
      .returning();

    return NextResponse.json({ gig: updated });
  } catch (error) {
    console.error("Gig update error:", error);
    return NextResponse.json({ error: "Failed to update gig" }, { status: 500 });
  }
}
