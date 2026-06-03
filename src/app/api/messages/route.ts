import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { eq, or, and, desc, sql } from "drizzle-orm";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const url = new URL(request.url);
    const countOnly = url.searchParams.get("countOnly");
    const otherId = url.searchParams.get("userId");

    if (countOnly) {
      const result = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(messages)
        .where(and(eq(messages.receiverId, payload.userId), eq(messages.read, false)));
      return NextResponse.json({ unreadCount: result[0]?.count || 0 });
    }

    if (otherId) {
      // Get conversation with specific user
      const conv = await db
        .select()
        .from(messages)
        .where(
          or(
            and(eq(messages.senderId, payload.userId), eq(messages.receiverId, parseInt(otherId))),
            and(eq(messages.senderId, parseInt(otherId)), eq(messages.receiverId, payload.userId))
          )
        )
        .orderBy(messages.createdAt)
        .limit(100);

      // Mark messages as read
      await db
        .update(messages)
        .set({ read: true })
        .where(
          and(eq(messages.senderId, parseInt(otherId)), eq(messages.receiverId, payload.userId))
        );

      return NextResponse.json({ messages: conv });
    }

    // Get all conversations (latest message per conversation partner)
    const allMessages = await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        content: messages.content,
        read: messages.read,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(or(eq(messages.senderId, payload.userId), eq(messages.receiverId, payload.userId)))
      .orderBy(desc(messages.createdAt));

    // Group by conversation partner
    const conversationMap = new Map<number, typeof allMessages[0]>();
    for (const msg of allMessages) {
      const partnerId = msg.senderId === payload.userId ? msg.receiverId : msg.senderId;
      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, msg);
      }
    }

    const conversations = await Promise.all(
      Array.from(conversationMap.entries()).map(async ([partnerId, lastMsg]) => {
        const [partner] = await db
          .select({ id: users.id, name: users.name, avatar: users.avatar, role: users.role })
          .from(users)
          .where(eq(users.id, partnerId))
          .limit(1);

        const unreadCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(messages)
          .where(
            and(
              eq(messages.senderId, partnerId),
              eq(messages.receiverId, payload.userId),
              eq(messages.read, false)
            )
          );

        return {
          partner,
          lastMessage: lastMsg,
          unread: unreadCount[0]?.count || 0,
        };
      })
    );

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error("Messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { receiverId, content } = await request.json();

    if (!receiverId || !content) {
      return NextResponse.json({ error: "Receiver and content required" }, { status: 400 });
    }

    const [message] = await db
      .insert(messages)
      .values({
        senderId: payload.userId,
        receiverId,
        content,
        read: false,
      })
      .returning();

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
