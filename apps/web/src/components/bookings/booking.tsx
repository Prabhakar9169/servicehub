"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Plus,
  Search,
  IndianRupee,
  MoreHorizontal,
  Eye,
  RefreshCw,
  CalendarCheck,
  CheckCircle2,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  useBookings,
  useUpdateBookingStatus,
} from "@/features/bookings/hooks/bookings.hooks";
import { BookingForm } from "@/features/bookings/components/booking-form";
import type {
  Booking,
  BookingStatus,
} from "@/features/bookings/api/bookings.api";

type StatusFilter = BookingStatus | "ALL";

const PAGE_SIZE = 10;

const statusOptions: { label: string; value: StatusFilter }[] = [
  { label: "All bookings", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "No show", value: "NO_SHOW" },
];

function getErrorMessage(error: unknown) {
  const err = error as {
    response?: { data?: { message?: string | string[] } };
    message?: string;
  };

  const message = err.response?.data?.message ?? err.message;

  return Array.isArray(message)
    ? message.join(", ")
    : message || "Something went wrong";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatCurrency(value: number | string) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    PENDING: "border-amber-200 bg-amber-50 text-amber-700",
    CONFIRMED: "border-blue-200 bg-blue-50 text-blue-700",
    COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    CANCELLED: "border-red-200 bg-red-50 text-red-700",
    NO_SHOW: "border-slate-200 bg-slate-100 text-slate-600",
  };

  const labels: Record<BookingStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    NO_SHOW: "No show",
  };

  return (
    <Badge
      variant="outline"
      className={`lg:text-sm ${styles[status]}`}
    >
      {labels[status]}
    </Badge>
  );
}

function BookingDetails({ booking }: { booking: Booking }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-1">
        <p className="text-xs text-slate-500">Customer</p>
        <p className="font-medium text-slate-900">
          {booking.customer?.name ?? "—"}
        </p>
        <p className="text-sm text-slate-500">
          {booking.customer?.phone ?? "—"}
        </p>
        {booking.customer?.email && (
          <p className="text-sm text-slate-500">{booking.customer.email}</p>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-xs text-slate-500">Service</p>
        <p className="font-medium text-slate-900">{booking.serviceName}</p>
        <p className="text-sm text-slate-500">
          {formatCurrency(booking.servicePrice)}
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-slate-500">Date & time</p>
        <p className="font-medium text-slate-900">
          {formatDate(booking.startsAt)}
        </p>
        <p className="text-sm text-slate-500">
          {formatTime(booking.startsAt)} – {formatTime(booking.endsAt)}
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-slate-500">Assigned staff</p>
        <p className="font-medium text-slate-900">
          {booking.staff?.name ?? "Not assigned"}
        </p>
      </div>

      <div className="space-y-1 sm:col-span-2">
        <p className="text-xs text-slate-500">Booking status</p>
        <StatusBadge status={booking.status} />
      </div>

      {booking.notes && (
        <div className="space-y-1 sm:col-span-2">
          <p className="text-xs text-slate-500">Notes</p>
          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            {booking.notes}
          </p>
        </div>
      )}
    </div>
  );
}

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const {
    data: bookingsResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useBookings({
    page,
    limit: PAGE_SIZE,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(status !== "ALL" ? { status } : {}),
  });

  const updateStatus = useUpdateBookingStatus();

  const bookings = bookingsResponse?.data ?? [];
  const meta = bookingsResponse?.meta;

  const totalPages = meta?.totalPages ?? 1;
  const totalBookings = meta?.total ?? 0;

  const amountOnPage = useMemo(
    () =>
      bookings.reduce(
        (sum, booking) => sum + Number(booking.servicePrice ?? 0),
        0,
      ),
    [bookings],
  );

  const completedOnPage = useMemo(
    () => bookings.filter((b) => b.status === "COMPLETED").length,
    [bookings],
  );

  const stats = [
    {
      title: "Total Bookings",
      value: totalBookings,
      description: "Matching current filters",
      icon: CalendarDays,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Bookings on This Page",
      value: bookings.length,
      description: "Currently displayed",
      icon: Users,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
    },
    {
      title: "Completed on This Page",
      value: completedOnPage,
      description: "Finished appointments",
      icon: CheckCircle2,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
  ];

  async function handleStatusChange(booking: Booking, nextStatus: BookingStatus) {
    if (booking.status === nextStatus) return;

    try {
      await updateStatus.mutateAsync({ id: booking.id, status: nextStatus });
      toast.success("Booking status updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusFilterChange(value: StatusFilter | null) {
    if (value === null) return;

    setStatus(value);
    setPage(1);
  }

  return (
    <div className="w-full min-w-0 space-y-6 pb-8 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <CalendarCheck className="size-3.5 sm:size-4" />
            Appointment Management
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Bookings
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Manage appointments and customer bookings.
          </p>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <Button
            variant="outline"
            size="icon"
            className="h-11 w-11 shrink-0 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh bookings"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>

          <Button
            className="h-11 flex-1 bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 sm:flex-none lg:text-base"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="mr-2 size-4" />
            New Booking
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg lg:p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 lg:text-base">
                  {stat.title}
                </p>

                <div
                  className={`flex size-10 items-center justify-center rounded-xl lg:size-11 ${stat.iconBg}`}
                >
                  <Icon className={`size-5 lg:size-6 ${stat.iconColor}`} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold tabular-nums tracking-tight text-slate-900 lg:text-3xl">
                {isLoading ? "—" : stat.value}
              </p>

              <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between lg:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
              All Bookings
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {totalBookings} bookings found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-64 lg:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                placeholder="Search customer..."
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                className="h-11 border-slate-200 pl-9 text-sm focus-visible:border-blue-400 focus-visible:ring-blue-200 lg:text-base"
              />
            </div>

            <Select value={status} onValueChange={handleStatusFilterChange}>
              <SelectTrigger className="h-11 w-full border-slate-200 text-sm sm:w-44 lg:text-base">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>

              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full bg-slate-100" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50">
              <CalendarDays className="size-7 text-red-500" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              Unable to load bookings
            </h3>

            <p className="mt-1 text-sm text-slate-500 lg:text-base">
              {getErrorMessage(error)}
            </p>

            <Button
              variant="outline"
              className="mt-5 h-11 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue-50">
              <CalendarDays className="size-8 text-blue-600" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              {search || status !== "ALL"
                ? "No matching bookings"
                : "No bookings yet"}
            </h3>

            <p className="mt-1.5 max-w-sm text-sm text-slate-500 lg:text-base">
              {search || status !== "ALL"
                ? "Try changing your search or status filter."
                : "Create your first booking to get started."}
            </p>

            {!search && status === "ALL" && (
              <Button
                className="mt-5 h-11 bg-blue-600 px-5 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus className="mr-2 size-4" />
                Create booking
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-slate-50">
                    <TableHead className="min-w-52 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Customer
                    </TableHead>

                    <TableHead className="min-w-40 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Service
                    </TableHead>

                    <TableHead className="min-w-40 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Date & Time
                    </TableHead>

                    <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell lg:text-sm">
                      Staff
                    </TableHead>

                    <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell lg:text-sm">
                      Amount
                    </TableHead>

                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Status
                    </TableHead>

                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow
                      key={booking.id}
                      className="border-slate-100 hover:bg-blue-50/40"
                    >
                      <TableCell className="py-4">
                        <div className="text-sm font-semibold text-slate-900 lg:text-base">
                          {booking.customer?.name ?? "—"}
                        </div>
                        <div className="mt-1 text-xs text-slate-400 sm:text-sm">
                          {booking.customer?.phone ?? "—"}
                        </div>
                      </TableCell>

                      <TableCell className="text-sm font-medium text-slate-800 lg:text-base">
                        {booking.serviceName}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-800 lg:text-base">
                          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-100">
                            <CalendarDays className="size-4 text-blue-600" />
                          </span>
                          {formatDate(booking.startsAt)}
                        </div>
                        <div className="mt-1 pl-10 text-xs text-slate-400 sm:text-sm">
                          {formatTime(booking.startsAt)}
                        </div>
                      </TableCell>

                      <TableCell className="hidden text-sm text-slate-600 md:table-cell lg:text-base">
                        {booking.staff?.name ?? "—"}
                      </TableCell>

                      <TableCell className="hidden md:table-cell">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700">
                          <IndianRupee className="size-3.5" />
                          {Number(booking.servicePrice).toLocaleString("en-IN")}
                        </span>
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={booking.status} />
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-blue-100 hover:text-blue-700"
                                aria-label={`Actions for booking ${booking.id}`}
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <Eye className="mr-2 size-4" />
                              View Details
                            </DropdownMenuItem>

                            {booking.status === "PENDING" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(booking, "CONFIRMED")
                                }
                              >
                                Mark as confirmed
                              </DropdownMenuItem>
                            )}

                            {["PENDING", "CONFIRMED"].includes(booking.status) && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleStatusChange(booking, "COMPLETED")
                                  }
                                >
                                  Mark as completed
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() =>
                                    handleStatusChange(booking, "NO_SHOW")
                                  }
                                >
                                  Mark as no show
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() =>
                                    handleStatusChange(booking, "CANCELLED")
                                  }
                                >
                                  Cancel booking
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row lg:px-6">
                <p className="text-center text-sm text-slate-500 lg:text-base">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, totalBookings)} of {totalBookings}
                </p>

                <Pagination className="mx-0 w-auto">
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((current) => Math.max(1, current - 1));
                        }}
                        aria-disabled={page === 1}
                        className={
                          page === 1
                            ? "pointer-events-none opacity-50"
                            : "hover:bg-blue-50 hover:text-blue-700"
                        }
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                      (pageNumber) => (
                        <PaginationItem key={pageNumber} className="hidden sm:block">
                          <PaginationLink
                            href="#"
                            isActive={pageNumber === page}
                            onClick={(event) => {
                              event.preventDefault();
                              setPage(pageNumber);
                            }}
                            className={
                              pageNumber === page
                                ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 hover:text-white"
                                : "hover:bg-blue-50 hover:text-blue-700"
                            }
                          >
                            {pageNumber}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((current) => Math.min(totalPages, current + 1));
                        }}
                        aria-disabled={page === totalPages}
                        className={
                          page === totalPages
                            ? "pointer-events-none opacity-50"
                            : "hover:bg-blue-50 hover:text-blue-700"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Booking Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 lg:text-2xl">
              Create new booking
            </DialogTitle>

            <DialogDescription className="text-sm text-slate-500 lg:text-base">
              Add customer details and schedule a service appointment.
            </DialogDescription>
          </DialogHeader>

          <BookingForm
            onSuccess={() => setIsCreateOpen(false)}
            onCancel={() => setIsCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Booking Details
            </DialogTitle>

            <DialogDescription className="text-sm text-slate-500">
              Booking #{selectedBooking?.id}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && <BookingDetails booking={selectedBooking} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}