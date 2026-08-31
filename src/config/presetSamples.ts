export interface PresetSample {
  id: string;
  name: string;
  category: string;
  icon: string;
  svgDataUri: string;
}

export const PRESET_SAMPLES: PresetSample[] = [
  {
    id: "sample-plastic-bottle",
    name: "PET Water Bottle",
    category: "Plastic",
    icon: "🟡",
    svgDataUri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%230f172a'/><circle cx='200' cy='150' r='80' fill='%2322c55e' opacity='0.2'/><rect x='170' y='70' width='60' height='160' rx='10' fill='%2322c55e' opacity='0.8'/><rect x='180' y='50' width='40' height='20' rx='4' fill='%2338bdf8'/><text x='200' y='260' text-anchor='middle' fill='%23f8fafc' font-size='16' font-weight='bold'>PET Plastic Bottle Sample</text></svg>",
  },
  {
    id: "sample-cardboard-box",
    name: "Packaging Box",
    category: "Cardboard",
    icon: "📦",
    svgDataUri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%230f172a'/><rect x='110' y='80' width='180' height='140' rx='8' fill='%23f59e0b' opacity='0.85'/><line x1='110' y1='150' x2='290' y2='150' stroke='%2378350f' stroke-width='3'/><text x='200' y='260' text-anchor='middle' fill='%23f8fafc' font-size='16' font-weight='bold'>Corrugated Cardboard Box</text></svg>",
  },
  {
    id: "sample-soda-can",
    name: "Aluminium Can",
    category: "Metal",
    icon: "🔵",
    svgDataUri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%230f172a'/><rect x='160' y='70' width='80' height='160' rx='12' fill='%233b82f6' opacity='0.85'/><ellipse cx='200' cy='70' rx='40' ry='10' fill='%2393c5fd'/><text x='200' y='260' text-anchor='middle' fill='%23f8fafc' font-size='16' font-weight='bold'>Aluminium Drink Can</text></svg>",
  },
  {
    id: "sample-glass-jar",
    name: "Glass Food Jar",
    category: "Glass",
    icon: "🟢",
    svgDataUri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%230f172a'/><rect x='150' y='80' width='100' height='150' rx='15' fill='%2306b6d4' opacity='0.75'/><rect x='160' y='65' width='80' height='15' rx='3' fill='%23e2e8f0'/><text x='200' y='260' text-anchor='middle' fill='%23f8fafc' font-size='16' font-weight='bold'>Glass Storage Jar</text></svg>",
  },
  {
    id: "sample-newspaper",
    name: "Printed Paper",
    category: "Paper",
    icon: "📄",
    svgDataUri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%230f172a'/><rect x='130' y='60' width='140' height='180' rx='6' fill='%23a855f7' opacity='0.8'/><line x1='150' y1='90' x2='250' y2='90' stroke='%23ffffff' stroke-width='4'/><line x1='150' y1='120' x2='230' y2='120' stroke='%23ffffff' stroke-width='4'/><text x='200' y='260' text-anchor='middle' fill='%23f8fafc' font-size='16' font-weight='bold'>Document Paper Sample</text></svg>",
  },
];

// Utility helper to convert SVG Data URI to a JPEG File the /predict API accepts
export function svgDataUriToJpegFile(dataURI: string, filename: string): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 400;
      canvas.height = img.naturalHeight || 300;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not create canvas for preset sample"));
        return;
      }
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Failed to encode preset sample as JPEG"));
            return;
          }
          const jpegName = filename.replace(/\.(svg|png)$/i, "") + ".jpg";
          resolve(new File([blob], jpegName, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => reject(new Error("Failed to load preset sample image"));
    img.src = dataURI;
  });
}
