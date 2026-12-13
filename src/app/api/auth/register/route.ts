import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSession, homeForRole } from "@/lib/auth";
import { registerSchema, toFieldErrors } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Periksa kembali data yang diisi.", fields: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const { nama, email, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    // Registrasi publik SELALU warga; peran dari body diabaikan.
    const user = await prisma.user.create({
      data: { nama, email, passwordHash, peran: "warga" },
      select: { id: true, nama: true, peran: true, instansiId: true },
    });
    await createSession({ userId: user.id, nama: user.nama, peran: user.peran, instansiId: user.instansiId });
    return NextResponse.json({ redirectTo: homeForRole(user.peran) }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar.", fields: { email: "Email ini sudah terdaftar. Silakan masuk." } },
        { status: 409 },
      );
    }
    console.error("register gagal", err);
    return NextResponse.json({ error: "Pendaftaran belum berhasil. Coba lagi sebentar." }, { status: 500 });
  }
}
