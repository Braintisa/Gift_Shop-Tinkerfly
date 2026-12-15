import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";

const publicKeys = new Set([
  "whatsapp_number", "phone", "address", "google_maps_link", "footer_tagline",
  "facebook_url", "instagram_url", "tiktok_url", "hero_title", "hero_subtitle",
  "hero_tagline", "hero_image_1", "hero_image_2", "about_title", "about_heading",
  "about_description", "about_image",
]);

interface SettingRow extends RowDataPacket {
  setting_key: string;
  setting_value: string | null;
}

export const getPublicSettings = cache(async () => {
  const pool = getPool();
  const [rows] = await pool.query<SettingRow[]>("SELECT setting_key, setting_value FROM site_settings ORDER BY id DESC")
    .catch(() => pool.query<SettingRow[]>("SELECT setting_key, setting_value FROM site_settings ORDER BY setting_key ASC"));
  const settings: Record<string, string> = {};
  for (const { setting_key, setting_value } of rows) {
    if (publicKeys.has(setting_key) && !(setting_key in settings)) settings[setting_key] = setting_value ?? "";
  }
  return settings;
});
