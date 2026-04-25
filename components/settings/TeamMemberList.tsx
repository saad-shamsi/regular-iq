"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, MoreVertical, Loader2, Users, Building2, RefreshCw } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TeamMember {
  _id: string;
  user: {
    _id: string;
    fullName: string;
    email: string;
  };
  role: 'owner' | 'manager' | 'viewer';
  status: 'pending' | 'invited' | 'active';
  invitedAt: string;
  acceptedAt?: string;
}

const roleColors: Record<string, string> = {
  owner: "bg-brand-50 text-brand-700",
  manager: "bg-purple-50 text-purple-700",
  viewer: "bg-gray-50 text-gray-700",
};

export default function TeamMemberList() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [restaurantName, setRestaurantName] = useState("");
  const [businessLoading, setBusinessLoading] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    role: "manager" as "manager" | "viewer",
  });
  const [isInviting, setIsInviting] = useState(false);
  const [resettingId, setResettingId] = useState<string | null>(null);

  const fetchBusiness = async () => {
    try {
      const res = await fetch("/api/businesses");
      const data = await res.json();
      const business = data.business || data;
      setRestaurantName(business?.name || "Your Restaurant");
    } catch (error) {
      console.error("Failed to fetch business", error);
      setRestaurantName("Your Restaurant");
    } finally {
      setBusinessLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await fetch("/api/team");
      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
      }
    } catch (error) {
      console.error("Failed to fetch team members:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBusiness();
    fetchMembers();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email) {
      toast.error("Please fill in all fields");
      return;
    }
    setIsInviting(true);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success(`Invitation sent to ${formData.email}`);
        setFormData({ fullName: "", email: "", role: "manager" });
        fetchMembers();
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to send invitation");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsInviting(false);
    }
  };

  const handleRevoke = async (memberId: string) => {
    try {
      const res = await fetch(`/api/team/${memberId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Member removed");
        fetchMembers();
      } else {
        toast.error("Failed to remove member");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const handleResetAccess = async (memberId: string, email: string) => {
    setResettingId(memberId);
    try {
      const res = await fetch(`/api/team/${memberId}/reset`, {
        method: "POST",
      });
      if (res.ok) {
        toast.success(`Reset email sent to ${email}`);
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to reset access");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setResettingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Invite form */}
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-brand-600" />
            Invite Team Member
          </h3>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="colleague@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as "manager" | "viewer" })}
                  className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="manager">Manager (can edit)</option>
                  <option value="viewer">Viewer (read‑only)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="restaurant">Restaurant</Label>
                <div className="relative">
                  <Input
                    id="restaurant"
                    value={businessLoading ? "Loading..." : restaurantName}
                    disabled
                    className="bg-gray-50 pr-10"
                  />
                  <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={isInviting}>
                {isInviting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                {isInviting ? "Sending..." : "Invite"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Member List */}
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Team Members ({members.length})</h3>

          {members.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="w-10 h-10 text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-900">No team members yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Invite managers or staff to help manage compliance
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="w-8"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => {
                  const displayName = m.user.fullName;
                  const email = m.user.email;
                  const initials = displayName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <TableRow key={m._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-brand-100 text-brand-700 text-xs font-semibold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{displayName}</p>
                            <p className="text-xs text-gray-400">{email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`${roleColors[m.role]} capitalize text-xs`}>
                          {m.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            m.status === "active" ? "bg-success-50 text-success-700" :
                            m.status === "invited" ? "bg-yellow-50 text-yellow-700" :
                            "bg-gray-50 text-gray-700"
                          }
                        >
                          {m.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(m.invitedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {m.role !== "owner" && (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "sm" }),
                                "h-8 w-8 p-0"
                              )}
                              disabled={resettingId === m._id}
                            >
                              {resettingId === m._id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <MoreVertical className="w-4 h-4" />
                              )}
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleResetAccess(m._id, email)}
                                disabled={resettingId === m._id}
                              >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Reset Access
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-danger-600"
                                onClick={() => handleRevoke(m._id)}
                              >
                                Revoke Access
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}