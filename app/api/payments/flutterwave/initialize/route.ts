import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  orderId: z.string(),
});

/**
 * Initialize a Flutterwave payment for an order.
 * Requires FLUTTERWAVE_SECRET_KEY in env.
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

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({
        message: "Flutterwave not configured. Order remains pending.",
        mock: true,
        orderId: order.id,
        amount: order.total,
      });
    }

    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: order.orderNumber,
        amount: order.total,
        currency: "NGN",
        redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/customer/orders/${order.id}?paid=1`,
        customer: {
          email: order.customer.email,
          name: order.customer.name || "Customer",
          phonenumber: order.customer.phone || undefined,
        },
        customizations: {
          title: "Campus Delivery",
          description: `Payment for order ${order.orderNumber}`,
        },
        meta: {
          orderId: order.id,
          orderNumber: order.orderNumber,
        },
      }),
    });

    const data = await response.json();

    if (data.status !== "success") {
      return NextResponse.json(
        { error: data.message || "Failed to initialize Flutterwave payment" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      payment_link: data.data.link,
      tx_ref: order.orderNumber,
    });
  } catch (error) {
    console.error("Flutterwave initialize error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
