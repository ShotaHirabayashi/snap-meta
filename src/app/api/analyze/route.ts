import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

type Issue = {
  type: "error" | "warning" | "info";
  message: string;
};

type Suggestion = {
  field: string;
  message: string;
};

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 });
    }

    const response = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; SnapMeta/1.0; +https://snapmeta.dev)",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL: ${response.status}` },
        { status: 422 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const metaTags = {
      title: $("title").text() || "",
      description:
        $('meta[name="description"]').attr("content") || "",
      ogTitle:
        $('meta[property="og:title"]').attr("content") || "",
      ogDescription:
        $('meta[property="og:description"]').attr("content") || "",
      ogImage:
        $('meta[property="og:image"]').attr("content") || "",
      ogUrl:
        $('meta[property="og:url"]').attr("content") || "",
      ogType:
        $('meta[property="og:type"]').attr("content") || "",
      ogSiteName:
        $('meta[property="og:site_name"]').attr("content") || "",
      twitterCard:
        $('meta[name="twitter:card"]').attr("content") || "",
      twitterTitle:
        $('meta[name="twitter:title"]').attr("content") || "",
      twitterDescription:
        $('meta[name="twitter:description"]').attr("content") || "",
      twitterImage:
        $('meta[name="twitter:image"]').attr("content") || "",
      twitterSite:
        $('meta[name="twitter:site"]').attr("content") || "",
    };

    const issues: Issue[] = [];
    const suggestions: Suggestion[] = [];

    if (!metaTags.title) {
      issues.push({ type: "error", message: "titleタグが見つかりません" });
    } else if (metaTags.title.length > 60) {
      issues.push({
        type: "warning",
        message: `titleが長すぎます（${metaTags.title.length}文字）。60文字以内を推奨`,
      });
    }

    if (!metaTags.description) {
      issues.push({
        type: "warning",
        message: "meta descriptionが設定されていません",
      });
    } else if (metaTags.description.length > 160) {
      issues.push({
        type: "warning",
        message: `descriptionが長すぎます（${metaTags.description.length}文字）。160文字以内を推奨`,
      });
    }

    if (!metaTags.ogTitle) {
      issues.push({ type: "warning", message: "og:titleが設定されていません" });
      suggestions.push({
        field: "ogTitle",
        message: "og:titleを設定するとSNSシェア時の表示が改善されます",
      });
    }

    if (!metaTags.ogDescription) {
      issues.push({
        type: "warning",
        message: "og:descriptionが設定されていません",
      });
    }

    if (!metaTags.ogImage) {
      issues.push({
        type: "error",
        message: "og:imageが設定されていません。SNSシェア時に画像が表示されません",
      });
      suggestions.push({
        field: "ogImage",
        message:
          "1200x630pxのOGP画像を設定することを推奨します",
      });
    }

    if (!metaTags.twitterCard) {
      issues.push({
        type: "warning",
        message: "twitter:cardが設定されていません",
      });
      suggestions.push({
        field: "twitterCard",
        message:
          "twitter:cardを'summary_large_image'に設定すると、Twitterでの表示が大きくなります",
      });
    }

    if (!metaTags.ogUrl) {
      suggestions.push({
        field: "ogUrl",
        message: "og:urlを設定するとカノニカルURLが明確になります",
      });
    }

    if (!metaTags.ogType) {
      suggestions.push({
        field: "ogType",
        message: "og:typeを設定してください（例: website, article）",
      });
    }

    return NextResponse.json({ metaTags, issues, suggestions });
  } catch {
    return NextResponse.json(
      { error: "URL解析中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
