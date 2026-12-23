
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
  BriefcaseBusiness,
  RefreshCw,
  UserRound,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  PackageOpen,
  Power,
} from "lucide-react";
import { toast } from "sonner";

import {
  useStaff,
  useUpdateStaffStatus,
  useDeleteStaff,
} from "@/features/staff/hooks/staff.hooks";

import type { Staff } from "@/features/staff/api/staff.api";
import { StaffForm } from "@/features/staff/components/staff-form";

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

export default function StaffPage() {
  const {
    data: staffResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useStaff({ page: 1, limit: 1000 });

  const staff = staffResponse?.data ?? [];

  const updateStatusMutation = useUpdateStaffStatus();
  const deleteMutation = useDeleteStaff();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Staff | null>(null);

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(searchValue) ||
        (member.email ?? "").toLowerCase().includes(searchValue) ||
        (member.phone ?? "").toLowerCase().includes(searchValue) ||
        (member.profession?.name ?? "").toLowerCase().includes(searchValue);

      const matchesStatus =
        status === "ALL" ||
        (status === "ACTIVE" && member.isActive) ||
        (status === "INACTIVE" && !member.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, status]);

  const totalPages = Math.ceil(filteredStaff.length / PAGE_SIZE);

  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const activeCount = staff.filter((member) => member.isActive).length;
  const inactiveCount = staff.length - activeCount;

  const totalAssignedServices = staff.reduce(
    (total, member) => total + member.staffServices.length,
    0,
  );

  function openCreateDialog() {
    setSelectedStaff(null);
    setFormOpen(true);
  }

  function openEditDialog(member: Staff) {
    setSelectedStaff(member);
    setFormOpen(true);
  }

  function handleFormSuccess() {
    setFormOpen(false);
    setSelectedStaff(null);
  }

  async function handleStatusChange(member: Staff) {
    try {
      await updateStatusMutation.mutateAsync({
        id: member.id,
        isActive: !member.isActive,
      });

      toast.success(
        member.isActive
          ? "Staff deactivated successfully"
          : "Staff activated successfully",
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);

      toast.success("Staff deactivated successfully");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const isSubmitting = updateStatusMutation.isPending;

  const stats = [
    {
      title: "Total Staff",
      value: staff.length,
      description: "All registered staff",
      icon: Users,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Staff",
      value: activeCount,
      description: "Currently available",
      icon: CheckCircle2,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    {
      title: "Inactive Staff",
      value: inactiveCount,
      description: "Currently unavailable",
      icon: XCircle,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-500",
    },
    {
      title: "Service Assignments",
      value: totalAssignedServices,
      description: "Total staff-service mappings",
      icon: BriefcaseBusiness,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-8 lg:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm sm:text-sm">
            <Users className="size-3.5 sm:size-4" />
            Business Management
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Staff
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 lg:text-base">
            Manage your team members, professions and assigned services.
          </p>
        </div>

        <Button
          className="h-11 w-full bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 sm:w-auto lg:text-base"
          onClick={openCreateDialog}
        >
          <Plus className="mr-2 size-4" />
          Add Staff
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-6">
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
                  <Icon
                    className={`size-5 lg:size-6 ${stat.iconColor}`}
                  />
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

      {/* Staff Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between lg:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 lg:text-lg">
              All Staff Members
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {filteredStaff.length} staff members found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-64 lg:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                placeholder="Search staff..."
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
              <Skeleton
                key={index}
                className="h-16 w-full bg-slate-100"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50">
              <RefreshCw className="size-7 text-red-500" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              Unable to load staff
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
        ) : paginatedStaff.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-blue-50">
              <PackageOpen className="size-8 text-blue-600" />
            </div>

            <h3 className="text-base font-semibold text-slate-900 lg:text-lg">
              {staff.length === 0
                ? "No staff added yet"
                : "No matching staff members"}
            </h3>

            <p className="mt-1.5 max-w-sm text-sm text-slate-500 lg:text-base">
              {staff.length === 0
                ? "Start by adding your first team member."
                : "Try changing your search or status filter."}
            </p>

            {staff.length === 0 && (
              <Button
                className="mt-5 h-11 bg-blue-600 px-5 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                onClick={openCreateDialog}
              >
                <Plus className="mr-2 size-4" />
                Add your first staff member
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-slate-50">
                    <TableHead className="min-w-56 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Staff Member
                    </TableHead>

                    <TableHead className="min-w-36 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:text-sm">
                      Profession
                    </TableHead>

                    <TableHead className="hidden min-w-48 text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell lg:text-sm">
                      Assigned Services
                    </TableHead>

                    <TableHead className="hidden min-w-48 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:table-cell lg:text-sm">
                      Contact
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
                  {paginatedStaff.map((member) => (
                    <TableRow
                      key={member.id}
                      className="border-slate-100 hover:bg-blue-50/40"
                    >
                      {/* Staff */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                            {member.name
                              .split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 lg:text-base">
                              {member.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                              ID: #{member.id}
                            </p>

                            <div className="mt-1 flex flex-col gap-1 lg:hidden">
                              {member.phone && (
                                <span className="flex items-center gap-1 text-xs text-slate-500">
                                  <Phone className="size-3" />
                                  {member.phone}
                                </span>
                              )}
                              {member.email && (
                                <span className="max-w-44 truncate text-xs text-slate-500">
                                  {member.email}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Profession */}
                      <TableCell>
                        {member.profession ? (
                          <Badge
                            variant="outline"
                            className="border-blue-200 bg-blue-50 text-blue-700"
                          >
                            {member.profession.name}
                          </Badge>
                        ) : (
                          <span className="text-sm text-slate-400">
                            Not assigned
                          </span>
                        )}
                      </TableCell>

                      {/* Services */}
                      <TableCell className="hidden md:table-cell">
                        <div className="flex max-w-64 flex-wrap gap-1.5">
                          {member.staffServices.length > 0 ? (
                            <>
                              {member.staffServices
                                .slice(0, 2)
                                .map((item) => (
                                  <Badge
                                    key={item.serviceId}
                                    variant="outline"
                                    className="border-slate-200 bg-slate-50 text-slate-700"
                                  >
                                    {item.service.name}
                                  </Badge>
                                ))}

                              {member.staffServices.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className="border-blue-200 bg-blue-50 text-blue-700"
                                >
                                  +{member.staffServices.length - 2}
                                </Badge>
                              )}
                            </>
                          ) : (
                            <span className="text-sm text-slate-400">
                              No services
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Contact */}
                      <TableCell className="hidden lg:table-cell">
                        <div className="space-y-1.5">
                          {member.email && (
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Mail className="size-3.5 shrink-0 text-slate-400" />
                              <span className="max-w-44 truncate">
                                {member.email}
                              </span>
                            </div>
                          )}

                          {member.phone && (
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Phone className="size-3.5 shrink-0 text-slate-400" />
                              {member.phone}
                            </div>
                          )}

                          {!member.email && !member.phone && (
                            <span className="text-sm text-slate-400">
                              No contact details
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            member.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 lg:text-sm"
                              : "border-slate-200 bg-slate-100 text-slate-600 lg:text-sm"
                          }
                        >
                          {member.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-blue-100 hover:text-blue-700"
                                aria-label={`Actions for ${member.name}`}
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => openEditDialog(member)}
                            >
                              <Pencil className="mr-2 size-4" />
                              Edit staff
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              disabled={isSubmitting}
                              onClick={() => handleStatusChange(member)}
                            >
                              <Power className="mr-2 size-4" />
                              {member.isActive
                                ? "Deactivate staff"
                                : "Activate staff"}
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(member)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Deactivate staff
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
                  {Math.min(
                    currentPage * PAGE_SIZE,
                    filteredStaff.length,
                  )}{" "}
                  of {filteredStaff.length}
                </p>

                <Pagination className="mx-0 w-auto">
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          setCurrentPage((page) =>
                            Math.max(1, page - 1),
                          );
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
                      <PaginationItem
                        key={page}
                        className="hidden sm:block"
                      >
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
          if (!open) {
            setFormOpen(false);
            setSelectedStaff(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 lg:text-2xl">
              {selectedStaff ? "Edit staff member" : "Add new staff"}
            </DialogTitle>

            <DialogDescription className="text-sm text-slate-500 lg:text-base">
              {selectedStaff
                ? "Update staff details, profession and assigned services."
                : "Add a new team member and assign their profession and services."}
            </DialogDescription>
          </DialogHeader>

          <StaffForm
            key={selectedStaff?.id ?? "new-staff"}
            staff={selectedStaff}
            onSuccess={handleFormSuccess}
          />
        </DialogContent>
      </Dialog>

      {/* Deactivate Confirmation */}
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
              Deactivate this staff member?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6 text-slate-500 lg:text-base">
              Are you sure you want to deactivate{" "}
              <strong className="text-slate-900">
                {deleteTarget?.name}
              </strong>
              ? Their existing records will be retained, but they will no
              longer be available for new bookings.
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
              {deleteMutation.isPending
                ? "Deactivating..."
                : "Deactivate staff"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
