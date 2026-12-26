import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { brandOrder, palette, type BrandColor } from "@/lib/design/theme";

export const shareImageSize = { width: 1200, height: 630 };
export const shareImageType = "image/jpeg";

const visual = { width: 500, height: 518 };
const fontFolder = join(process.cwd(), "app/fonts/google-sans");

function publicFile(src: string) {
  return join(process.cwd(), "public", src);
}

function dataUrl(type: string, data: Buffer) {
  return `data:${type};base64,${data.toString("base64")}`;
}

// The image renderer cannot read WebP, and full-size photos are slow to embed.
async function photoUrl(src: string) {
  const photo = await sharp(publicFile(src))
    .rotate()
    .resize(visual.width * 2, visual.height * 2, { fit: "cover" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return dataUrl("image/jpeg", photo);
}

async function illustrationUrl(src: string) {
  const { data, info } = await sharp(publicFile(src))
    .resize(visual.width * 2, visual.height * 2, { fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    url: dataUrl("image/png", data),
    width: info.width / 2,
    height: info.height / 2,
  };
}

/** Draws the link preview for one page. Give it a photo, an illustration, or artwork. */
export async function shareImage({
  label,
  title,
  accent,
  details = [],
  tone = "blue",
  photo,
  illustration,
  artwork,
}: {
  label: string;
  title: string;
  accent?: string;
  details?: (string | undefined)[];
  tone?: BrandColor;
  photo?: string;
  illustration?: string;
  artwork?: ReactNode;
}) {
  const [regular, medium, logo, photoSource, drawing] = await Promise.all([
    readFile(join(fontFolder, "GoogleSans-Latin-Regular.ttf")),
    readFile(join(fontFolder, "GoogleSans-Latin-Medium.ttf")),
    readFile(join(process.cwd(), "app/assets/navbarLogo.svg")),
    photo ? photoUrl(photo) : undefined,
    illustration ? illustrationUrl(illustration) : undefined,
  ]);

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          padding: 56,
          background: palette.paper,
          color: palette.ink,
          fontFamily: "Google Sans",
        }}
      >
        <div
          style={{
            width: 540,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 500 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={dataUrl("image/svg+xml", logo)} width={68} height={35} />
            <span style={{ marginLeft: 16 }}>GDGC NITJ</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 24, fontWeight: 500 }}>
              <span
                style={{
                  width: 14,
                  height: 14,
                  marginRight: 14,
                  borderRadius: 7,
                  background: palette[tone],
                }}
              />
              {label}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 18,
                fontSize: title.length > 24 ? 64 : accent ? 74 : 80,
                fontWeight: 500,
                lineHeight: 1.05,
                letterSpacing: "-0.035em",
              }}
            >
              <span>{title}</span>
              {accent && <span style={{ color: "#1967D2" }}>{accent}</span>}
            </div>
            {details.filter(Boolean).map((detail, index) => (
              <div
                key={detail}
                style={{ marginTop: index ? 6 : 24, fontSize: 28, color: "#5F6368" }}
              >
                {detail}
              </div>
            ))}
          </div>
          <div style={{ display: "flex" }}>
            {brandOrder.map((color) => (
              <span
                key={color}
                style={{
                  width: 44,
                  height: 8,
                  marginRight: 8,
                  borderRadius: 4,
                  background: palette[color],
                }}
              />
            ))}
          </div>
        </div>
        <div
          style={{
            ...visual,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {photoSource && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img
              src={photoSource}
              {...visual}
              style={{ borderRadius: 32, border: `3px solid ${palette.ink}` }}
            />
          )}
          {drawing && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img src={drawing.url} width={drawing.width} height={drawing.height} />
          )}
          {artwork}
        </div>
      </div>
    ),
    {
      ...shareImageSize,
      fonts: [
        { name: "Google Sans", data: regular, weight: 400 },
        { name: "Google Sans", data: medium, weight: 500 },
      ],
    },
  );
  // Chat apps skip large previews, and a PNG with a photo can pass 600 KB.
  const jpeg = await sharp(await image.arrayBuffer())
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": shareImageType },
  });
}
