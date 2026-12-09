/**
 * Geometry for the Atelier Aura identity.
 *
 * The mark is three nested apexes, each an echo of the one before, joined by
 * two arcs that read as light passing between them. It is drawn on a 120 unit
 * square with a 4 unit stroke so it stays crisp from favicon to billboard.
 */
export class BrandPalette {
  /** Core, from the Abyssal Liturgy system. */
  static readonly void = "#08090B";
  static readonly bone = "#E6E3DA";
  static readonly silver = "#7C8891";
  static readonly diamond = "#94BCD8";
  static readonly diamondDeep = "#5D7F9A";
}

export interface MarkStroke {
  readonly d: string;
  readonly opacity: number;
}

export class BrandMark {
  static readonly size = 120;
  static readonly stroke = 2.2;

  /**
   * Strokes step down in opacity the way the Tidal Halo rings do, so the mark
   * reads as light fading outward. The single Diamond point sits at the inner apex.
   */
  static readonly strokes: readonly MarkStroke[] = [
    { d: "M10 108 L60 8 L110 108", opacity: 0.95 },
    { d: "M27 108 L60 42 L93 108", opacity: 0.62 },
    { d: "M44 108 L60 76 L76 108", opacity: 0.34 },
    { d: "M23.5 82 Q60 50 96.5 82", opacity: 0.8 },
    { d: "M35.5 92 Q60 70 84.5 92", opacity: 0.48 },
  ];

  static readonly light = { cx: 60, cy: 76, r: 3.2 } as const;
}

interface Glyph {
  readonly d: string;
  readonly width: number;
}

/**
 * Monoline geometric capitals drawn on a 20 unit cap height. Only the letters
 * required by the studio name are defined, which keeps the wordmark a single
 * deliberate drawing rather than a font.
 */
export class Wordmark {
  static readonly capHeight = 20;
  static readonly stroke = 2;
  static readonly tracking = 7.5;
  static readonly wordGap = 15;

  private static readonly glyphs: Readonly<Record<string, Glyph>> = {
    A: { d: "M0 20 L9 0 L18 20 M4.6 12.6 Q9 9.4 13.4 12.6", width: 18 },
    T: { d: "M0 1 H14 M7 1 V20", width: 14 },
    E: { d: "M12 1 H1 V19 H12 M1 10 H10", width: 12 },
    L: { d: "M1 0 V19 H12", width: 12 },
    I: { d: "M1 0 V20", width: 2 },
    R: { d: "M1 20 V1 H8 A5 5 0 0 1 8 11 H1 M7.5 11 L13.5 20", width: 14 },
    U: { d: "M1 1 V13 A6.5 6.5 0 0 0 14 13 V1", width: 15 },
  };

  /** Returns a single path string and the total advance width. */
  static build(text: string, offsetX = 0, offsetY = 0): { d: string; width: number } {
    let x = offsetX;
    const parts: string[] = [];
    for (const ch of text) {
      if (ch === " ") {
        x += Wordmark.wordGap;
        continue;
      }
      const g = Wordmark.glyphs[ch];
      if (!g) continue;
      parts.push(Wordmark.translate(g.d, x, offsetY));
      x += g.width + Wordmark.tracking;
    }
    return { d: parts.join(" "), width: x - Wordmark.tracking - offsetX };
  }

  /** Shifts absolute path commands (the glyph set uses only absolute commands). */
  private static translate(d: string, dx: number, dy: number): string {
    const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
    const out: string[] = [];
    let cmd = "";
    let argIndex = 0;
    for (const tok of tokens) {
      if (/[A-Za-z]/.test(tok)) {
        cmd = tok;
        argIndex = 0;
        out.push(tok);
        continue;
      }
      const n = parseFloat(tok);
      let value = n;
      if (cmd === "M" || cmd === "L" || cmd === "Q") value = n + (argIndex % 2 === 0 ? dx : dy);
      else if (cmd === "H") value = n + dx;
      else if (cmd === "V") value = n + dy;
      else if (cmd === "A") {
        const k = argIndex % 7;
        if (k === 5) value = n + dx;
        else if (k === 6) value = n + dy;
      }
      out.push(String(Math.round(value * 100) / 100));
      argIndex++;
    }
    return out.join(" ");
  }
}

export type LockupKind = "horizontal" | "stacked";

export interface LockupLayout {
  readonly viewBox: string;
  readonly width: number;
  readonly height: number;
  readonly markTransform: string;
  readonly wordPath: string;
  readonly wordTransform: string;
}

/** Composes the mark and wordmark into complete lockups. */
export class Lockup {
  static layout(kind: LockupKind): LockupLayout {
    const word = Wordmark.build("ATELIER AURA");
    if (kind === "horizontal") {
      const markScale = 0.4;
      const markSize = BrandMark.size * markScale;
      const gap = 18;
      const pad = 2;
      const height = markSize;
      const width = markSize + gap + word.width + pad;
      const wordY = (height - Wordmark.capHeight) / 2;
      return {
        viewBox: `0 0 ${Math.ceil(width)} ${height}`,
        width: Math.ceil(width),
        height,
        markTransform: `scale(${markScale})`,
        wordPath: word.d,
        wordTransform: `translate(${markSize + gap} ${wordY})`,
      };
    }
    const width = Math.max(BrandMark.size, word.width) + 8;
    const gap = 26;
    const height = BrandMark.size + gap + Wordmark.capHeight + 2;
    return {
      viewBox: `0 0 ${Math.ceil(width)} ${height}`,
      width: Math.ceil(width),
      height,
      markTransform: `translate(${(width - BrandMark.size) / 2} 0)`,
      wordPath: word.d,
      wordTransform: `translate(${(width - word.width) / 2} ${BrandMark.size + gap})`,
    };
  }
}
