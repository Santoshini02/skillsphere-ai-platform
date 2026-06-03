import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, freelancerProfiles, reviews } from "@/db/schema";
import { eq, desc, ilike, and, gte, or, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const search = url.searchParams.get("search") || "";
    const skill = url.searchParams.get("skill") || "";
    const location = url.searchParams.get("location") || "";
    const minRate = url.searchParams.get("minRate");
    const maxRate = url.searchParams.get("maxRate");
    const availability = url.searchParams.get("availability") || "";

    // Single freelancer detail
    if (id) {
      const [freelancer] = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          avatar: users.avatar,
          location: users.location,
          bio: users.bio,
          verified: users.verified,
          createdAt: users.createdAt,
          profileId: freelancerProfiles.id,
          title: freelancerProfiles.title,
          skills: freelancerProfiles.skills,
          hourlyRate: freelancerProfiles.hourlyRate,
          portfolio: freelancerProfiles.portfolio,
          certifications: freelancerProfiles.certifications,
          experience: freelancerProfiles.experience,
          availability: freelancerProfiles.availability,
          rating: freelancerProfiles.rating,
          totalReviews: freelancerProfiles.totalReviews,
          completedJobs: freelancerProfiles.completedJobs,
          totalEarnings: freelancerProfiles.totalEarnings,
          verificationBadge: freelancerProfiles.verificationBadge,
        })
        .from(users)
        .innerJoin(freelancerProfiles, eq(users.id, freelancerProfiles.userId))
        .where(eq(users.id, parseInt(id)))
        .limit(1);

      if (!freelancer) {
        return NextResponse.json({ error: "Freelancer not found" }, { status: 404 });
      }

      const freelancerReviews = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          reviewerName: users.name,
          createdAt: reviews.createdAt,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.reviewerId, users.id))
        .where(eq(reviews.revieweeId, parseInt(id)))
        .orderBy(desc(reviews.createdAt));

      return NextResponse.json({ freelancer, reviews: freelancerReviews });
    }

    // List all freelancers
    const conditions = [eq(users.role, "freelancer")];

    if (search) {
      conditions.push(
        or(ilike(users.name, `%${search}%`), ilike(users.location, `%${search}%`))!
      );
    }
    if (location) {
      conditions.push(ilike(users.location, `%${location}%`));
    }
    if (availability) {
      conditions.push(eq(freelancerProfiles.availability, availability));
    }

    let query = db
      .select({
        id: users.id,
        name: users.name,
        avatar: users.avatar,
        location: users.location,
        verified: users.verified,
        title: freelancerProfiles.title,
        skills: freelancerProfiles.skills,
        hourlyRate: freelancerProfiles.hourlyRate,
        availability: freelancerProfiles.availability,
        rating: freelancerProfiles.rating,
        totalReviews: freelancerProfiles.totalReviews,
        completedJobs: freelancerProfiles.completedJobs,
        verificationBadge: freelancerProfiles.verificationBadge,
      })
      .from(users)
      .innerJoin(freelancerProfiles, eq(users.id, freelancerProfiles.userId))
      .where(and(...conditions))
      .orderBy(desc(freelancerProfiles.rating))
      .limit(50);

    const freelancers = await query;

    // Apply additional filters (skill, rate) in memory for simplicity with jsonb
    let filtered = freelancers;
    if (skill) {
      filtered = filtered.filter((f) => {
        const skills = (f.skills as Array<{ name: string }>) || [];
        return skills.some((s) => s.name.toLowerCase().includes(skill.toLowerCase()));
      });
    }
    if (minRate) {
      filtered = filtered.filter((f) => (f.hourlyRate || 0) >= parseInt(minRate));
    }
    if (maxRate) {
      filtered = filtered.filter((f) => (f.hourlyRate || 0) <= parseInt(maxRate));
    }

    return NextResponse.json({ freelancers: filtered });
  } catch (error) {
    console.error("Freelancers error:", error);
    return NextResponse.json({ error: "Failed to fetch freelancers" }, { status: 500 });
  }
}
