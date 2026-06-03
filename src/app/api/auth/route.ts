import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, freelancerProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword, createToken } from "@/lib/auth";

// POST = Login
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = await createToken({
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, location: user.location },
      message: "Login successful",
    });
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT = Register
export async function PUT(request: NextRequest) {
  try {
    const { name, email, password, role, location } = await request.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password required" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashed = await hashPassword(password);
    const userRole = role === "freelancer" ? "freelancer" : "client";

    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        password: hashed,
        role: userRole,
        location: location || null,
        verified: false,
      })
      .returning();

    if (userRole === "freelancer") {
      await db.insert(freelancerProfiles).values({
        userId: user.id,
        title: "New Freelancer",
        skills: [],
        hourlyRate: 0,
        portfolio: [],
        certifications: [],
        experience: [],
        availability: "available",
        rating: 0,
        totalReviews: 0,
        completedJobs: 0,
        totalEarnings: 0,
        verificationBadge: false,
      });
    }

    const token = await createToken({
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      message: "Registration successful",
    });
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE = Logout
export async function DELETE() {
  const response = NextResponse.json({ message: "Logged out" });
  response.cookies.set("auth_token", "", { maxAge: 0, path: "/" });
  return response;
}
