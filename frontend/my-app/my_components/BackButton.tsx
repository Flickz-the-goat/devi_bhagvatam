"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();

  const url = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    segments.pop();

    return segments.length ? `/${segments.join("/")}` : "/";
  }, [pathname]);

  if (pathname === "/") return null;

  return (
    <Button
      variant="outline"
      className="rounded-full size-12"
      onClick={() => router.push(url)}
    >
      <ChevronLeft className="size-8" />
    </Button>
  );
}
