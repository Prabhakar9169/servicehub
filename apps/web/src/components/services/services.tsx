"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Clock3,
  BriefcaseBusiness,
  RefreshCw,
  PackageOpen,
} from "lucide-react";
import { toast } from "sonner";

import {
  useServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
} from "@/features/services/hooks/services.hooks";

import type {
  Service,
  CreateServicePayload,
} from "@/features/services/services.api";

import { ServiceForm } from "@/features/services/components/service-form";
import type { ServiceFormValues } from "@/features/services/schemas/service.schema";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const PAGE_SIZE = 10;

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatDuration(service: Service) {
  if (!service.durationValue || !service.durationUnit) {
    return "Not specified";
  }

  const units: Record<string, string> = {
    MINUTES: "min",
    HOURS: "hr",
    DAYS: "days",
  };

  return `${service.durationValue} ${units[service.durationUnit]}`;
}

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

export default function ServicesPage() {
  const {
    data: services = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useServices();

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | undefined>();

  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(search.toLowerCase()) ||
        (service.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        status === "ALL" ||
        (status === "ACTIVE" && service.isActive) ||
        (status === "INACTIVE" && !service.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [services, search, status]);

  const totalPages = Math.ceil(filteredServices.length / PAGE_SIZE);

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const activeCount = services.filter((service) => service.isActive).length;
  const inactiveCount = services.length - activeCount;

  function openCreateDialog() {
    setSelectedService(undefined);
    setFormOpen(true);
  }

  function openEditDialog(service: Service) {
    setSelectedService(service);
    setFormOpen(true);
  }

  async function handleFormSubmit(values: ServiceFormValues) {
    const payload: CreateServicePayload = {
      name: values.name,
      description: values.description,
      price: values.price,
      durationValue: values.durationValue,
      durationUnit: values.durationUnit,
      isActive: values.isActive,
    };

    try {
      if (selectedService) {
        await updateMutation.mutateAsync({
          id: selectedService.id,
          data: payload,
        });

        toast.success("Service updated successfully");
      } else {
        await createMutation.mutateAsync(payload);

        toast.success("Service created successfully");
      }

      setFormOpen(false);
      setSelectedService(undefined);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Service deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const stats = [
    {
      title: "Total Services",
      value: services.length,
      description: "All listed services",
      icon: BriefcaseBusiness,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Services",
      value: activeCount,
      description: "Currently available",
      dot: "bg-emerald-500",
      iconBg: "bg-emerald-100",
    },
    {
      title: "Inactive Services",
      value: inactiveCount,
      description: "Currently unavailable",
      dot: "bg-slate-400",
      iconBg: "bg-slate-100",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-8 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <BriefcaseBusiness className="size-3.5 sm:size-4" />
            Business Management
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Services
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Manage your business services, pricing and duration.
          </p>
        </div>

        <Button
          className="h-11 w-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 sm:w-auto lg:text-base"
          onClick={openCreateDialog}
        >
          <Plus className="mr-2 size-4" />
          Add Service
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3 lg:gap-6">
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
                  {Icon ? (
                    <Icon className={`size-5 lg:size-6 ${stat.iconColor}`} />
                  ) : (
                    <div className={`size-3 rounded-full ${stat.dot}`} />
                  )}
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

      {/* Services Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between lg:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
              All Services
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {filteredServices.length} services found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-64 lg:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                placeholder="Search services..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                className="h-11 border-slate-200 pl-9 text-sm focus-visible:border-blue-400 focus-visible:ring-blue-200 lg:text-base"
              />
            </div>

            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value as StatusFilter);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="h-11 w-full border-slate-200 text-sm sm:w-44 lg:text-base">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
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
              <RefreshCw className="size-7 text-red-500" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              Unable to load services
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
        ) : paginatedServices.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue-50">
              <PackageOpen className="size-8 text-blue-600" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              {services.length === 0
                ? "No services added yet"
                : "No matching services"}
            </h3>

            <p className="mt-1.5 max-w-sm text-sm text-slate-500 lg:text-base">
              {services.length === 0
                ? "Start by adding your first business service."
                : "Try changing your search or status filter."}
            </p>

            {services.length === 0 && (
              <Button
                className="mt-5 h-11 bg-blue-600 px-5 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                onClick={openCreateDialog}
              >
                <Plus className="mr-2 size-4" />
                Add your first service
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
                      Service
                    </TableHead>
                    <TableHead className="hidden text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell lg:text-sm">
                      Description
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Price
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Duration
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
                  {paginatedServices.map((service) => (
                    <TableRow
                      key={service.id}
                      className="border-slate-100 hover:bg-blue-50/40"
                    >
                      <TableCell className="py-4">
                        <div className="text-sm font-semibold text-slate-900 lg:text-base">
                          {service.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-400 sm:text-sm">
                          ID: #{service.id}
                        </div>
                      </TableCell>

                      <TableCell className="hidden md:table-cell">
                        <p className="max-w-60 truncate text-sm text-slate-500 lg:max-w-72 lg:text-base">
                          {service.description || "—"}
                        </p>
                      </TableCell>

                      <TableCell className="text-sm font-semibold tabular-nums text-slate-900 lg:text-base">
                        {formatPrice(service.price)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2 text-sm text-slate-700 lg:text-base">
                          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-100">
                            <Clock3 className="size-4 text-blue-600" />
                          </span>
                          {formatDuration(service)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            service.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 lg:text-sm"
                              : "border-slate-200 bg-slate-100 text-slate-600 lg:text-sm"
                          }
                        >
                          {service.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-blue-100 hover:text-blue-700"
                                aria-label={`Actions for ${service.name}`}
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => openEditDialog(service)}
                            >
                              <Pencil className="mr-2 size-4" />
                              Edit service
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(service)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Delete service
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
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filteredServices.length)}{" "}
                  of {filteredServices.length}
                </p>

                <Pagination className="mx-0 w-auto">
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage((page) => Math.max(1, page - 1));
                        }}
                        aria-disabled={currentPage === 1}
                        className={
                          currentPage === 1
                            ? "pointer-events-none opacity-50"
                            : "hover:bg-blue-50 hover:text-blue-700"
                        }
                      />
                    </PaginationItem>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <PaginationItem key={page} className="hidden sm:block">
                        <PaginationLink
                          href="#"
                          isActive={page === currentPage}
                          onClick={(event) => {
                            event.preventDefault();
                            setCurrentPage(page);
                          }}
                          className={
                            page === currentPage
                              ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 hover:text-white"
                              : "hover:bg-blue-50 hover:text-blue-700"
                          }
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1),
                          );
                        }}
                        aria-disabled={currentPage === totalPages}
                        className={
                          currentPage === totalPages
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
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) {
            setFormOpen(open);
            if (!open) setSelectedService(undefined);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 lg:text-2xl">
              {selectedService ? "Edit service" : "Add new service"}
            </DialogTitle>

            <DialogDescription className="text-sm text-slate-500 lg:text-base">
              {selectedService
                ? "Update the details of your existing service."
                : "Add a new service to your business catalog."}
            </DialogDescription>
          </DialogHeader>

          <ServiceForm
            key={selectedService?.id ?? "new-service"}
            initialData={selectedService}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setFormOpen(false);
              setSelectedService(undefined);
            }}
            isSubmitting={isSubmitting}
          />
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
              Delete this service?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6 text-slate-500 lg:text-base">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">{deleteTarget?.name}</strong>?
              This action cannot be undone.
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
              {deleteMutation.isPending ? "Deleting..." : "Delete service"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}