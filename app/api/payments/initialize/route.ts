import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  orderId: z.string(),
});

/**
 * Initialize a Paystack payment for an order.
 * Requires PAYSTACK_SECRET_KEY in env.
 * Returns authorization_url for the frontend to redirect the user.
 */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { id: parsed.data.orderId },
      include: { customer: true },
    });

    if (!order || order.customerId !== session.user.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "CANCELLED") {
      return NextResponse.json({ error: "Order is cancelled" }, { status: 400 });
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      // Fallback for development without Paystack keys
      return NextResponse.json({
        message: "Payment gateway not configured. Order remains pending.",
        mock: true,
        orderId: order.id,
        amount: order.total,
      });
    }

    // Amount in kobo (Paystack expects smallest currency unit)
    const amountInKobo = Math.round(order.total * 100);

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: order.customer.email,
        amount: amountInKobo,
        reference: order.orderNumber,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/customer/orders/${order.id}?paid=1`,
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          customerId: order.customerId,
        },
      }),
    });

    const data = await response.json();

    if (!data.status) {
      return NextResponse.json(
        { error: data.message || "Failed to initialize payment" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      authorization_url: data.data.authorization_url,
      access_code: data.data.access_code,
      reference: data.data.reference,
    });
  } catch (error) {
    console.error("Payment initialize error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
