"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

import Footer from "./footer"
import Navigation from "./navigation"

const APP_ONLY_ROUTES = ["/dashboard", "/login", "/admin"]

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAppOnlyRoute = APP_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )

  if (isAppOnlyRoute) return <>{children}</>

  return (
    <>
      <Navigation />
      <main className="pt-20">{children}</main>
      <Footer />
    </>
  )
}
