import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { sadhana_items } from "./sadhana_items";

export default function SadhanaPage() {
  return (
    <main className="flex min-h-dvh justify-center px-4 pt-16">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-semibold">
          Sadhana
        </h1>

        <div className="space-y-3">
          {sadhana_items.map((id) => (
            <Link
              key={id}
              href={`/sadhana/${id}`}
              className="block"
            >
              <Card className="flex flex-row items-center justify-between rounded-lg px-4 py-4 transition-colors hover:bg-muted">
                <span className="text-sm font-medium capitalize">
                  {id.replaceAll("_", " ")}
                </span>

                <ChevronRight className="size-4 text-muted-foreground" />
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
