"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Award,
  Dumbbell,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/features/auth/types";
import { DEMO_ACCOUNT_LIST, DEMO_ACCOUNTS } from "@/lib/auth/auth-config";
import { getDashboardRouteForRole } from "@/lib/auth/role-routing";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

const ROLE_ICONS: Record<UserRole, typeof User> = {
  USER: User,
  MEMBER: Award,
  TRAINER: Dumbbell,
  ADMIN: ShieldCheck,
};

export function LoginForm() {
  const router = useRouter();
  const { login, register: registerAccount, isLoading } = useAuth();
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = React.useState(false);

  const isDemoModeEnabled =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  const defaultPreset = DEMO_ACCOUNTS.MEMBER;

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: isDemoModeEnabled ? defaultPreset.email : "",
      password: isDemoModeEnabled ? defaultPreset.password : "",
      rememberMe: false,
      role: defaultPreset.role,
    },
  });

  const selectedRole = useWatch({ control, name: "role" });

  const handleRoleSelect = (role: UserRole) => {
    const preset = DEMO_ACCOUNTS[role];
    setValue("role", role, { shouldValidate: true });
    setValue("email", preset.email, { shouldValidate: true });
    setValue("password", preset.password, { shouldValidate: true });
    setAuthError(null);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      if (mode === "signup") {
        if (fullName.trim().length < 2) {
          setAuthError("Please enter your full name (at least 2 characters).");
          return;
        }
        if (values.password.length < 8) {
          setAuthError("Password must be at least 8 characters.");
          return;
        }
        const registered = await registerAccount({
          fullName: fullName.trim(),
          email: values.email,
          password: values.password,
        });
        router.push(getDashboardRouteForRole(registered.role));
        return;
      }

      const authenticated = await login(values);
      router.push(getDashboardRouteForRole(authenticated.role));
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : mode === "signup"
            ? "Unable to create account."
            : "Invalid email or password."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 rounded-md border border-border bg-muted/40 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setAuthError(null);
          }}
          className={cn(
            "rounded py-1.5 transition-colors",
            mode === "signin"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setValue("email", "");
            setValue("password", "");
            setAuthError(null);
          }}
          className={cn(
            "rounded py-1.5 transition-colors",
            mode === "signup"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Create Account
        </button>
      </div>

      {/* Demo Role Selector (Development / Demo Mode only, Sign In only) */}
      {isDemoModeEnabled && mode === "signin" ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">
              Quick Fill (Seeded Dev Accounts)
            </span>
            <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
              Dev Quick-Fill
            </span>
          </div>

        <div
          className="grid grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Select demo role"
        >
          {DEMO_ACCOUNT_LIST.map((preset) => {
            const Icon = ROLE_ICONS[preset.role];
            const isSelected = selectedRole === preset.role;

            return (
              <button
                key={preset.role}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleRoleSelect(preset.role)}
                className={cn(
                  "flex items-start gap-2.5 rounded-md border p-2.5 text-left transition-colors",
                  isSelected
                    ? "border-orange-500 bg-orange-500/10 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    isSelected ? "text-orange-500" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {preset.label}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-muted-foreground">
                    {getDashboardRouteForRole(preset.role)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {DEMO_ACCOUNTS[selectedRole].description} Selecting a role populates
          seeded credentials; authentication is enforced by the Express backend.
        </p>
      </div>
      ) : null}

      {authError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{authError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {mode === "signup" ? (
          <FormField id="signup-name" label="Full Name" required>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="e.g., Nadia Rahman"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </FormField>
        ) : null}

        <FormField
          id="login-email"
          label="Email"
          required
          error={errors.email?.message}
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@ironhouse.example"
            {...register("email")}
          />
        </FormField>

        <FormField
          id="login-password"
          label="Password"
          required
          error={errors.password?.message}
        >
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              className="pr-9"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </FormField>

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-border accent-orange-500"
              {...register("rememberMe")}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => setForgotNotice((prev) => !prev)}
            className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </button>
        </div>

        {forgotNotice ? (
          <p className="rounded-md border border-border bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
            Password reset is disabled in demo mode. Select any role above to
            auto-fill demo credentials.
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-orange-500 font-semibold text-zinc-950 hover:bg-orange-400"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{mode === "signup" ? "Creating account..." : "Signing in..."}</span>
            </>
          ) : (
            <span>{mode === "signup" ? "Create Account" : "Sign in"}</span>
          )}
        </Button>
      </form>
    </div>
  );
}
