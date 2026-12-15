import mysql from "mysql2/promise";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { SQLInputValue } from "node:sqlite";

const localDatabase = resolve(".data/tinkerfly.sqlite");
type QueryPool = Pick<mysql.Pool, "query">;
let pool: QueryPool | null = null;

function openLocalDatabase(): QueryPool {
  const sqlite = process.getBuiltinModule?.("node:sqlite") as typeof import("node:sqlite") | undefined;
  if (!sqlite) throw new Error("Local database mode requires Node.js 24");
  const db = new sqlite.DatabaseSync(localDatabase);
  db.exec("PRAGMA busy_timeout = 5000");

  const query = async (source: string, params: unknown[] = []) => {
    let sql = source.replace(
      /ON DUPLICATE KEY UPDATE password_hash = VALUES\(password_hash\)/i,
      "ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash",
    );
    if (/\bVALUES\s+\?\s*$/i.test(sql)) {
      const rows = params[0];
      if (!Array.isArray(rows) || !rows.length || !Array.isArray(rows[0]) || !rows[0].length) {
        throw new Error("Invalid bulk insert");
      }
      const width = rows[0].length;
      if (!rows.every((row) => Array.isArray(row) && row.length === width)) throw new Error("Invalid bulk insert");
      const placeholders = `(${Array(width).fill("?").join(", ")})`;
      sql = sql.replace(/\?\s*$/, rows.map(() => placeholders).join(", "));
      params = rows.flat();
    }
    const values = params.map((value) => typeof value === "boolean" ? Number(value) : value) as SQLInputValue[];
    try {
      const statement = db.prepare(sql);
      if (/^\s*SELECT\b/i.test(sql)) return [statement.all(...values), []];
      const result = statement.run(...values);
      return [{ affectedRows: Number(result.changes), insertId: Number(result.lastInsertRowid) }, []];
    } catch (error) {
      if (error instanceof Error && /UNIQUE constraint failed/.test(error.message)) {
        throw Object.assign(error, { code: "ER_DUP_ENTRY" });
      }
      throw error;
    }
  };

  // The existing routes expect mysql2's [result, fields] response shape.
  return { query: query as QueryPool["query"] };
}

export function getPool() {
  if (pool) return pool;
  if (process.env.DATABASE_URL) return (pool = mysql.createPool(process.env.DATABASE_URL));
  if (process.env.NODE_ENV === "development" && existsSync(localDatabase)) return (pool = openLocalDatabase());
  throw new Error("Configure DATABASE_URL or import the local development database");
}
