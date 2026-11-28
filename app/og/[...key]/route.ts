import sharp from "sharp";
import { storage } from "@/lib/storage";

/** Public photo as a 1200×630 JPEG for link previews (LinkedIn, WhatsApp, Facebook, X). */
export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/").replace(/\.jpg$/, "");
  if (!/^[a-z0-9][a-z0-9/_.-]{0,300}$/i.test(key) || key.includes("..")) return new Response("Not found", { status: 404 });
  const bytes = await (await storage()).get(key, "public").catch(() => null);
  if (!bytes) return new Response("Not found", { status: 404 });
  const jpeg = await sharp(bytes).rotate().resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}
