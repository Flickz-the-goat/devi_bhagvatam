"use client";
import { Book, Flame} from "lucide-react";
import List, { Tool } from "./List";

const tools: Tool[] = [
  {
    name: "Sadhana",
    icon: <Flame className="fill-amber-500 stroke-amber-500"/>,
    link: "/sadhana"
  },
  {
    icon: <Book className=""/>,
    name: "Books",
    link: "/books"
  }
]

export default function Hero() {
return (
   <main className="flex min-h-dvh justify-center px-4 pt-16">
       <div className="w-full max-w-sm space-y-6">
        <List tools={tools}/>
      </div>
    </main>
)
}

