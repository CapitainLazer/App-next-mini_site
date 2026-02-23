import { NextResponse } from "next/server";
import { searchProducts } from "../../lib/dummyjson";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (!q) {
    return NextResponse.json({ products: [] });
  }

  try {
    const data = await searchProducts(q);
    return NextResponse.json({ products: data.products });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur" },
      { status: 500 }
    );
  }
}
