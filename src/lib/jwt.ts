import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "holdcard_session";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

export async function signSession(userId: string, adminAccess: boolean) {
  const key = secretKey();
  if (!key) {
    throw new Error("AUTH_SECRET is missing. Add a long random value to .env.");
  }
  return new SignJWT({ adminAccess })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySessionToken(token: string) {
  const key = secretKey();
  if (!key) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    if (!payload.sub) return null;
    return { userId: payload.sub, adminAccess: payload.adminAccess === true };
  } catch {
    return null;
  }
}
