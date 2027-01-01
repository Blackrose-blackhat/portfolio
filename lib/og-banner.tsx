import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";

export const bannerSize = { width: 1200, height: 630 };

const read = (...segments: string[]) =>
  fs.readFileSync(path.join(process.cwd(), ...segments));

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

const titleSize = (title: string) => {
  if (title.length <= 32) return 76;
  if (title.length <= 56) return 60;
  return 52;
};

export function renderBanner({
  title,
  description,
  label,
}: {
  title: string;
  description: string;
  label: string;
}) {
  const ink = "#1f1b16";
  const faded = "#4b433a";
  const avatar = `data:image/jpeg;base64,${read("public", "avatar.jpg").toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#f0eae0",
          color: ink,
          fontFamily: "Courier Prime",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "6px 14px",
            fontSize: 24,
            backgroundColor: "#f2cb85",
            letterSpacing: 2,
          }}
        >
          {label}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize(title),
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -2,
            }}
          >
            {truncate(title, 90)}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 30,
              lineHeight: 1.4,
              color: faded,
            }}
          >
            {truncate(description, 150)}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 32,
            borderTop: "2px solid #c9bfae",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatar}
              alt=""
              width={56}
              height={56}
              style={{ borderRadius: 28 }}
            />
            <div style={{ display: "flex", marginLeft: 20, fontSize: 28 }}>
              Mushraf Parwej
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              color: faded,
            }}
          >
            musharraf.codes
          </div>
        </div>
      </div>
    ),
    {
      ...bannerSize,
      fonts: [
        {
          name: "Courier Prime",
          data: read("assets", "fonts", "CourierPrime-Regular.ttf"),
          weight: 400,
          style: "normal",
        },
        {
          name: "Courier Prime",
          data: read("assets", "fonts", "CourierPrime-Bold.ttf"),
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
