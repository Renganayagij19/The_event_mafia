import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, useRouterState, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { FloatingWhatsApp } from "@/components/ContactButtons";
import { Toaster } from "@/components/ui/sonner";
import { SITE, SITE_URL } from "@/lib/site";
import { supabase } from "@/integrations/supabase/client";
import emblem from "@/assets/the-event-mafia-emblem.png.asset.json";

function NotFoundComponent() {
  return <div className="flex min-h-screen items-center justify-center px-4"><div className="max-w-md text-center"><h1 className="text-7xl text-gold-gradient">404</h1><h2 className="mt-4 text-2xl">Page not found</h2><p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p><Link to="/" className="mt-6 inline-flex min-h-12 items-center rounded-sm bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground">Go home</Link></div></div>;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <div className="flex min-h-screen items-center justify-center px-4"><div className="max-w-md text-center"><h1 className="text-3xl">This page didn't load</h1><p className="mt-2 text-sm text-muted-foreground">Please try again, or call us on {SITE.phoneDisplay}.</p><button onClick={() => { router.invalidate(); reset(); }} className="mt-6 inline-flex min-h-12 items-center rounded-sm bg-gold px-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground">Try again</button></div></div>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { name: "theme-color", content: "#141017" },
      { property: "og:type", content: "website" }, { property: "og:site_name", content: "The Event Mafia" }, { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" }, { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap" },
      { rel: "stylesheet", href: appCss }, { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "LocalBusiness", name: SITE.name, url: SITE_URL,
      description: "Event management company serving Tamil Nadu, Karnataka, Kerala, Andhra Pradesh and Telangana.",
      telephone: SITE.phone, email: SITE.email, logo: `${SITE_URL}${emblem.url}`, sameAs: [SITE.instagram], areaServed: SITE.regions,
    }) }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="en"><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const currentPath = useRouterState({ select: (s) => s.location.pathname });
  const isOwnerArea = currentPath.startsWith("/admin") || currentPath === "/auth";
  const isContact = currentPath === "/contact";
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router]);
  return <QueryClientProvider client={queryClient}>
    <div className="glitter-layer" aria-hidden="true"><span /><span /><span /><span /><span /></div>
    {!isOwnerArea && <SiteHeader />}
    <main><Outlet /></main>
    {!isOwnerArea && <SiteFooter />}
    {!isOwnerArea && !isContact && <FloatingWhatsApp />}
    <Toaster />
  </QueryClientProvider>;
}
