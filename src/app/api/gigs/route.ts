import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { gigs, users } from "@/db/schema";
import { eq, desc, ilike, and, gte, lte, or, sql } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "";
    const location = url.searchParams.get("location") || "";
    const minBudget = url.searchParams.get("minBudget");
    const maxBudget = url.searchParams.get("maxBudget");
    const status = url.searchParams.get("status") || "open";
    const clientId = url.searchParams.get("clientId");

    const conditions = [];

    if (status) conditions.push(eq(gigs.status, status));
    if (clientId) conditions.push(eq(gigs.clientId, parseInt(clientId)));
    if (search) {
      conditions.push(
        or(ilike(gigs.title, `%${search}%`), ilike(gigs.description, `%${search}%`))!
      );
    }
    if (category) conditions.push(eq(gigs.category, category));
    if (location) conditions.push(ilike(gigs.location, `%${location}%`));
    if (minBudget) conditions.push(gte(gigs.budgetMin, parseInt(minBudget)));
    if (maxBudget) conditions.push(lte(gigs.budgetMax, parseInt(maxBudget)));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const gigsList = await db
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
        progress: gigs.progress,
        createdAt: gigs.createdAt,
        clientName: users.name,
        clientAvatar: users.avatar,
      })
      .from(gigs)
      .leftJoin(users, eq(gigs.clientId, users.id))
      .where(where)
      .orderBy(desc(gigs.createdAt))
      .limit(50);

    // Count by status
    const countResult = await db
      .select({ status: gigs.status, count: sql<number>`count(*)::int` })
      .from(gigs)
      .groupBy(gigs.status);

    return NextResponse.json({ gigs: gigsList, statusCounts: countResult });
  } catch (error) {
    console.error("Gigs list error:", error);
    return NextResponse.json({ error: "Failed to fetch gigs" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const {
      title,
      description,
      category,
      skills,
      budgetMin,
      budgetMax,
      location,
      duration,
      milestones,
    } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description required" }, { status: 400 });
    }

    const [gig] = await db
      .insert(gigs)
      .values({
        clientId: payload.userId,
        title,
        description,
        category: category || "General",
        skills: skills || [],
        budgetMin: budgetMin || 0,
        budgetMax: budgetMax || 0,
        location: location || "",
        duration: duration || "Not specified",
        milestones: milestones || [],
        status: "open",
        progress: 0,
      })
      .returning();

    return NextResponse.json({ gig, message: "Gig created successfully" });
  } catch (error) {
    console.error("Gig create error:", error);
    return NextResponse.json({ error: "Failed to create gig" }, { status: 500 });
  }
}
