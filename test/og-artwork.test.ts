import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { ogArtwork, type OgArtwork } from "../src/og/artwork.ts";

/** 그림은 부르는 사이트의 `public/` 에서 읽는다 — 사이트 뿌리를 흉내 낸 빈 폴더에서 굽는다. */
const site = mkdtempSync(join(tmpdir(), "orbit-og-"));
const home = process.cwd();

before(() => {
  mkdirSync(join(site, "public/brand"), { recursive: true });
  mkdirSync(join(site, "public/app-icons"), { recursive: true });
  writeFileSync(join(site, "public/brand/og-diamond.png"), "png");
  writeFileSync(join(site, "public/app-icons/app.png"), "png");
  process.chdir(site);
});

after(() => {
  process.chdir(home);
  rmSync(site, { recursive: true, force: true });
});

const scenes: OgArtwork["scene"][] = [
  "design",
  "blog",
  "polaris",
  "apps",
  "stock-calculator",
  "pocket-pdf",
  "apk-extractor",
  "exchange-rate",
  "mirror",
];

/** Satori 에 넘길 나무 안의 글자를 모두 모은다. */
function text(node: unknown): string {
  if (typeof node === "string") return node;
  if (!node || typeof node !== "object") return "";
  const children = (node as { props?: { children?: unknown } }).props?.children;
  return Array.isArray(children) ? children.map(text).join(" ") : text(children);
}

describe("ogArtwork", () => {
  for (const scene of scenes) {
    it(`${scene} 장이 선다`, () => {
      const node = ogArtwork({
        eyebrow: "Twinkle AI Labs",
        title: "물타기 계산기",
        lead: "평단가를 미리 본다",
        domain: "twinklelabs.kr",
        scene,
        icons: ["/app-icons/app.png", "/app-icons/app.png"],
      });
      assert.equal(node.type, "div");
      assert.match(text(node), /물타기 계산기/);
    });
  }

  it("눈썹이 이름뿐이면 배지는 «Twinkle × AI»", () => {
    const node = ogArtwork({
      eyebrow: "Twinkle AI Labs",
      title: "t",
      domain: "d",
      scene: "design",
    });
    assert.match(text(node), /Twinkle × AI/);
  });
});
