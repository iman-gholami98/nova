import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { useShop } from "../stores/shop";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  const en = useShop((s) => s.english);
  return (
    <div
      dir={en ? "ltr" : "rtl"}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {en ? "Page not found" : "صفحه پیدا نشد"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {en
            ? "The page you're looking for doesn't exist or has been moved."
            : "صفحه‌ای که به دنبال آن هستید وجود ندارد یا جابه‌جا شده است."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="primary-button">
            {en ? "Go home" : "بازگشت به خانه"}
          </Link>
          <Link to="/shop" className="text-link">
            {en ? "Browse shop" : "مشاهده فروشگاه"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const en = useShop((s) => s.english);

  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div
      dir={en ? "ltr" : "rtl"}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {en ? "This page didn't load" : "بارگذاری این صفحه ممکن نشد"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {en
            ? "Something went wrong on our end. You can try refreshing or head back home."
            : "خطایی رخ داده است. می‌توانید دوباره تلاش کنید یا به صفحه اصلی برگردید."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="primary-button"
          >
            {en ? "Try again" : "تلاش مجدد"}
          </button>
          <Link to="/" className="text-link">
            {en ? "Go home" : "بازگشت به خانه"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NOVABEEN | نوابین" },
      {
        name: "description",
        content: "Professional surveillance and networking equipment",
      },
      { name: "author", content: "NOVABEEN" },
      { property: "og:title", content: "NOVABEEN | نوابین" },
      {
        property: "og:description",
        content: "Professional surveillance and networking equipment",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const en = useShop((s) => s.english);

  useEffect(() => {
    void Promise.resolve(useShop.persist.rehydrate()).then(() => useShop.getState().syncCart());
    const sync = () => {
      if (document.visibilityState === "visible") {
        void useShop.getState().syncCart();
      }
    };
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster position={en ? "bottom-right" : "bottom-left"} dir={en ? "ltr" : "rtl"} richColors />
    </QueryClientProvider>
  );
}
