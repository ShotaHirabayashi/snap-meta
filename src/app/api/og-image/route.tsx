import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const title = searchParams.get("title") || "SnapMeta";
  const subtitle = searchParams.get("subtitle") || "";
  const bgColor = searchParams.get("bgColor") || "#0f172a";
  const textColor = searchParams.get("textColor") || "#ffffff";
  const accentColor = searchParams.get("accentColor") || "#3b82f6";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: bgColor,
          padding: "60px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "6px",
            background: `linear-gradient(90deg, ${accentColor}, #8b5cf6, #ec4899)`,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: "52px",
              fontWeight: "bold",
              color: textColor,
              textAlign: "center",
              lineHeight: 1.3,
              maxWidth: "900px",
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: "28px",
                color: `${textColor}bb`,
                textAlign: "center",
                maxWidth: "700px",
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "30px",
            right: "40px",
            fontSize: "20px",
            color: `${textColor}88`,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          SnapMeta
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
