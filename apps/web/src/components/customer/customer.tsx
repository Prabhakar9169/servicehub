"use client";

import { useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Phone,
  Mail,
  CalendarDays,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  UsersRound,
  UserRoundCheck,
  UserRoundX,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  useCustomers,
  useDeleteCustomer,
} from "@/features/customers/hooks/customers.hooks";

import { CustomerForm } from "@/features/customers/components/customer-form";
import type { Customer } from "@/features/customers/api/customers.api";

const PAGE_SIZE = 10;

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

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();

  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [detailsCustomer, setDetailsCustomer] = useState<Customer | null>(null);

  const { data, isLoading, isError, error, refetch } = useCustomers({
    search: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const deleteMutation = useDeleteCustomer();

  const customers = data?.data ?? [];
  const meta = data?.meta;

  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 1;

  const bookingsOnPage = useMemo(
    () =>
      customers.reduce(
        (sum, customer) => sum + (customer._count?.bookings ?? 0),
        0,
      ),
    [customers],
  );

  const stats = [
    {
      title: "Total Customers",
      value: total,
      description: "Registered customers",
      icon: UsersRound,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Customers on This Page",
      value: customers.length,
      description: "Current page results",
      icon: UserRoundCheck,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    {
      title: "Bookings on This Page",
      value: bookingsOnPage,
      description: "Customer booking count",
      icon: CalendarDays,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
    },
  ];

  function openCreateDialog() {
    setSelectedCustomer(undefined);
    setFormOpen(true);
  }

  function openEditDialog(customer: Customer) {
    setSelectedCustomer(customer);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Customer deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  function handleFormSuccess() {
    setFormOpen(false);
    setSelectedCustomer(undefined);
  }

  return (
    <div className="w-full min-w-0 space-y-6 pb-8 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <Users className="size-3.5 sm:size-4" />
            Customer Management
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Customers
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Manage your customers and their booking history.
          </p>
        </div>

        <Button
          className="h-11 w-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 sm:w-auto lg:text-base"
          onClick={openCreateDialog}
        >
          <UserPlus className="mr-2 size-4" />
          Add Customer
        </Button>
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

      {/* Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between lg:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
              All Customers
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {total} customers found
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative w-full sm:w-64 lg:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                placeholder="Search name, phone or email..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="h-11 border-slate-200 pl-9 text-sm focus-visible:border-blue-400 focus-visible:ring-blue-200 lg:text-base"
              />
            </div>

            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0 border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              onClick={() => refetch()}
              title="Refresh"
            >
              <RefreshCw className="size-4" />
            </Button>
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
              <UserRoundX className="size-7 text-red-500" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              Unable to load customers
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
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue-50">
              <Users className="size-8 text-blue-600" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              {search ? "No customers found" : "No customers yet"}
            </h3>

            <p className="mt-1.5 max-w-sm text-sm text-slate-500 lg:text-base">
              {search
                ? "Try searching with another name, phone or email."
                : "Add your first customer to start maintaining customer records."}
            </p>

            {!search && (
              <Button
                className="mt-5 h-11 bg-blue-600 px-5 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                onClick={openCreateDialog}
              >
                <UserPlus className="mr-2 size-4" />
                Add your first customer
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

                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Contact
                    </TableHead>

                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Bookings
                    </TableHead>

                    <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell lg:text-sm">
                      Added On
                    </TableHead>

                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {customers.map((customer) => (
                    <TableRow
                      key={customer.id}
                      className="border-slate-100 hover:bg-blue-50/40"
                    >
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <div className="text-sm font-semibold text-slate-900 lg:text-base">
                              {customer.name}
                            </div>
                            <div className="mt-1 text-xs text-slate-400 sm:text-sm">
                              ID: #{customer.id}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-700 lg:text-base">
                            <Phone className="size-3.5 text-slate-400" />
                            {customer.phone}
                          </div>

                          {customer.email && (
                            <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                              <Mail className="size-3.5 text-slate-400" />
                              {customer.email}
                            </div>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="inline-flex items-center gap-2 rounded-lg bg-indigo-100 px-2.5 py-1 text-sm font-medium text-indigo-700">
                          <CalendarDays className="size-4" />
                          {customer._count?.bookings ?? 0}
                          <span className="text-indigo-500">bookings</span>
                        </span>
                      </TableCell>

                      <TableCell className="hidden text-sm text-slate-500 md:table-cell lg:text-base">
                        {new Date(customer.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-blue-100 hover:text-blue-700"
                                aria-label={`Actions for ${customer.name}`}
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => setDetailsCustomer(customer)}
                            >
                              <Eye className="mr-2 size-4" />
                              View Details
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => openEditDialog(customer)}
                            >
                              <Pencil className="mr-2 size-4" />
                              Edit Customer
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(customer)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Delete Customer
                            </DropdownMenuItem>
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
                  {Math.min(page * PAGE_SIZE, total)} of {total}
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
                        <PaginationItem
                          key={pageNumber}
                          className="hidden sm:block"
                        >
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
                          setPage((current) =>
                            Math.min(totalPages, current + 1),
                          );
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

      {/* Add / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 lg:text-2xl">
              {selectedCustomer ? "Edit customer" : "Add new customer"}
            </DialogTitle>

            <DialogDescription className="text-sm text-slate-500 lg:text-base">
              {selectedCustomer
                ? "Update the details of this customer."
                : "Add a new customer to your records."}
            </DialogDescription>
          </DialogHeader>

          <CustomerForm
            key={selectedCustomer?.id ?? "new-customer"}
            customer={selectedCustomer}
            onSuccess={handleFormSuccess}
          />
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog
        open={Boolean(detailsCustomer)}
        onOpenChange={(open) => {
          if (!open) setDetailsCustomer(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Customer Details
            </DialogTitle>
          </DialogHeader>

          {detailsCustomer && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                  {detailsCustomer.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    {detailsCustomer.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    Customer #{detailsCustomer.id}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-3">
                  <Phone className="size-4 text-slate-400" />
                  {detailsCustomer.phone}
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-slate-400" />
                  {detailsCustomer.email || "No email provided"}
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="size-4 text-slate-400" />
                  {detailsCustomer._count?.bookings ?? 0} total bookings
                </div>
              </div>

              {detailsCustomer.notes && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  <p className="mb-1 font-medium text-slate-900">Notes</p>
                  <p className="text-slate-500">{detailsCustomer.notes}</p>
                </div>
              )}

              <p className="text-xs text-slate-400">
                Added on{" "}
                {new Date(detailsCustomer.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!deleteMutation.isPending && !open) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-slate-900">
              Delete this customer?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6 text-slate-500 lg:text-base">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">{deleteTarget?.name}</strong>?
              Customers with booking history cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              {deleteMutation.isPending ? "Deleting..." : "Delete customer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}