"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getStoredToken } from "@/lib/auth";

export function useAuthGuard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    setReady(true);
  }, [router]);

  return ready;
}

