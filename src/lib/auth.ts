import { createHmac, timingSafeEqual } from "crypto";

export const AUTH_COOKIE_NAME = "app_session";

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function getSessionToken(): string {
  const password = process.env.APP_PASSWORD;
  if (!password) throw new Error("APP_PASSWORD is not set");
  return createHmac("sha256", password).update("media-tracker-session").digest("hex");
}

export function isValidSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    return safeEqual(token, getSessionToken());
  } catch {
    return false;
  }
}

export function isCorrectPassword(candidate: string): boolean {
  const password = process.env.APP_PASSWORD;
  if (!password) return false;
  return safeEqual(candidate, password);
}
