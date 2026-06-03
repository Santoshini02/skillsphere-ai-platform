import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, users, freelancerProfiles, notifications } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }

    const reviewsList = await db
      .select({
        id: reviews.id,
        gigId: reviews.gigId,
        rating: reviews.rating,
        comment: reviews.comment,
        verified: reviews.verified,
        createdAt: reviews.createdAt,
        reviewerName: users.name,
        reviewerAvatar: users.avatar,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.revieweeId, parseInt(userId)))
      .orderBy(desc(reviews.createdAt));

    return NextResponse.json({ reviews: reviewsList });
  } catch (error) {
    console.error("Reviews error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { gigId, revieweeId, rating, comment } = await request.json();

    if (!gigId || !revieweeId || !rating) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    const [review] = await db
      .insert(reviews)
      .values({
        gigId,
        reviewerId: payload.userId,
        revieweeId,
        rating: Math.min(5, Math.max(1, rating)),
        comment: comment || "",
        verified: true,
      })
      .returning();

    // Update freelancer profile rating
    const allReviews = await db
      .select({ rating: reviews.rating })
      .from(reviews)
      .where(eq(reviews.revieweeId, revieweeId));

    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await db
      .update(freelancerProfiles)
      .set({
        rating: Math.round(avgRating * 10) / 10,
        totalReviews: allReviews.length,
      })
      .where(eq(freelancerProfiles.userId, revieweeId));

    // Notify the reviewee
    await db.insert(notifications).values({
      userId: revieweeId,
      type: "review",
      title: "New Review Received",
      message: `${payload.name} left you a ${rating}-star review`,
      link: `/profile`,
    });

    return NextResponse.json({ review, message: "Review submitted" });
  } catch (error) {
    console.error("Review create error:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
