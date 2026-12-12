"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, X } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  isAvailable: boolean;
  isPopular: boolean;
  categoryId: string | null;
  category?: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

interface Props {
  vendorId: string;
  initialItems: MenuItem[];
  categories: Category[];
}

export function VendorMenuManager({ vendorId, initialItems, categories }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    isPopular: false,
  });

  function resetForm() {
    setForm({ name: "", description: "", price: "", categoryId: "", isPopular: false });
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(item: MenuItem) {
    setForm({
      name: item.name,
      description: item.description || "",
      price: String(item.price),
      categoryId: item.categoryId || "",
      isPopular: item.isPopular,
    });
    setEditingId(item.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: form.name,
      description: form.description || null,
      price: parseFloat(form.price),
      categoryId: form.categoryId || null,
      isPopular: form.isPopular,
    };

    try {
      if (editingId) {
        const res = await fetch(`/api/vendor/menu/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setItems((prev) => prev.map((i) => (i.id === editingId ? { ...i, ...updated } : i)));
          resetForm();
          router.refresh();
        }
      } else {
        const res = await fetch("/api/vendor/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, vendorId }),
        });
        if (res.ok) {
          const created = await res.json();
          setItems((prev) => [...prev, created]);
          resetForm();
          router.refresh();
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function toggleAvailability(id: string, current: boolean) {
    const res = await fetch(`/api/vendor/menu/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !current }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, isAvailable: !current } : i))
      );
    }
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this menu item?")) return;
    const res = await fetch(`/api/vendor/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add Item
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{editingId ? "Edit Item" : "New Item"}</h3>
                <Button type="button" variant="ghost" size="icon" onClick={resetForm}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Name</Label>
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
                  <Label>Price (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="50"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                />
                Mark as Popular
              </label>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving..." : editingId ? "Update Item" : "Add Item"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {items.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No menu items yet. Add your first item!
            </CardContent>
          </Card>
        )}

        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium">{item.name}</p>
                  {!item.isAvailable && <Badge variant="secondary">Unavailable</Badge>}
                  {item.isPopular && (
                    <Badge className="bg-orange-100 text-orange-700">Popular</Badge>
                  )}
                </div>
                {item.description && (
                  <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                )}
                <p className="text-sm font-semibold mt-1">{formatCurrency(item.price)}</p>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleAvailability(item.id, item.isAvailable)}
                >
                  {item.isAvailable ? "Hide" : "Show"}
                </Button>
                <Button size="icon" variant="ghost" onClick={() => startEdit(item)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-red-500"
                  onClick={() => deleteItem(item.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
