import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey =
  process.env.JWT_SECRET || "rahasia-super-aman-reservasi-kampus-2026";
const key = new TextEncoder().encode(secretKey);

export interface SessionPayload {
  userId: number;
  name: string;
  email: string;
  identityNumber: string;
  role: "ADMIN" | "USER";
}

export async function signToken(payload: SessionPayload) {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(key);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("session_token")?.value ||
    cookieStore.get("token")?.value;

  if (!token) return null;
  return await verifyToken(token);
}