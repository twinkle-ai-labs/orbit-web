import fs from "node:fs";
import path from "node:path";

/**
 * 나눔 카드(OG 1200×630)의 한 가족 — Satori 가 그리는 노드 나무를 만든다.
 *
 * 정본은 여기 하나다(`web/orbit`). 그림 파일은 **부르는 사이트의** `public/` 에서 읽는다(`ogAsset`) —
 * 모든 장의 `/brand/og-diamond.png` 와, 부르는 쪽이 `icons` 로 넘긴 앱 아이콘의 주소.
 * ↩ 2026-12-03 까지 다섯 사이트가 `src/lib/og-artwork.ts` 를 옮겨 적었고, 홈만 11-25 판
 * (환율 계산기 그림 · 배지 «Twinkle × AI»)이었다.
 */
type Style = Record<string, string | number>;
type Node = { type: string; key: null; props: Record<string, unknown> };
type Child = Node | string | null;
const el = (type: string, props: Record<string, unknown>, ...children: Child[]): Node => ({
  type,
  key: null,
  props: { ...props, children: children.filter((child) => child !== null) },
});
const box = (style: Style, ...children: Child[]) =>
  el("div", { style: { display: "flex", ...style } }, ...children);
const at = (left: number, top: number, style: Style = {}): Style => ({
  position: "absolute",
  left,
  top,
  ...style,
});
const files = new Map<string, string>();
/** `file` 은 사이트 뿌리의 `public/` 아래 주소다(`/brand/og-diamond.png`). 굽는 곳(cwd)이 사이트의 뿌리여야 한다. */
export function ogAsset(file: string) {
  if (!files.has(file)) {
    const mime = file.endsWith(".webp") ? "image/webp" : "image/png";
    files.set(
      file,
      `data:${mime};base64,${fs.readFileSync(path.join(process.cwd(), "public", file)).toString("base64")}`,
    );
  }
  return files.get(file)!;
}
const img = (file: string, width: number, height: number, style: Style = {}) =>
  el("img", {
    src: ogAsset(file),
    width,
    height,
    alt: "",
    style: { objectFit: "contain", ...style },
  });
const ink = { color: "#FAF7FF", muted: "#B4A7C3", line: "#BDA1FF29" };
const glass: Style = {
  border: `1px solid ${ink.line}`,
  borderRadius: 26,
  backgroundImage: "linear-gradient(125deg, #30253E, #1A1524)",
  boxShadow: "0 20px 42px #06030C45",
};
const line = (width: number, opacity = 0.5) =>
  box({ width, height: 7, borderRadius: 4, backgroundColor: "#BDA1FF", opacity });
const diamond = (x: number, y: number, size: number) =>
  img("/brand/og-diamond.png", size, size, at(x, y));

function orbit() {
  return el(
    "svg",
    { width: 500, height: 500, viewBox: "0 0 500 500", style: at(670, 70) },
    el("ellipse", {
      cx: 250,
      cy: 250,
      rx: 210,
      ry: 170,
      transform: "rotate(-30 250 250)",
      fill: "none",
      stroke: "#BDA1FF",
      strokeOpacity: 0.15,
    }),
    el("ellipse", {
      cx: 250,
      cy: 250,
      rx: 172,
      ry: 218,
      transform: "rotate(35 250 250)",
      fill: "none",
      stroke: "#BDA1FF",
      strokeOpacity: 0.08,
    }),
    el("path", {
      d: "M38 200q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6M445 346q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5",
      fill: "#C3A7DF",
      opacity: 0.7,
    }),
  );
}

function documentSheet(x: number, y: number, angle: number, kind: "blog" | "polaris") {
  return box(
    at(x, y, {
      ...glass,
      width: 286,
      height: 328,
      padding: 30,
      flexDirection: "column",
      transform: `rotate(${angle}deg)`,
    }),
    box(
      { alignItems: "center", gap: 8, marginBottom: 34 },
      ...["#C2A6EF", "#8D6CAB", "#594564"].map((color) =>
        box({ width: 8, height: 8, borderRadius: 99, backgroundColor: color }),
      ),
    ),
    box({ gap: 13, flexDirection: "column" }, line(158, 0.85), line(116, 0.7)),
    box({ height: 1, backgroundColor: "#BDA1FF24", marginTop: 24, marginBottom: 24 }),
    ...[182, 207, 165, 192].map((width, index) =>
      box(
        { alignItems: "center", gap: 12, marginBottom: 15 },
        kind === "polaris"
          ? box({ width: 9, height: 9, border: "1px solid #BDA1FF6A", borderRadius: 3 })
          : null,
        line(kind === "polaris" ? width - 22 : width, 0.22 + index * 0.03),
      ),
    ),
    kind === "polaris"
      ? box(
          at(221, -1, {
            width: 22,
            height: 52,
            backgroundImage: "linear-gradient(#C2A2F5,#8A62BF)",
            borderBottomLeftRadius: 4,
            borderBottomRightRadius: 4,
          }),
        )
      : null,
  );
}

function editorialScene(kind: "blog" | "polaris") {
  return box(
    at(0, 0),
    box(
      at(796, 161, { ...glass, width: 288, height: 329, transform: "rotate(12deg)", opacity: 0.6 }),
    ),
    documentSheet(766, 169, -7, kind),
    box(
      at(999, 105, {
        ...glass,
        width: 116,
        height: 116,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        transform: "rotate(8deg)",
      }),
      img("/brand/og-diamond.png", 102, 102),
    ),
    box(
      at(713, 443, {
        ...glass,
        padding: "18px 22px",
        gap: 14,
        alignItems: "center",
        transform: "rotate(-5deg)",
      }),
      el(
        "svg",
        {
          width: 25,
          height: 25,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "#CBB2F6",
          strokeWidth: 1.5,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        },
        el("path", {
          d:
            kind === "blog"
              ? "m8 5-7 7 7 7m8-14 7 7-7 7m-2-17-4 20"
              : "M6 2h9l4 4v16H6zM14 2v5h5M9 12h7M9 16h5",
        }),
      ),
      line(88, 0.5),
    ),
  );
}

function designScene() {
  return box(
    at(0, 0),
    box(
      at(762, 173, {
        ...glass,
        width: 309,
        height: 312,
        padding: 28,
        flexDirection: "column",
        transform: "rotate(-6deg)",
      }),
      box({ fontSize: 77, fontWeight: 700, color: "#EFE4FC", letterSpacing: -5 }, "Aa"),
      box({ marginTop: 8, marginBottom: 29 }, line(129, 0.28)),
      box(
        { gap: 9 },
        ...["#7040D9", "#A97CF5", "#C9ADF0", "#E9C7DF"].map((color) =>
          box({ width: 54, height: 59, backgroundColor: color, borderRadius: 13 }),
        ),
      ),
      box(
        { gap: 13, marginTop: 28, alignItems: "center" },
        box({
          width: 104,
          height: 31,
          borderRadius: 99,
          backgroundImage: "linear-gradient(100deg,#7040D9,#A97CF5)",
        }),
        box(
          {
            width: 41,
            height: 23,
            borderRadius: 99,
            backgroundColor: "#BDA1FF35",
            padding: 3,
            justifyContent: "flex-end",
          },
          box({ width: 17, height: 17, borderRadius: 99, backgroundColor: "#D8C4F7" }),
        ),
      ),
    ),
    box(
      at(997, 104, {
        ...glass,
        width: 116,
        height: 116,
        borderRadius: 28,
        justifyContent: "center",
        alignItems: "center",
        transform: "rotate(8deg)",
      }),
      img("/brand/og-diamond.png", 104, 104),
    ),
    box(
      at(707, 441, {
        ...glass,
        width: 163,
        height: 89,
        gap: 12,
        alignItems: "center",
        justifyContent: "center",
        transform: "rotate(-5deg)",
      }),
      ...[8, 16, 25].map((radius) =>
        box({
          width: 34,
          height: 34,
          border: "1px solid #C8ACEA88",
          backgroundColor: "#C8ACEA14",
          borderRadius: radius,
        }),
      ),
    ),
  );
}

function productScene(icons: string[], kind: string) {
  if (kind === "apps") {
    return box(
      at(0, 0),
      ...icons.map((icon, i) =>
        box(
          at(750 + (i % 2) * 174, 153 + Math.floor(i / 2) * 179, {
            ...glass,
            width: 157,
            height: 157,
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${i % 2 ? 6 : -6}deg)`,
          }),
          img(icon, 116, 116, { borderRadius: 28 }),
        ),
      ),
      diamond(1067, 94, 52),
    );
  }
  const isPdf = kind === "pocket-pdf";
  const isApk = kind === "apk-extractor";
  const isMirror = kind === "mirror";
  const isRate = kind === "exchange-rate";
  const detail = isMirror
    ? box({
        width: 75,
        height: 97,
        borderRadius: 99,
        border: "2px solid #C8B4E2",
        backgroundImage: "linear-gradient(120deg,#B5A1CA30,#EEE3FC70,#8B6FA418)",
      })
    : isPdf || isApk || isRate
      ? box(
          {
            width: 76,
            height: 91,
            backgroundImage: "linear-gradient(120deg,#EEE6F9,#BBA9D4)",
            borderRadius: 12,
            color: "#463252",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: isRate ? 34 : 20,
          },
          isPdf ? "PDF" : isApk ? ".apk" : "₩",
        )
      : box(
          { width: 92, flexWrap: "wrap", gap: 9 },
          ...Array.from({ length: 9 }, (_, i) =>
            box({
              width: 24,
              height: 21,
              borderRadius: 5,
              backgroundColor: i === 8 ? "#C2A1F3" : "#BDA1FF38",
            }),
          ),
        );
  return box(
    at(0, 0),
    box(
      at(821, 176, { ...glass, width: 246, height: 277, transform: "rotate(12deg)", opacity: 0.7 }),
    ),
    box(
      at(775, 158, {
        ...glass,
        width: 261,
        height: 280,
        alignItems: "center",
        justifyContent: "center",
        transform: "rotate(-6deg)",
      }),
      img(icons[0], 207, 207, { borderRadius: 46 }),
    ),
    box(
      at(970, 381, {
        ...glass,
        width: 144,
        height: 143,
        alignItems: "center",
        justifyContent: "center",
        transform: "rotate(8deg)",
      }),
      detail,
    ),
    box(
      at(713, 446, {
        ...glass,
        width: 182,
        height: 64,
        gap: 12,
        alignItems: "center",
        padding: 21,
        transform: "rotate(-5deg)",
      }),
      box({ width: 20, height: 20, borderRadius: 7, backgroundColor: "#BDA1FF65" }),
      line(99, 0.45),
    ),
    diamond(1062, 104, 58),
  );
}

// Conservative width estimate: keep the complete title and lead instead of ellipsizing.
function textSize(text: string, width: number, lines: number, max: number, min: number) {
  const units = [...text].reduce(
    (sum, ch) =>
      sum +
      (/\s/.test(ch)
        ? 0.3
        : /[\u2e80-\uffff]/.test(ch)
          ? 1
          : /[MW@]/.test(ch)
            ? 0.9
            : /[il.,'!|]/.test(ch)
              ? 0.27
              : 0.56),
    0,
  );
  return Math.max(min, Math.min(max, Math.floor((width * (lines - 0.35)) / Math.max(units, 1))));
}

export type OgArtwork = {
  locale?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  domain: string;
  scene:
    | "design"
    | "blog"
    | "polaris"
    | "apps"
    | "stock-calculator"
    | "pocket-pdf"
    | "apk-extractor"
    | "exchange-rate"
    | "mirror";
  icons?: string[];
};

/** Explicit rows avoid Satori treating a newline as a wide space. */
function copyBlock(style: Style, text: string): Node {
  if (!text.includes("\n")) return box(style, text);
  const { lineClamp, maxHeight, overflow, ...lineStyle } = style;
  return box(
    { ...style, flexDirection: "column" },
    ...text.split("\n").map((row) => box(lineStyle, row)),
  );
}

export function ogArtwork({
  locale = "ko",
  eyebrow,
  title,
  lead,
  domain,
  scene,
  icons = [],
}: OgArtwork): Node {
  const cjk = locale === "ja" || locale.startsWith("zh-");
  let headingSize = textSize(title, 610, 2.2, 64, 32);
  // Long words can make three lines even when the total character count is short.
  const estimatedLines = (size: number) => {
    let lines = 1,
      used = 0;
    for (const word of title.split(/(\s+)/)) {
      const units = [...word].reduce(
        (sum, char) => sum + (/\s/.test(char) ? 0.3 : /[\u2e80-\uffff]/.test(char) ? 1 : 0.58),
        0,
      );
      const width = units * size;
      if (used && used + width > 555) {
        lines++;
        used = 0;
      }
      if (width > 555) {
        lines += Math.ceil(width / 555) - 1;
        used = width % 555;
      } else used += width;
    }
    return lines;
  };
  while (headingSize > 32 && estimatedLines(headingSize) > 2) headingSize--;
  const leadSize = textSize(lead ?? "", 595, 4, 25, 20);
  const section = eyebrow.replace(/^twinkle ai labs\s*[·—|]?\s*/i, "").trim() || "Twinkle × AI";
  return el(
    "div",
    {
      lang: locale,
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#110D19",
        backgroundImage: "radial-gradient(ellipse at 78% 44%, #322141 0%, #110D19 61%)",
        color: ink.color,
        fontFamily: cjk ? "Twinkle OG, Pretendard" : "Pretendard, Twinkle OG",
      },
    },
    box(
      at(65, 64, { alignItems: "center", gap: 12 }),
      img("/brand/og-diamond.png", 34, 34),
      box({ fontSize: 28, fontWeight: 700, letterSpacing: -0.7 }, "Twinkle AI Labs"),
    ),
    ...[
      [564, 83],
      [687, 128],
      [1140, 291],
      [689, 547],
      [1069, 566],
    ].map(([x, y]) =>
      box(
        at(x, y, {
          width: 2,
          height: 2,
          borderRadius: 99,
          backgroundColor: "#CAB3EB",
          opacity: 0.4,
        }),
      ),
    ),
    orbit(),
    scene === "design"
      ? designScene()
      : scene === "blog" || scene === "polaris"
        ? editorialScene(scene)
        : productScene(icons, scene),
    box(
      at(66, 159, {
        padding: "8px 15px",
        borderRadius: 99,
        border: "1px solid #C8A9F02E",
        backgroundColor: "#C8A9F00B",
        fontSize: textSize(section, 560, 1, 18, 14),
        color: ink.muted,
      }),
      section,
    ),
    box(
      at(64, 224, {
        width: 610,
        height: 289,
        flexDirection: "column",
        justifyContent: "center",
        gap: 25,
        wordBreak: locale === "ko" ? "keep-all" : "normal",
      }),
      copyBlock(
        {
          fontSize: headingSize,
          fontWeight: 700,
          lineHeight: 1.22,
          letterSpacing: -1.4,
          flexShrink: 0,
          color: "transparent",
          backgroundImage: "linear-gradient(110deg,#F5EEFF 12%,#C3A7F2 85%)",
          backgroundClip: "text",
        },
        title,
      ),
      lead
        ? copyBlock(
            {
              fontSize: leadSize,
              fontWeight: 400,
              lineHeight: 1.48,
              letterSpacing: -0.25,
              color: ink.muted,
              width: 595,
              flexShrink: 0,
              lineClamp: 3,
              maxHeight: leadSize * 1.48 * 3,
              overflow: "hidden",
            },
            lead,
          )
        : null,
    ),
    box(
      at(66, 548, { alignItems: "center", gap: 14, fontSize: 18, color: ink.muted }),
      box({ width: 30, height: 1, flexShrink: 0, borderBottom: "1px solid #C0A1ED" }),
      box({}, domain.replace(/^https?:\/\//, "")),
    ),
  );
}
