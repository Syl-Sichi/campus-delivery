import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { VendorSettingsForm } from "@/components/vendor-settings-form";

export default async function VendorSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const vendor = await db.vendor.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor) redirect("/dashboard");

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Vendor Settings</h1>
      <VendorSettingsForm
        vendor={{
          id: vendor.id,
          name: vendor.name,
          description: vendor.description,
          isOpen: vendor.isOpen,
          preparationTime: vendor.preparationTime,
          minOrderAmount: vendor.minOrderAmount,
        }}
      />
    </div>
  );
}
