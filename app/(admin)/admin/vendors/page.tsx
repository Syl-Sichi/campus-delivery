import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export default async function AdminVendorsPage() {
  const vendors = await db.vendor.findMany({
    include: {
      user: { select: { email: true, phone: true } },
      zone: true,
      _count: { select: { orders: true, menuItems: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Vendors ({vendors.length})</h1>

      <div className="space-y-3">
        {vendors.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{v.name}</p>
                  {v.isVerified ? (
                    <Badge className="bg-green-100 text-green-700">Verified</Badge>
                  ) : (
                    <Badge variant="secondary">Unverified</Badge>
                  )}
                  {v.isOpen ? (
                    <Badge className="bg-blue-100 text-blue-700">Open</Badge>
                  ) : (
                    <Badge variant="secondary">Closed</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{v.user.email}</p>
                <p className="text-sm text-muted-foreground">
                  {v._count.menuItems} items • {v._count.orders} orders
                  {v.zone && ` • ${v.zone.name}`}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-semibold">{v.rating.toFixed(1)} ★</p>
                <p className="text-muted-foreground">{v.totalReviews} reviews</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
