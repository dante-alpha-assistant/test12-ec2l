"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Pencil, Save, X, Briefcase, Activity } from "lucide-react";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  notes: string;
  created_at: string;
}

interface Deal {
  id: string;
  title: string;
  value: number;
  stage: string;
}

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  created_at: string;
}

const statusOptions = ["lead", "prospect", "customer", "churned"];

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Customer>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [cRes, dRes, aRes] = await Promise.all([
          fetch(`/api/customers/${id}`),
          fetch("/api/deals"),
          fetch("/api/activities"),
        ]);
        if (cRes.ok) {
          const c = await cRes.json();
          setCustomer(c);
          setForm(c);
        } else {
          router.push("/customers");
        }
        if (dRes.ok) {
          const allDeals: Deal[] = await dRes.json();
          setDeals(allDeals.filter((d: Deal & { customer_id?: string }) => d.customer_id === id));
        }
        if (aRes.ok) {
          const allActivities: ActivityItem[] = await aRes.json();
          setActivities(
            allActivities.filter(
              (a: ActivityItem & { customer_id?: string }) => a.customer_id === id
            )
          );
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setCustomer(form as Customer);
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 text-muted-foreground">Loading...</div>;
  if (!customer) return null;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/customers">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{customer.name}</h1>
          <p className="text-muted-foreground">{customer.company || customer.email || "—"}</p>
        </div>
        {!editing ? (
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save"}
            </Button>
            <Button variant="outline" onClick={() => { setEditing(false); setForm(customer); }}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Info */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {editing ? (
              <>
                <div>
                  <Label>Name</Label>
                  <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input value={form.company || ""} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div>
                  <Label>Status</Label>
                  <select
                    value={form.status || "lead"}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Notes</Label>
                  <textarea
                    value={form.notes || ""}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="outline">{customer.status}</Badge>
                  <span className="text-muted-foreground">Email</span>
                  <span>{customer.email || "—"}</span>
                  <span className="text-muted-foreground">Phone</span>
                  <span>{customer.phone || "—"}</span>
                  <span className="text-muted-foreground">Company</span>
                  <span>{customer.company || "—"}</span>
                  <span className="text-muted-foreground">Since</span>
                  <span>{new Date(customer.created_at).toLocaleDateString()}</span>
                </div>
                {customer.notes && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm">{customer.notes}</p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Deals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Deals ({deals.length})
            </CardTitle>
            <Link href="/deals">
              <Button variant="ghost" size="sm">+ New</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {deals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deals yet</p>
            ) : (
              <div className="space-y-2">
                {deals.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm font-medium">{d.title}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">${d.value?.toLocaleString()}</span>
                      <Badge variant="outline" className="text-xs">{d.stage}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activities */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activity Timeline ({activities.length})
            </CardTitle>
            <Link href="/activities">
              <Button variant="ghost" size="sm">+ Log</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activities logged</p>
            ) : (
              <div className="space-y-3">
                {activities.map((a) => (
                  <div key={a.id} className="flex gap-3 py-2 border-b last:border-0">
                    <Badge variant="secondary" className="text-xs h-fit mt-0.5">{a.type}</Badge>
                    <div className="flex-1">
                      <p className="text-sm">{a.description || "—"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(a.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
