import { Atom,  Sun, Pen } from "lucide-react";
import List, { Tool } from "@/my_components/List"

const sadhana_items: Tool[]  = [
  { 
    name: "Ganesh Tapasya",
    icon: <Sun /> ,
    link: "/sadhana/ganesh_tapasya"
  },
  {
    name: "Panchabhuta Kriya",
    icon: <Atom />,
    link: "/sadhana/panchabhuta_kriya"
  },
  {
    name: "Tests",
    icon: <Pen />,
    link: "/sadhana/test"
  }
]

export default function SadhanaPage() {
  return (
    <main className="flex min-h-dvh justify-center px-4 pt-16">
      <div className="w-full max-w-sm space-y-6">
        <List tools={sadhana_items}/>
      </div>
    </main>
  );
}
