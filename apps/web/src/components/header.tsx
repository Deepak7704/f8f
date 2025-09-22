import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

interface HeaderProps {
  className?: string;
}

export default function Header({ className }: HeaderProps = {}) {
  const links = [
    { to: "/", label: "Home" },
    { to: "/workflows", label: "Workflows" },
    { to: "/credentials", label: "Credentials" },
    { to: "/executions", label: "Executions" },
  ] as const;

  return (
    <div className={cn("h-12", className)}>
      <div className="flex flex-row items-center justify-between px-2 py-1">
        <nav className="flex gap-4 text-lg">
          {links.map(({ to, label }) => {
            return (
              <Link key={to} to={to}>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
      <hr />
    </div>
  );
}
