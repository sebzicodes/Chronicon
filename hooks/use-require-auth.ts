"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"

import { useAuth } from "@/hooks/use-auth"
import { needsTwoFactorSetup } from "@/lib/two-factor"

/**
 * Like useAuth, but sends signed-out visitors to /login, and accounts
 * without two-factor authentication to /security/setup (2FA is required;
 * see lib/two-factor.ts). Until they're allowed in, `user` is null and
 * `loading` true, so pages just show their loading state.
 *
 * `allowWithoutTwoFactor`: the few pages that come before 2FA setup in the
 * sign-up flow (/welcome, /security/setup itself).
 */
export function useRequireAuth({
  allowWithoutTwoFactor = false,
}: { allowWithoutTwoFactor?: boolean } = {}) {
  const auth = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const blocked =
    !allowWithoutTwoFactor && !!auth.user && needsTwoFactorSetup(auth.user)

  useEffect(() => {
    if (auth.loading) return
    if (!auth.user) router.replace("/login")
    else if (blocked)
      router.replace(`/security/setup?next=${encodeURIComponent(pathname)}`)
  }, [auth.loading, auth.user, blocked, router, pathname])

  return blocked ? { user: null, loading: true } : auth
}
