import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, gigs, payments, proposals, reviews, disputes, freelancerProfiles } from "@/db/schema";
import { eq, sql, desc, count } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "admin")
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    // User counts by role
    const userCounts = await db
      .select({ role: users.role, count: sql<number>`count(*)::int` })
      .from(users)
      .groupBy(users.role);

    // Gig counts by status
    const gigCounts = await db
      .select({ status: gigs.status, count: sql<number>`count(*)::int` })
      .from(gigs)
      .groupBy(gigs.status);

    // Total revenue
    const revenueResult = await db
      .select({ total: sql<number>`COALESCE(sum(amount), 0)::int` })
      .from(payments)
      .where(eq(payments.status, "released"));

    // Payment stats
    const paymentCounts = await db
      .select({ status: payments.status, count: sql<number>`count(*)::int`, total: sql<number>`COALESCE(sum(amount), 0)::int` })
      .from(payments)
      .groupBy(payments.status);

    // Top categories
    const topCategories = await db
      .select({ category: gigs.category, count: sql<number>`count(*)::int` })
      .from(gigs)
      .groupBy(gigs.category)
      .orderBy(desc(sql`count(*)`))
      .limit(5);

    // Recent users
    const recentUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        verified: users.verified,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(10);

    // Recent gigs
    const recentGigs = await db
      .select({
        id: gigs.id,
        title: gigs.title,
        category: gigs.category,
        status: gigs.status,
        budgetMin: gigs.budgetMin,
        budgetMax: gigs.budgetMax,
        createdAt: gigs.createdAt,
      })
      .from(gigs)
      .orderBy(desc(gigs.createdAt))
      .limit(10);

    // Disputes
    const disputeCounts = await db
      .select({ status: disputes.status, count: sql<number>`count(*)::int` })
      .from(disputes)
      .groupBy(disputes.status);

    // Top freelancers
    const topFreelancers = await db
      .select({
        id: users.id,
        name: users.name,
        rating: freelancerProfiles.rating,
        completedJobs: freelancerProfiles.completedJobs,
        totalEarnings: freelancerProfiles.totalEarnings,
      })
      .from(freelancerProfiles)
      .innerJoin(users, eq(freelancerProfiles.userId, users.id))
      .orderBy(desc(freelancerProfiles.rating))
      .limit(5);

    // Job success rate
    const totalGigs = await db.select({ count: sql<number>`count(*)::int` }).from(gigs);
    const completedGigs = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(gigs)
      .where(eq(gigs.status, "completed"));

    const successRate =
      totalGigs[0].count > 0
        ? Math.round((completedGigs[0].count / totalGigs[0].count) * 100)
        : 0;

    return NextResponse.json({
      stats: {
        userCounts,
        gigCounts,
        revenue: revenueResult[0]?.total || 0,
        paymentCounts,
        topCategories,
        recentUsers,
        recentGigs,
        disputeCounts,
        topFreelancers,
        successRate,
        totalGigs: totalGigs[0].count,
        completedGigs: completedGigs[0].count,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
