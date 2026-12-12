import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { VendorMenuManager } from "@/components/vendor-menu-manager";

export default async function VendorMenuPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const vendor = await db.vendor.findUnique({
    where: { userId: session.user.id },
    include: {
      menuItems: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { category: true },
      },
    },
  });

  if (!vendor) redirect("/dashboard");

  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Menu Management</h1>
      </div>
      <VendorMenuManager
        vendorId={vendor.id}
        initialItems={vendor.menuItems}
        categories={categories}
      />
    </div>
  );
}
