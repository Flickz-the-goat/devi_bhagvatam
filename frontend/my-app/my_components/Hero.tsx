"use client";
import Link from "next/link";
import { Book, ChevronRight, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";

const tools = [
  {
    name: "sadhana",
    icon: <Flame className="fill-amber-500 stroke-none"/>
  },
  {
    name: "books",
    icon: <Book />
  }
]

export default function Hero() {
return (
   <main className="flex min-h-dvh justify-center px-4 pt-16">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-semibold">
        Ani Tools
        </h1>

        <div className="space-y-3">
          {tools.map((t) => (
            <Link
              key={t.name}
              href={`/${t.name}`}
              className="block"
            >
              <Card className="flex flex-row items-center justify-between rounded-lg px-4 py-4 transition-colors hover:bg-muted">
                <span className="flex gap-2 items-center text-sm font-medium capitalize">
                  {t.icon}
                  {t.name}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </main>
)
}

