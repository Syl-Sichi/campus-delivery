import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  price: z.number().positive().optional(),
  categoryId: z.string().nullable().optional(),
  isPopular: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
});

async function getOwnedItem(userId: string, itemId: string) {
  const vendor = await db.vendor.findUnique({ where: { userId } });
  if (!vendor) return null;

  const item = await db.menuItem.findUnique({ where: { id: itemId } });
  if (!item || item.vendorId !== vendor.id) return null;

  return item;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const owned = await getOwnedItem(session.user.id, id);
    if (!owned) {
      return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const updated = await db.menuItem.update({
      where: { id },
      data: parsed.data,
      include: { category: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update menu item error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const owned = await getOwnedItem(session.user.id, id);
    if (!owned) {
      return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });
    }

    await db.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete menu item error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
