"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, LogOut, User } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROLE_LABELS } from "@/lib/auth/role-routing";
import { ROUTES } from "@/lib/constants";
import type { UserRole } from "@/types/auth";

interface UserDropdownProps {
  role: UserRole;
  profileHref: string;
}

export function UserDropdown({ role, profileHref }: UserDropdownProps) {
  const router = useRouter();
  const { getEffectiveUserForRole, logout } = useAuth();
  const activeUser = getEffectiveUserForRole(role);

  const handleLogout = async () => {
    await logout();
    router.push(ROUTES.home);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-md p-1 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Open user menu"
        >
          <Avatar
            initials={activeUser.initials}
            className="h-7 w-7 text-[11px]"
          />
          <div className="hidden min-w-0 flex-col sm:flex">
            <span className="truncate text-xs font-medium leading-tight text-foreground">
              {activeUser.name}
            </span>
            <span className="truncate text-[11px] leading-tight text-muted-foreground">
              {activeUser.title}
            </span>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-medium text-foreground">
                {activeUser.name}
              </p>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase">
                {ROLE_LABELS[role]}
              </span>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">
              {activeUser.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={profileHref}>
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Profile Settings</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.login}>
              <ArrowLeftRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Switch Demo Role</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout to Website</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
