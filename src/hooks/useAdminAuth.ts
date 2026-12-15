import { useEffect, useState } from "react";

type AdminUser = { id: string; email: string };

export function useAdminAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/session", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Admin sign-in required");
        const { user } = await response.json() as { user: AdminUser };
        setUser(user);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) window.location.replace("/admin/login");
      });

    return () => controller.abort();
  }, []);

  const signOut = async () => {
    const response = await fetch("/api/admin/session", { method: "DELETE" });
    if (response.ok) window.location.replace("/admin/login");
  };

  return { user, loading, signOut };
}
