import Link from "next/link";

export interface Tool {
  name: string;
  icon: React.ReactNode;
  link: string;
}

export default function List({ tools }: { tools: Tool[] }) {
  return (
    <div className="grid grid-cols-4 gap-x-4 gap-y-7 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
      {tools.map((tool) => (
        <Link
          key={tool.name}
          href={tool.link}
          className="
            group flex min-w-0 flex-col items-center
            gap-1.5 rounded-xl
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-ring
          "
        >
          {/* App icon */}
          <div
            className="
              flex aspect-square w-full max-w-[76px]
              items-center justify-center
              overflow-hidden rounded-[22%]
              bg-muted
              text-foreground
              transition-transform duration-150
              group-hover:scale-100
              group-active:scale-90
            "
          >
            <span className="[&>svg]:size-9">
              {tool.icon}
            </span>
          </div>

          {/* App name */}
          <span
            className="
              w-full text-wrap text-center
              text-sm font-medium leading-4
              text-foreground
            "
          >
            {tool.name}
          </span>
        </Link>
      ))}
    </div>
  );
}

