import type { CSSProperties } from "react";

export const defaultColor = "#d90757";

// Preserve the selected swatch on stars and underlines. Keep text legible on cream.
export function theme(color: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const luminance = () =>
    rgb.reduce((total, c, i) => {
      const x = c / 255;
      return (
        total +
        [0.2126, 0.7152, 0.0722][i] *
          (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  while (luminance() > 0.173)
    rgb.forEach((c, i) => (rgb[i] = Math.floor(c * 0.97)));
  return {
    "--accent": color,
    "--pink": "rgb(" + rgb.join(",") + ")",
  } as CSSProperties;
}
