import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";

const deriveKey = promisify(scrypt);
export const adminCookie = "tinkerfly_admin";
export const adminSessionSeconds = 8 * 60 * 60;

interface AdminRow extends RowDataPacket {
  id: string;
  email: string;
  password_hash: string;
}

export async function hashAdminPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, 32) as Buffer;
  return `scrypt$${salt}$${key.toString("hex")}`;
}

function equal(left: Buffer, right: Buffer) {
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function checkAdminPassword(password: string, stored: string) {
  if (!stored.startsWith("scrypt$")) {
    const encoded = Buffer.from(password).toString("base64");
    return equal(Buffer.from(encoded), Buffer.from(stored));
  }
  const [, salt, hex] = stored.split("$");
  if (!/^[a-f0-9]{32}$/.test(salt ?? "") || !/^[a-f0-9]{64}$/.test(hex ?? "")) return false;
  const key = await deriveKey(password, salt, 32) as Buffer;
  return equal(key, Buffer.from(hex, "hex"));
}

export async function findAdminByEmail(email: string) {
  const [rows] = await getPool().query<AdminRow[]>(
    "SELECT id, email, password_hash FROM admin_users WHERE LOWER(email) = ? LIMIT 1", [email],
  );
  return rows[0];
}

function sessionSecret() {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (process.env.NODE_ENV === "development" && !process.env.DATABASE_URL) {
    return readFileSync(".data/admin-session.key", "utf8").trim();
  }
  throw new Error("Admin sign-in requires ADMIN_SESSION_SECRET (at least 32 characters)");
}

function sign(payload: string, passwordHash: string) {
  return createHmac("sha256", sessionSecret()).update(payload).update("\0").update(passwordHash).digest("base64url");
}

export function createAdminSession(admin: AdminRow) {
  const expiry = Math.floor(Date.now() / 1000) + adminSessionSeconds;
  const payload = `${Buffer.from(admin.id).toString("base64url")}.${expiry}`;
  return `${payload}.${sign(payload, admin.password_hash)}`;
}

export async function getAdminSession(token?: string) {
  if (!token) return null;
  const [id, expiry, signature, extra] = token.split(".");
  if (extra !== undefined || !/^[\w-]{1,256}$/.test(id ?? "") || !/^\d{1,12}$/.test(expiry ?? "") ||
      !/^[\w-]{43}$/.test(signature ?? "") || Number(expiry) <= Date.now() / 1000) return null;

  const [rows] = await getPool().query<AdminRow[]>(
    "SELECT id, email, password_hash FROM admin_users WHERE id = ? LIMIT 1", [Buffer.from(id, "base64url").toString()],
  );
  const admin = rows[0];
  if (!admin || !equal(Buffer.from(signature), Buffer.from(sign(`${id}.${expiry}`, admin.password_hash)))) return null;
  return { id: admin.id, email: admin.email };
}
