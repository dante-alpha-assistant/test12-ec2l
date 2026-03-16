"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, DollarSign, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  status: string;
  created_at: string;
}

interface Deal {
  id: string;
  title: string;
  value: number;
  stage: string;
}

const statusColors: Record<string, string> = {
  lead: "bg-blue-100 text-blue-800",
  prospect: "bg-yellow-100 text-yellow-800",
  customer: "bg-green-100 text-green-800",
  churned: "bg-red-100 text-red-800",
};

export default function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [cRes, dRes] = await Promise.all([
          fetch("/api/customers"),
          fetch("/api/deals"),
        ]);
        if (cRes.ok) setCustomers(await cRes.json());
        if (dRes.ok) setDeals(await dRes.json());
      } catch {
        // ignore errors on dashboard
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activeDeals = deals.filter(
    (d) => !["closed_won", "closed_lost"].includes(d.stage)
  );
  const totalRevenue = deals
    .filter((d) => d.stage === "closed_won")
    .reduce((sum, d) => sum + (d.value || 0), 0);

  const stats = [
    {
      title: "Total Customers",
      value: customers.length,
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Active Deals",
      value: activeDeals.length,
      icon: Briefcase,
      color: "text-yellow-600",
    },
    {
      title: "Revenue Won",
      value: `$${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Total Deals",
      value: deals.length,
      icon: TrendingUp,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Your CRM overview at a glance
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/customers">
            <Button>Add Customer</Button>
          </Link>
          <Link href="/deals">
            <Button variant="outline">New Deal</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "—" : stat.value}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Customers */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Customers</CardTitle>
          <Link href="/customers">
            <Button variant="ghost" size="sm">
              View all →
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : customers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No customers yet</p>
              <Link href="/customers">
                <Button size="sm" className="mt-3">
                  Add your first customer
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {customers.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.email || c.company || "—"}
                    </p>
                  </div>
                  <Badge
                    className={`text-xs ${statusColors[c.status] || ""}`}
                    variant="outline"
                  >
                    {c.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
