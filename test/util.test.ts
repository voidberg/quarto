import { describe, expect, it } from "vitest";
import { escapeXml, imageSize, stripInvalidXmlChars } from "../src/util.js";
import { pngBytes } from "./helpers.js";

describe("imageSize", () => {
  it("reads PNG dimensions", () => {
    expect(imageSize(pngBytes(640, 480), "image/png")).toEqual({ width: 640, height: 480 });
  });

  it("reads GIF dimensions", () => {
    const gif = new Uint8Array(10);
    gif.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0); // "GIF89a"
    gif[6] = 0x20; // width 32 (little-endian)
    gif[8] = 0x10; // height 16 (little-endian)
    expect(imageSize(gif, "image/gif")).toEqual({ width: 32, height: 16 });
  });

  it("returns undefined for unsupported or truncated data", () => {
    expect(imageSize(new Uint8Array([1, 2, 3]), "image/webp")).toBeUndefined();
    expect(imageSize(new Uint8Array([1, 2, 3]), "image/png")).toBeUndefined();
  });
});

describe("stripInvalidXmlChars / escapeXml", () => {
  it("strips disallowed XML 1.0 control chars, noncharacters, and lone surrogates", () => {
    const raw = `a\x00b\x07c\x08d\x0be\x0cf\x1fg\ufffeh\uffffi\ud800j\udc00k`;
    expect(stripInvalidXmlChars(raw)).toBe("abcdefghijk");
  });

  it("preserves tab, newline, carriage return, BMP text, and valid surrogate pairs", () => {
    const valid = "line1\tcol\nline2\r\nhello \u{1f600} café";
    expect(stripInvalidXmlChars(valid)).toBe(valid);
  });

  it("strips invalid chars in escapeXml while escaping XML delimiters", () => {
    expect(escapeXml("Smart\x0bquote & <tag>\x00")).toBe("Smartquote &amp; &lt;tag&gt;");
  });
});
