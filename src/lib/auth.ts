import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Peran } from "@prisma/client";

export const SESSION_COOKIE = "lw_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export type Session = {
  userId: number;
  nama: string;
  peran: Peran;
  instansiId: number | null;
};

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET wajib diisi minimal 32 karakter.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(session: Session): Promise<void> {
  const token = await new SignJWT({
    nama: session.nama,
    peran: session.peran,
    instansiId: session.instansiId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(session.userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecret());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

const PERAN_VALID: readonly Peran[] = ["warga", "petugas", "admin"];

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    const peran = payload.peran as Peran;
    if (!Number.isInteger(userId) || !PERAN_VALID.includes(peran)) return null;
    return {
      userId,
      nama: String(payload.nama ?? ""),
      peran,
      instansiId: typeof payload.instansiId === "number" ? payload.instansiId : null,
    };
  } catch {
    return null; // token kedaluwarsa, rusak, atau dipalsukan
  }
}

/**
 * Untuk Server Component / halaman: tamu diarahkan ke /masuk,
 * peran yang tidak sesuai diarahkan ke /akses-ditolak.
 */
export async function requireRole(...roles: Peran[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/masuk");
  if (roles.length > 0 && !roles.includes(session.peran)) redirect("/akses-ditolak");
  // Petugas tanpa instansi tidak boleh mengakses apa pun yang berbasis instansi.
  if (session.peran === "petugas" && session.instansiId === null) redirect("/akses-ditolak");
  return session;
}

/**
 * Untuk Route Handler: kembalikan `{ session }` atau `{ response }` JSON 401/403 (tanpa redirect).
 * Pakai: `const auth = await requireApiRole("warga"); if ("response" in auth) return auth.response;`
 */
export async function requireApiRole(
  ...roles: Peran[]
): Promise<{ session: Session } | { response: Response }> {
  const session = await getSession();
  if (!session) {
    return { response: Response.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 }) };
  }
  const instansiHilang = session.peran === "petugas" && session.instansiId === null;
  if ((roles.length > 0 && !roles.includes(session.peran)) || instansiHilang) {
    return { response: Response.json({ error: "Akun ini tidak memiliki akses." }, { status: 403 }) };
  }
  return { session };
}

/** Halaman beranda per peran setelah login. */
export function homeForRole(peran: Peran): string {
  if (peran === "admin") return "/admin/antrean";
  if (peran === "petugas") return "/petugas/tugas";
  return "/laporan-saya";
}
