
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  Clock3,
  IndianRupee,
  Users,
} from "lucide-react";

const stats = [
  {
    title: "Total Revenue",
    value: "₹48,250",
    change: "+12.5%",
    description: "Compared to last month",
    icon: IndianRupee,
    positive: true,
    iconStyle: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Bookings",
    value: "186",
    change: "+8.2%",
    description: "Compared to last month",
    icon: CalendarCheck,
    positive: true,
    iconStyle: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Total Customers",
    value: "124",
    change: "+5.4%",
    description: "Compared to last month",
    icon: Users,
    positive: true,
    iconStyle: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Pending Bookings",
    value: "12",
    change: "-2.4%",
    description: "Compared to last month",
    icon: Clock3,
    positive: false,
    iconStyle: "bg-amber-50 text-amber-600",
  },
];

const bookings = [
  {
    name: "Aarav Sharma",
    service: "Haircut & Styling",
    time: "09:30 AM",
    status: "Confirmed",
    initials: "AS",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Priya Verma",
    service: "Facial Treatment",
    time: "10:30 AM",
    status: "Pending",
    initials: "PV",
    color: "bg-pink-100 text-pink-700",
  },
  {
    name: "Rahul Mehta",
    service: "Hair Spa",
    time: "11:15 AM",
    status: "Confirmed",
    initials: "RM",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "Sneha Gupta",
    service: "Eyebrow Threading",
    time: "12:00 PM",
    status: "Cancelled",
    initials: "SG",
    color: "bg-amber-100 text-amber-700",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Wednesday, December 10, 2026
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Good afternoon, Prabhakar!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here is what is happening with your business today.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
        >
          <CalendarDays className="h-4 w-4" />
          Add booking
        </button>
      </section>

      {/* Stats */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Business Overview
          </h2>
          <span className="text-xs text-slate-500">
            Sample dashboard data
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>
                    <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                      {stat.value}
                    </h3>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconStyle}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                      stat.positive ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {stat.positive ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {stat.change}
                  </span>

                  <span className="text-xs text-slate-400">
                    {stat.description}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Dashboard Grid */}
      <section className="grid gap-6 xl:grid-cols-3">
        {/* Revenue Chart Placeholder */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">
                Revenue Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your business revenue performance
              </p>
            </div>

            <select
              aria-label="Revenue period"
              defaultValue="7days"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400"
            >
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
              <option value="90days">Last 90 days</option>
            </select>
          </div>

          <div className="mt-8 flex h-52 items-end justify-between gap-2 border-b border-slate-100 px-1">
            {[38, 58, 45, 75, 52, 88, 68, 95, 62, 78, 54, 84].map(
              (height, index) => (
                <div
                  key={index}
                  className="group flex h-full flex-1 items-end"
                >
                  <div
                    style={{ height: `${height}%` }}
                    className="w-full rounded-t-md bg-blue-100 transition-colors group-hover:bg-blue-500"
                  />
                </div>
              ),
            )}
          </div>

          <div className="mt-3 flex justify-between text-xs text-slate-400">
            <span>Dec 01</span>
            <span>Dec 03</span>
            <span>Dec 05</span>
            <span>Dec 07</span>
            <span>Dec 10</span>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Illustrative chart — actual revenue data will come from the API.
          </p>
        </div>

        {/* Booking Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Booking Summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">Today&apos;s activity</p>
            </div>

            <CalendarCheck className="h-5 w-5 text-blue-600" />
          </div>

          <div className="mt-7 space-y-6">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Confirmed</span>
                <span className="font-semibold text-slate-900">18</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[72%] rounded-full bg-emerald-500" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Pending</span>
                <span className="font-semibold text-slate-900">5</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[35%] rounded-full bg-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Cancelled</span>
                <span className="font-semibold text-slate-900">2</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[15%] rounded-full bg-red-400" />
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              25 bookings today
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-700">
              Keep track of your daily business activity.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div>
            <h2 className="font-semibold text-slate-900">
              Recent Bookings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest customer appointments
            </p>
          </div>

          <a
            href="/dashboard/bookings"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-162 text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {bookings.map((booking) => (
                <tr key={booking.name} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold ${booking.color}`}
                      >
                        {booking.initials}
                      </div>
                      <span className="text-sm font-medium text-slate-800">
                        {booking.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {booking.service}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {booking.time}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        booking.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : booking.status === "Pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
