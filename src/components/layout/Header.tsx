"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, LogOut, Sparkles } from "lucide-react";
import { signOut } from "@/app/actions/projects";
import { cn } from "@/lib/utils";

interface HeaderProps {
  user?: { email?: string } | null;
}

const navLinks = [
  { href: "/create", label: "Create" },
  { href: "/pricing", label: "Pricing" },
];

export function Header({ user }: HeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border-subtle)] bg-[var(--color-background)]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent)]">
            <Film className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold">
            Spec<span className="gradient-text">Ad</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                pathname === link.href
                  ? "bg-[var(--color-accent-muted)] text-[var(--color-accent)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/create" className="btn-primary hidden items-center gap-2 text-sm sm:flex">
                <Sparkles className="h-4 w-4" />
                New Ad
              </Link>
              <span className="hidden text-sm text-[var(--color-muted)] md:block">
                {user.email}
              </span>
              <button
                onClick={() => signOut()}
                className="btn-secondary flex items-center gap-2 !px-3 !py-2 text-sm"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link href="/?signin=true" className="btn-primary text-sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
