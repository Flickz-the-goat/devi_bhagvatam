"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import BackButton from "./BackButton";

interface LastReadType {
  pageId: number;
  shlokaId: string | number;
}

export default function Navbar() {
  const [lastRead, setLastRead] = useState<LastReadType | null>(null);

  useEffect(() => {
    const getSaved = () => {
      try {
        const saved = localStorage.getItem("lastRead");
        setLastRead(saved ? JSON.parse(saved) : null);
      } catch {
        setLastRead(null);
      }
    };

    getSaved();
  }, []);

  return (
    <nav
      className="
        sticky top-3 z-50
        min-w-screen
        border-b-2 border-border/50
        bg-background/20
        px-3 py-2
      "
    >
      <div className="flex h-10 items-center justify-between">
      <BackButton />
        <Link
          href="/"
          className="
            flex items-center gap-2
            rounded-full px-3
            transition-opacity hover:opacity-70
          "
        >
          <span className="text-lg font-semibold tracking-tight">
            Ani Tools
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-2">
          {lastRead && (
            <Link
              href={`/pages/${lastRead.pageId}#${lastRead.shlokaId}`}
              aria-label="Continue reading"
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "h-10 gap-2 rounded-full px-4",
                "border border-border/40",
                "transition-all duration-200",
                "hover:bg-accent"
              )}
            >
              <Bookmark className="size-4" />

              <span className="hidden text-sm font-medium sm:inline">
                Continue reading
              </span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

