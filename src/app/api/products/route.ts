import { NextResponse } from "next/server";
import { getAllProductsWithVariants } from "@/db/queries";

export async function GET() {
  try {
    const items = await getAllProductsWithVariants();
    return NextResponse.json(items);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
