"use client";

import { useEffect, useState } from "react";

export function useRole() {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setRole(data.user?.role || null))
      .finally(() => setLoading(false));
  }, []);

  const isOwner = role === "owner";
  const isManager = role === "manager";
  const isViewer = role === "viewer";
  const canEdit = role === "owner" || role === "manager";

  return { role, loading, isOwner, isManager, isViewer, canEdit };
}