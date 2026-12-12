"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  vendor: {
    id: string;
    name: string;
    description: string | null;
    isOpen: boolean;
    preparationTime: number;
    minOrderAmount: number;
  };
}

export function VendorSettingsForm({ vendor }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: vendor.name,
    description: vendor.description || "",
    isOpen: vendor.isOpen,
    preparationTime: String(vendor.preparationTime),
    minOrderAmount: String(vendor.minOrderAmount),
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch("/api/vendor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description || null,
          isOpen: form.isOpen,
          preparationTime: parseInt(form.preparationTime, 10),
          minOrderAmount: parseFloat(form.minOrderAmount),
        }),
      });

      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Business Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Prep Time (minutes)</Label>
              <Input
                type="number"
                min="5"
                value={form.preparationTime}
                onChange={(e) => setForm({ ...form, preparationTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Min Order (₦)</Label>
              <Input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.isOpen}
              onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
              className="w-4 h-4"
            />
            Currently Open for Orders
          </label>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Saving..." : "Save Settings"}
          </Button>

          {saved && (
            <p className="text-sm text-green-600 text-center">Settings saved successfully!</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
