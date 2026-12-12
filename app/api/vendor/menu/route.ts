import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  vendorId: z.string(),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  price: z.number().positive(),
  categoryId: z.string().nullable().optional(),
  isPopular: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const vendor = await db.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor || vendor.id !== parsed.data.vendorId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const item = await db.menuItem.create({
      data: {
        vendorId: vendor.id,
        name: parsed.data.name,
        description: parsed.data.description,
        price: parsed.data.price,
        categoryId: parsed.data.categoryId,
        isPopular: parsed.data.isPopular ?? false,
        isAvailable: true,
      },
      include: { category: true },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("Create menu item error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
