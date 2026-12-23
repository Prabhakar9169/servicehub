
import {
  Building2,
  Users,
  CreditCard,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  {
    title: "Total Businesses",
    value: "--",
    description: "Registered on ServiceHub",
    icon: Building2,
  },
  {
    title: "Total Users",
    value: "--",
    description: "All platform users",
    icon: Users,
  },
  {
    title: "Active Subscriptions",
    value: "--",
    description: "Currently active plans",
    icon: CreditCard,
  },
  {
    title: "Total Revenue",
    value: "--",
    description: "Platform earnings",
    icon: IndianRupee,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight">
          Overview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back! Here is an overview of your platform.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border bg-background p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>

                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon className="size-5" />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Activity placeholder */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-background p-5">
          <h3 className="font-semibold">Recent Businesses</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Newly registered businesses will appear here.
          </p>

          <div className="flex min-h-40 flex-col items-center justify-center text-center">
            <Building2 className="size-9 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium">
              No data available
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Business activity will be displayed here.
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <h3 className="font-semibold">Recent Users</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Latest platform registrations.
          </p>

          <div className="flex min-h-40 flex-col items-center justify-center text-center">
            <Users className="size-9 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium">
              No data available
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              User activity will be displayed here.
            </p>
          </div>
        </div>
      </section>

      {/* Platform status */}
      <section className="rounded-xl border bg-background p-5">
        <div className="flex items-center gap-2">
          <ArrowUpRight className="size-5 text-primary" />
          <h3 className="font-semibold">Platform Status</h3>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Your ServiceHub administration panel is ready.
        </p>
      </section>
    </div>
  );
}
