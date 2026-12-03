import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "zarkhaa_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSigningSecret(): string {
  const secret = process.env.ADMIN_COOKIE_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV !== "production" && process.env.ADMIN_PIN) {
    return crypto
      .createHash("sha256")
      .update(`zarkhaa-dev-${process.env.ADMIN_PIN}`)
      .digest("hex");
  }
  throw new Error(
    "ADMIN_COOKIE_SECRET (min 16 chars) is required in environment variables."
  );
}

export function verifyAdminPin(pinInput: string): boolean {
  const expectedPin = process.env.ADMIN_PIN;
  if (!expectedPin) {
    return false;
  }
  const a = Buffer.from(pinInput.trim(), "utf8");
  const b = Buffer.from(expectedPin.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${exp}.${crypto.randomBytes(12).toString("hex")}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(`${expStr}.${nonce}`)
      .digest("hex");
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
