"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, Bookmark, Flame, Flower2 } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
        mx-3 mt-3 max-w-5xl
        rounded-2xl border border-border/60
        bg-background/85 backdrop-blur-xl
        px-2 py-1 shadow-sm
        sm:mx-2 sm:px-2
        xl:mx-auto
      "
    >
      <div className="flex items-center justify-between gap-2">

        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
        >
          <BookOpen className="size-5 text-primary" />

          <span className="font-serif font-semibold tracking-tight sm:text-xl">
            Puranas
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-1 sm:gap-2">

          <Link
            href="/sadhana"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "min-h-11 gap-2 rounded-xl px-3"
            )}
          >
            <Flame className="size-6 fill-amber-500 stroke-none" />
          </Link>

          {lastRead && (
            <Link
              href={`/pages/${lastRead.pageId}#${lastRead.shlokaId}`}
              aria-label="Continue reading"
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "min-h-11 gap-2 rounded-xl px-3"
              )}
            >
              <Bookmark className="size-4" />

              <span className="hidden sm:inline">
                Continue reading
              </span>
            </Link>
          )}

        </div>
      </div>
    </nav>
  );
}
