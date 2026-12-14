import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { MEDIA_BUCKET, getSupabaseAdmin } from "./supabase";
import { FOTO_MIME, MAX_FOTO_BYTES } from "./validation/laporan";

export class ImageValidationError extends Error {}

const FORMAT_DIIZINKAN = new Set(["jpeg", "png", "webp"]);

/** Validasi MIME + ukuran + isi file. Lempar ImageValidationError bila tidak lolos. */
export async function validateImage(file: File): Promise<Buffer> {
  if (!(FOTO_MIME as readonly string[]).includes(file.type)) {
    throw new ImageValidationError(`"${file.name}" bukan JPG, PNG, atau WebP.`);
  }
  if (file.size === 0 || file.size > MAX_FOTO_BYTES) {
    throw new ImageValidationError(`"${file.name}" melebihi batas 5 MB.`);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  // MIME dari klien bisa dipalsukan: cek format asli dari isi file.
  const meta = await sharp(buffer).metadata().catch(() => null);
  if (!meta?.format || !FORMAT_DIIZINKAN.has(meta.format)) {
    throw new ImageValidationError(`"${file.name}" bukan gambar yang valid.`);
  }
  return buffer;
}

/** Re-encode ke WebP maks 1600px. Re-encode sharp membuang seluruh metadata EXIF/GPS. */
export function toSafeWebp(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .rotate() // terapkan orientasi EXIF sebelum metadata dibuang
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export type UploadedImage = { path: string; url: string };

/** Validasi semua file dulu, baru proses + unggah. Bila satu gagal, yang sudah terunggah dihapus. */
export async function processAndUploadImages(files: File[], folder: string): Promise<UploadedImage[]> {
  const buffers = await Promise.all(files.map(validateImage));
  const storage = getSupabaseAdmin().storage.from(MEDIA_BUCKET);
  const uploaded: UploadedImage[] = [];
  try {
    for (const buffer of buffers) {
      const path = `${folder}/${randomUUID()}.webp`;
      const { error } = await storage.upload(path, await toSafeWebp(buffer), {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) throw new Error(`Upload Storage gagal: ${error.message}`);
      uploaded.push({ path, url: storage.getPublicUrl(path).data.publicUrl });
    }
    return uploaded;
  } catch (err) {
    await deleteUploadedImages(uploaded);
    throw err;
  }
}

export async function deleteUploadedImages(images: UploadedImage[]): Promise<void> {
  if (images.length === 0) return;
  const { error } = await getSupabaseAdmin()
    .storage.from(MEDIA_BUCKET)
    .remove(images.map((i) => i.path));
  if (error) console.error("Gagal menghapus file Storage yatim", error.message);
}
