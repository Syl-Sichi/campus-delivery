import { CampusMap } from "@/components/campus-map";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CampusMapPage() {
  const zones = await db.campusZone.findMany({
    where: { isActive: true },
    include: {
      vendors: { where: { isVerified: true }, select: { name: true, slug: true } },
      lockers: { where: { isActive: true }, select: { code: true, location: true } },
    },
  });

  // Placeholder coordinates — replace with real campus GPS data
  const demoMarkers = [
    { id: "1", lat: 6.5244, lng: 3.3792, label: "Food Court", type: "hub" as const },
    { id: "2", lat: 6.5250, lng: 3.3780, label: "Hostel A", type: "customer" as const },
    { id: "3", lat: 6.5238, lng: 3.3805, label: "Main Canteen", type: "vendor" as const },
    { id: "4", lat: 6.5255, lng: 3.3795, label: "Locker A-12", type: "locker" as const },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Campus Map</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Vendors, lockers, and delivery zones. Replace coordinates with your real campus GPS.
        </p>
      </div>

      <CampusMap markers={demoMarkers} height="400px" />

      <div className="grid sm:grid-cols-2 gap-4">
        {zones.map((z) => (
          <Card key={z.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{z.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="text-muted-foreground">{z.description || z.code}</p>
              <p>{z.vendors.length} vendors • {z.lockers.length} lockers</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
