import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminZonesPage() {
  const zones = await db.campusZone.findMany({
    include: {
      _count: {
        select: { vendors: true, riders: true, addresses: true, lockers: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Campus Zones ({zones.length})</h1>

      <div className="grid sm:grid-cols-2 gap-4">
        {zones.map((z) => (
          <Card key={z.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{z.name}</p>
                {z.isActive ? (
                  <Badge className="bg-green-100 text-green-700">Active</Badge>
                ) : (
                  <Badge variant="secondary">Inactive</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-3">{z.code}</p>
              {z.description && (
                <p className="text-sm text-muted-foreground mb-3">{z.description}</p>
              )}
              <div className="flex gap-4 text-sm">
                <span>{z._count.vendors} vendors</span>
                <span>{z._count.riders} riders</span>
                <span>{z._count.addresses} addresses</span>
                <span>{z._count.lockers} lockers</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
