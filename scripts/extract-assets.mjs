import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import sharp from "sharp";

const DEFAULT_ZIP_PATH =
  "C:/Users/hamza/.gemini/antigravity/brain/65575bee-b255-4250-a3b7-a0f5b609d502/.user_uploaded/media_1796317212741_1173b2f3.zip";
const LOCAL_ZIP_PATH = path.resolve(process.cwd(), "Zarkha.zip");
const PRODUCTS_OUT = path.resolve(process.cwd(), "public", "products");
const EDITORIAL_OUT = path.resolve(process.cwd(), "public", "editorial");

function resolveZipPath() {
  const argIdx = process.argv.indexOf("--zip");
  if (argIdx !== -1 && process.argv[argIdx + 1]) {
    return path.resolve(process.argv[argIdx + 1]);
  }
  if (fs.existsSync(LOCAL_ZIP_PATH)) return LOCAL_ZIP_PATH;
  if (fs.existsSync(DEFAULT_ZIP_PATH)) return DEFAULT_ZIP_PATH;
  throw new Error("Could not find Zarkha.zip. Pass --zip <path>.");
}

/**
 * Asset specification mapping raw Zarkha.zip entries to clean 3:4 WebP products
 * and editorial banners. Explicit crop boxes remove TikTok UI bars, captions,
 * and right-edge icons cleanly while framing the garment or footwear.
 */
const EDITORIAL_JOBS = [
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (6).jpeg",
    output: "hero-campaign.webp",
    extract: { left: 0, top: 340, width: 1290, height: 726 },
    resize: { width: 1600, height: 900 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (11).jpeg",
    output: "split-shawls.webp",
    extract: { left: 0, top: 150, width: 1290, height: 1720 },
    resize: { width: 900, height: 1200 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (40).jpeg",
    output: "split-footwear.webp",
    extract: null,
    resize: { width: 900, height: 1200 },
  },
];

const PRODUCT_JOBS = [
  // SHAWLS (6)
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (11).jpeg",
    output: "shawl-midnight-black-1.webp",
    extract: { left: 0, top: 150, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (10).jpeg",
    output: "shawl-midnight-black-2.webp",
    extract: { left: 0, top: 120, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (4).jpeg",
    output: "shawl-crimson-rust-1.webp",
    extract: { left: 0, top: 260, width: 1546, height: 2061 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM.jpeg",
    output: "shawl-crimson-rust-2.webp",
    extract: { left: 30, top: 450, width: 1125, height: 1500 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (5).jpeg",
    output: "shawl-deep-maroon-1.webp",
    extract: { left: 0, top: 420, width: 2160, height: 2880 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (6).jpeg",
    output: "shawl-deep-maroon-2.webp",
    extract: { left: 0, top: 220, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (9).jpeg",
    output: "shawl-ivory-cream-1.webp",
    extract: { left: 0, top: 260, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (8).jpeg",
    output: "shawl-ivory-cream-2.webp",
    extract: { left: 0, top: 180, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.29 PM (2).jpeg",
    output: "shawl-chestnut-brown-1.webp",
    extract: { left: 20, top: 440, width: 1140, height: 1520 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.29 PM (2).jpeg",
    output: "shawl-chestnut-brown-2.webp",
    extract: { left: 150, top: 460, width: 945, height: 1260 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.29 PM (1).jpeg",
    output: "shawl-olive-charcoal-1.webp",
    extract: { left: 30, top: 440, width: 1125, height: 1500 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.29 PM (1).jpeg",
    output: "shawl-olive-charcoal-2.webp",
    extract: { left: 170, top: 520, width: 900, height: 1200 },
  },

  // SUEDE LOAFERS (7) - native 3:4 source shots
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (25).jpeg",
    output: "suede-sand-beige-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (26).jpeg",
    output: "suede-sand-beige-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (27).jpeg",
    output: "suede-camel-summer-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (28).jpeg",
    output: "suede-camel-summer-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (29).jpeg",
    output: "suede-tan-bit-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (30).jpeg",
    output: "suede-tan-bit-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (31).jpeg",
    output: "suede-cognac-penny-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (32).jpeg",
    output: "suede-cognac-penny-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (33).jpeg",
    output: "suede-stone-grey-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (34).jpeg",
    output: "suede-stone-grey-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (35).jpeg",
    output: "suede-espresso-walk-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (36).jpeg",
    output: "suede-espresso-walk-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (37).jpeg",
    output: "suede-obsidian-black-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (38).jpeg",
    output: "suede-obsidian-black-2.webp",
  },

  // LEATHER SHOES (10)
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.30 PM (1).jpeg",
    output: "leather-oxblood-penny-1.webp",
    extract: { left: 0, top: 470, width: 2114, height: 2819 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.30 PM.jpeg",
    output: "leather-oxblood-penny-2.webp",
    extract: { left: 20, top: 460, width: 1140, height: 1520 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (7).jpeg",
    output: "leather-noir-penny-1.webp",
    extract: { left: 0, top: 440, width: 1140, height: 1520 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (20).jpeg",
    output: "leather-noir-penny-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (18).jpeg",
    output: "leather-black-pebble-penny-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (19).jpeg",
    output: "leather-black-pebble-penny-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (12).jpeg",
    output: "leather-black-tassel-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (20).jpeg",
    output: "leather-black-tassel-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (13).jpeg",
    output: "leather-espresso-tassel-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (20).jpeg",
    output: "leather-espresso-tassel-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (14).jpeg",
    output: "leather-chestnut-monk-boot-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (15).jpeg",
    output: "leather-chestnut-monk-boot-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (21).jpeg",
    output: "leather-dark-brown-derby-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (22).jpeg",
    output: "leather-dark-brown-derby-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (1).jpeg",
    output: "leather-jet-black-oxford-1.webp",
    extract: { left: 0, top: 286, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (3).jpeg",
    output: "leather-jet-black-oxford-2.webp",
    extract: { left: 0, top: 286, width: 1290, height: 1720 },
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (16).jpeg",
    output: "leather-mahogany-hardware-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (17).jpeg",
    output: "leather-mahogany-hardware-2.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (23).jpeg",
    output: "leather-black-suede-oxford-1.webp",
  },
  {
    source: "WhatsApp Image 2026-12-03 at 8.24.32 PM (24).jpeg",
    output: "leather-black-suede-oxford-2.webp",
  },
];

async function processJob(zip, outDir, job) {
  const entry = zip.getEntry(job.source);
  if (!entry) {
    throw new Error(`Missing zip entry: ${job.source}`);
  }
  const buffer = entry.getData();
  let pipeline = sharp(buffer).rotate();

  if (job.extract) {
    pipeline = pipeline.extract(job.extract);
  }

  const targetWidth = job.resize?.width ?? 900;
  const targetHeight = job.resize?.height ?? 1200;

  await pipeline
    .resize(targetWidth, targetHeight, { fit: "cover", position: "centre" })
    .webp({ quality: 84 })
    .toFile(path.join(outDir, job.output));
}

async function main() {
  const zipPath = resolveZipPath();
  console.log(`Reading archive: ${zipPath}`);
  const zip = new AdmZip(zipPath);

  fs.mkdirSync(PRODUCTS_OUT, { recursive: true });
  fs.mkdirSync(EDITORIAL_OUT, { recursive: true });

  for (const job of EDITORIAL_JOBS) {
    await processJob(zip, EDITORIAL_OUT, job);
  }
  console.log(`Exported ${EDITORIAL_JOBS.length} editorial WebP assets.`);

  for (const job of PRODUCT_JOBS) {
    await processJob(zip, PRODUCTS_OUT, job);
  }
  console.log(`Exported ${PRODUCT_JOBS.length} 3:4 product WebP assets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
