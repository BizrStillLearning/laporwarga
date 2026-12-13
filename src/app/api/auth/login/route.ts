import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, homeForRole } from "@/lib/auth";
import { LOGIN_LIMIT, clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation/auth";

// Hash dummy agar waktu respons sama saat email tidak terdaftar (cegah enumerasi akun).
const DUMMY_HASH = bcrypt.hashSync("laporwarga-dummy-password", 12);

export async function POST(request: Request) {
  const limit = rateLimit(`login:${clientIp(request.headers)}`, LOGIN_LIMIT.limit, LOGIN_LIMIT.windowMs);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${limit.retryAfterSeconds} detik.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, nama: true, peran: true, instansiId: true, passwordHash: true },
  });
  const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
  }

  await createSession({ userId: user.id, nama: user.nama, peran: user.peran, instansiId: user.instansiId });
  return NextResponse.json({ redirectTo: homeForRole(user.peran) });
}
