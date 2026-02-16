"use client";
import { useState, useEffect } from "react";
import { getUsers, updateUserRole, deleteUser } from "@/actions/admin";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Shield, ShieldOff, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { toast } from "sonner";

import { Prisma } from "@/lib/generated/prisma/client";

type UserWithRoles = Prisma.UserGetPayload<{
  include: {
    userRoles: {
      include: { role: true };
    };
    _count: {
      select: {
        createdProjects: true;
        assignedTasks: true;
      };
    };
  };
}>;

export default function AdminPage() {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function loadUsers(p = 1) {
    setLoading(true);
    const data = await getUsers(p);
    if (data) {
      setUsers(data.users);
      setTotalPages(data.totalPages);
      setPage(data.currentPage);
    } else {
      setUsers([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleRoleChange(userId: string, isCurrentlyAdmin: boolean) {
    const action = isCurrentlyAdmin ? "demote" : "promote";
    const result = await updateUserRole(userId, action);
    if (result.success) {
      loadUsers();
    } else {
      alert(result.error);
    }
  }

  async function handleDelete(userId: string) {
    if (!confirm("Are you sure? This will delete all user data.")) return;
    const result = await deleteUser(userId);
    if (result.success) {
      loadUsers();
    } else {
      alert(result.error);
    }
  }

  if (loading) return <div className="p-8">Loading users...</div>;
  if (!users) return <div className="p-8">Unauthorized</div>;

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admin Panel</h1>
        <Badge variant="outline">{users.length} Users</Badge>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Projects</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const isAdmin = user.userRoles.some(
                (r) => r.role.name === "ADMIN",
              );
              return (
                <TableRow key={user.id}>
                  <TableCell className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {isAdmin ? (
                      <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">
                        Admin
                      </Badge>
                    ) : (
                      <Badge variant="secondary">User</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {user._count.createdProjects} Projects
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(user.createdAt), "PP")}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRoleChange(user.id, isAdmin)}
                      title={isAdmin ? "Demote to User" : "Promote to Admin"}
                    >
                      {isAdmin ? (
                        <ShieldOff className="h-4 w-4 text-orange-500" />
                      ) : (
                        <Shield className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(user.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) loadUsers(page - 1);
                }}
                aria-disabled={page <= 1}
                className={
                  page <= 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
            {Array.from({ length: totalPages }).map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href="#"
                  isActive={page === i + 1}
                  onClick={(e) => {
                    e.preventDefault();
                    loadUsers(i + 1);
                  }}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < totalPages) loadUsers(page + 1);
                }}
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
