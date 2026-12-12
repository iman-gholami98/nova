import { queryOptions } from "@tanstack/react-query";

const DEFAULT_ENDPOINT =
  "https://screenshot-perfect-4g2wd-fvy6c40s.myshopify.com/api/2026-10/graphql.json";
const DEFAULT_TOKEN = "b64e1a082d156eeeca791cccca4e25ee";

const endpoint =
  (import.meta.env["VITE_SHOPIFY_STOREFRONT_ENDPOINT"] as string | undefined) || DEFAULT_ENDPOINT;
const token =
  (import.meta.env["VITE_SHOPIFY_STOREFRONT_TOKEN"] as string | undefined) || DEFAULT_TOKEN;

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
  compareAtPrice: { amount: string } | null;
  selectedOptions: { name: string; value: string }[];
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  description: string;
  vendor: string;
  productType: string;
  tags: string[];
  images: { nodes: { url: string; altText: string | null }[] };
  variants: { nodes: ProductVariant[] };
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    product: {
      title: string;
      handle: string;
      featuredImage: { url: string } | null;
    };
    price: { amount: string; currencyCode: string };
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: { amount: string; currencyCode: string } };
  lines: { nodes: CartLine[] };
}

export async function storefront<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const signal =
    typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(12000)
      : undefined;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    ...(signal ? { signal } : {}),
  });

  if (!response.ok) {
    throw new Error(
      response.status === 402
        ? "Shopify access requires an active subscription."
        : "Shopify is unavailable. Please try again.",
    );
  }

  const json = (await response.json()) as {
    data: T;
    errors?: { message: string }[];
  };
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join(", "));
  }
  return json.data;
}

const PRODUCT_FIELDS = `
  id title handle description vendor productType tags
  images(first: 6) { nodes { url altText } }
  variants(first: 20) {
    nodes {
      id title availableForSale
      price { amount currencyCode }
      compareAtPrice { amount }
      selectedOptions { name value }
    }
  }
`;

export const productsOptions = () =>
  queryOptions({
    queryKey: ["products"],
    queryFn: async () =>
      (
        await storefront<{ products: { nodes: Product[] } }>(
          `{ products(first: 100) { nodes { ${PRODUCT_FIELDS} } } }`,
        )
      ).products.nodes,
    staleTime: 60000,
  });

export const productOptions = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: async () =>
      (
        await storefront<{ product: Product | null }>(
          `query($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
          { handle },
        )
      ).product,
    staleTime: 60000,
  });

export const cartFields = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount currencyCode } }
  lines(first: 100) {
    nodes {
      id quantity
      merchandise {
        ... on ProductVariant {
          id title
          price { amount currencyCode }
          product { title handle featuredImage { url } }
        }
      }
    }
  }
`;

const ALLOWED_CHECKOUT_HOSTS = [".myshopify.com", ".shopify.com"];

export function checkoutUrl(raw: string): string {
  const url = new URL(raw);
  if (url.protocol !== "https:") {
    throw new Error("Invalid checkout URL protocol.");
  }
  const storeHost = new URL(endpoint).hostname;
  const isAllowedHost =
    url.hostname === storeHost ||
    ALLOWED_CHECKOUT_HOSTS.some((suffix) => url.hostname.endsWith(suffix));
  if (!isAllowedHost) {
    throw new Error("Untrusted checkout host.");
  }
  url.searchParams.set("channel", "online_store");
  return url.toString();
}

export function money(amount: string, code: string, english = false): string {
  return new Intl.NumberFormat(english ? "en-US" : "fa-IR", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}
