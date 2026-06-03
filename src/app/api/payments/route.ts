import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { payments, notifications, freelancerProfiles, gigs } from "@/db/schema";
import { eq, desc, or, sql } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const paymentsList = await db
      .select({
        id: payments.id,
        gigId: payments.gigId,
        clientId: payments.clientId,
        freelancerId: payments.freelancerId,
        amount: payments.amount,
        status: payments.status,
        type: payments.type,
        description: payments.description,
        createdAt: payments.createdAt,
        gigTitle: gigs.title,
      })
      .from(payments)
      .leftJoin(gigs, eq(payments.gigId, gigs.id))
      .where(
        payload.role === "admin"
          ? undefined
          : or(eq(payments.clientId, payload.userId), eq(payments.freelancerId, payload.userId))
      )
      .orderBy(desc(payments.createdAt))
      .limit(100);

    const stats = {
      totalEarnings: paymentsList
        .filter((p) => p.freelancerId === payload.userId && p.status === "released")
        .reduce((sum, p) => sum + p.amount, 0),
      totalSpent: paymentsList
        .filter((p) => p.clientId === payload.userId && p.status !== "refunded")
        .reduce((sum, p) => sum + p.amount, 0),
      pendingPayments: paymentsList.filter((p) => p.status === "escrow").length,
      totalTransactions: paymentsList.length,
    };

    return NextResponse.json({ payments: paymentsList, stats });
  } catch (error) {
    console.error("Payments error:", error);
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { gigId, freelancerId, amount, type, description, action } = await request.json();

    if (action === "release") {
      // Release escrow payment
      const [updated] = await db
        .update(payments)
        .set({ status: "released" })
        .where(eq(payments.id, gigId))
        .returning();

      if (updated) {
        // Update freelancer earnings
        await db
          .update(freelancerProfiles)
          .set({
            totalEarnings: sql`${freelancerProfiles.totalEarnings} + ${updated.amount}`,
          })
          .where(eq(freelancerProfiles.userId, updated.freelancerId));

        await db.insert(notifications).values({
          userId: updated.freelancerId,
          type: "payment",
          title: "Payment Released! 💰",
          message: `$${updated.amount} has been released to your account`,
          link: "/payments",
        });
      }

      return NextResponse.json({ payment: updated });
    }

    // Create new payment
    const [payment] = await db
      .insert(payments)
      .values({
        gigId,
        clientId: payload.userId,
        freelancerId,
        amount,
        type: type || "milestone",
        description: description || "Payment",
        status: "escrow",
      })
      .returning();

    await db.insert(notifications).values({
      userId: freelancerId,
      type: "payment",
      title: "Payment in Escrow",
      message: `$${amount} has been placed in escrow`,
      link: "/payments",
    });

    return NextResponse.json({ payment, message: "Payment created" });
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 });
  }
}
