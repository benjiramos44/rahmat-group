// Helper URL gambar produk (aman dipakai di Client & Server Component)
export function getGambarUrl(gambarPath) {
  if (!gambarPath) return "/gambar/placeholder.svg";
  if (
    gambarPath.startsWith("http://") ||
    gambarPath.startsWith("https://") ||
    gambarPath.startsWith("/")
  ) {
    return gambarPath;
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return `${supabaseUrl}/storage/v1/object/public/produk/${gambarPath}`;
}

export function isStoragePath(gambarPath) {
  return (
    Boolean(gambarPath) &&
    !gambarPath.startsWith("/") &&
    !gambarPath.startsWith("http://") &&
    !gambarPath.startsWith("https://")
  );
}
