import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminRidersPage() {
  const riders = await db.rider.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true } },
      zone: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Riders ({riders.length})</h1>

      <div className="space-y-3">
        {riders.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{r.user.name}</p>
                  <Badge
                    className={
                      r.status === "AVAILABLE"
                        ? "bg-green-100 text-green-700"
                        : r.status === "BUSY"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-slate-100 text-slate-600"
                    }
                  >
                    {r.status}
                  </Badge>
                  {r.isVerified && (
                    <Badge className="bg-blue-100 text-blue-700">Verified</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{r.user.email}</p>
                <p className="text-sm text-muted-foreground">
                  {r.vehicleType || "No vehicle"} • {r._count.orders} deliveries
                  {r.zone && ` • ${r.zone.name}`}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-semibold">{r.rating.toFixed(1)} ★</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
