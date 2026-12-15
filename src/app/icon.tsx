import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default async function Icon() {
  const logo = await readFile(join(process.cwd(), "public", "logo.png"));

  return new ImageResponse(
    <img
      src={`data:image/png;base64,${logo.toString("base64")}`}
      width={size.width}
      height={size.height}
      alt=""
      style={{ borderRadius: "50%" }}
    />,
    size,
  );
}
