import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Dumbbell } from "lucide-react";
import { siteConfig } from "@/config/site";
import { LoginForm } from "@/features/auth/components/login-form";
import { ROUTES } from "@/lib/constants";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-2">
      {/* Left branding / photography panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white lg:flex">
        <Image
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80"
          alt="Iron House Fitness training floor"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/50"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href={ROUTES.home} className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-500 text-zinc-950">
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-wider uppercase">
              {siteConfig.brandName}
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            Unified Portal Access
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            One platform for prospective members, athletes, coaches, and ops.
          </h1>
          <p className="text-sm leading-relaxed text-zinc-300">
            Sign in to access your role-specific workspace—from tracking
            membership status and check-ins to managing training sessions and
            club finances.
          </p>
        </div>

        <p className="relative z-10 text-xs text-zinc-500">
          {siteConfig.contact.address} · {siteConfig.contact.cityStateZip}
        </p>
      </div>

      {/* Right login form panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href={ROUTES.home}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to {siteConfig.shortName}
            </Link>
            <div className="flex items-center gap-2 lg:hidden">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-orange-500 text-zinc-950">
                <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase">
                {siteConfig.brandName}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Sign in to your portal
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose a demo role below or enter credentials to preview each
              dashboard.
            </p>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
