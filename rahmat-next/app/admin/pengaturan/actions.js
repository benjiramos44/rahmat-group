"use server";

import { revalidatePath } from "next/cache";

export async function revalidateSemuaLayout() {
  revalidatePath("/", "layout");
}
