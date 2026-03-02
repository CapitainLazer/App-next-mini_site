const BASE_URL = "https://dummyjson.com";

type FetchOptions = RequestInit & { cache?: RequestCache };

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface Category {
  slug: string;
  name: string;
}

async function fetchJson<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`DummyJSON error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

type CategoryItem = string | { slug?: string; name?: string };

const formatCategoryName = (value: string) =>
  value
    .split("-")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");

export async function getCategories(): Promise<Category[]> {
  const data = await fetchJson<CategoryItem[]>("/products/categories");

  return data
    .map((item) => {
      if (typeof item === "string") {
        return { slug: item, name: formatCategoryName(item) };
      }

      const slug = item.slug ?? item.name ?? "";
      const name = item.name ?? (slug ? formatCategoryName(slug) : "");
      return { slug, name };
    })
    .filter((item) => item.slug.length > 0 && item.name.length > 0);
}

export async function getProducts(limit = 999): Promise<ProductsResponse> {
  return fetchJson<ProductsResponse>(`/products?limit=${limit}`);
}

export async function searchProducts(query: string): Promise<ProductsResponse> {
  return fetchJson<ProductsResponse>(`/products/search?q=${encodeURIComponent(query)}`);
}

export async function getProductsByCategory(slug: string): Promise<ProductsResponse> {
  return fetchJson<ProductsResponse>(`/products/category/${encodeURIComponent(slug)}`);
}

export async function getProductById(id: string): Promise<Product> {
  return fetchJson<Product>(`/products/${encodeURIComponent(id)}`);
}
