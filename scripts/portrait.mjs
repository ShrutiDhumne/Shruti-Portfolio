/**
 * Puts a photo or a drawn avatar on the front page.
 *
 *   npm run portrait -- ~/Pictures/me.jpg      (or drop one photo in ./me and run npm run portrait)
 *
 * It cuts the person out of the background with the Mac's own Vision framework,
 * so the photo never leaves this computer. A picture that already has a
 * transparent background is used as it is. It writes:
 *   public/me/photo.webp    the cut-out
 *   public/me/face.webp     a small round one for the header
 *   public/me/relief.webp   what the line drawing follows: red is height, green is brightness
 *   src/content/me.json     sizes, and where the face is
 */
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const PHOTO = [".jpg", ".jpeg", ".png", ".heic", ".webp", ".tif", ".tiff"];

async function pick() {
  if (process.argv[2]) return resolve(process.argv[2]);
  const inbox = join(root, "me");
  const files = (await readdir(inbox).catch(() => [])).filter((f) => PHOTO.includes(extname(f).toLowerCase()));
  if (files.length !== 1) { console.error(files.length ? `There are ${files.length} photos in ./me. Say which one: npm run portrait -- me/${files[0]}` : "Put one photo in ./me, or give its path: npm run portrait -- ~/Pictures/me.jpg"); process.exit(1); }
  return join(inbox, files[0]);
}

const input = await pick();
const tmp = await mkdtemp(join(tmpdir(), "portrait-"));
try {
  const cut = join(tmp, "cut.png");
  const ready = !input.toLowerCase().endsWith(".heic") && !(await sharp(input).stats()).isOpaque;
  const face = JSON.parse(execFileSync("swift", [join(root, "scripts/cutout.swift"), input, cut, ...(ready ? ["ready"] : [])], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }));

  // Crop so the face sits in the same place whatever the photo: 3.6 face heights tall.
  const meta = await sharp(cut).metadata();
  const H = 1736, W = 1540;
  const f = face.h > 0 ? face : { x: meta.width * 0.38, y: meta.height * 0.12, w: meta.width * 0.24, h: meta.height * 0.27 };
  const boxH = f.h * 3.6, boxW = boxH * (W / H);
  const left = f.x + f.w / 2 - boxW / 2, top = f.y - f.h * 0.72;
  const k = H / boxH;
  const wide = Math.round(meta.width * k), tall = Math.round(meta.height * k);
  if (k > 2) console.warn("This photo is small, so it may look soft. A larger one would be better.");
  const at = { left: Math.round(-left * k), top: Math.round(-top * k) };
  const big = await sharp(cut).resize(wide, tall).png().toBuffer();
  // Lay the scaled picture on a canvas large enough for both, then take the window out of it.
  const pad = { l: Math.max(0, at.left), t: Math.max(0, at.top), r: Math.max(0, W - (at.left + wide)), b: Math.max(0, H - (at.top + tall)) };
  const roomy = await sharp(big).extend({ left: pad.l, top: pad.t, right: pad.r, bottom: pad.b, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const cropped = await sharp(roomy).extract({ left: Math.max(0, -at.left), top: Math.max(0, -at.top), width: W, height: H }).png().toBuffer();
  // Shoulders can run past the frame: let them fade out instead of ending in a straight cut.
  const fade = Buffer.from(`<svg width="${W}" height="${H}"><linearGradient id="g"><stop offset="0" stop-opacity="0"/><stop offset=".09"/><stop offset=".91"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const photo = await sharp(cropped).composite([{ input: fade, blend: "dest-in" }]).png().toBuffer();

  await mkdir(join(root, "public/me"), { recursive: true });
  await sharp(photo).webp({ quality: 88, alphaQuality: 95 }).toFile(join(root, "public/me/photo.webp"));

  const head = Math.round(H / 3.6 * 1.62), eyes = Math.round(H * 0.72 / 3.6 + H / 3.6 * 0.42);
  await sharp(photo).extract({ left: Math.round(W / 2 - head / 2), top: Math.max(0, Math.round(eyes - head / 2)), width: head, height: head }).resize(112, 112).webp({ quality: 90 }).toFile(join(root, "public/me/face.webp"));

  // Height: the outline, blown up like a balloon, plus the light and shade on the face.
  const w = 220, h = 248;
  const small = await sharp(photo).resize(w, h).raw().toBuffer();
  const alpha = Buffer.alloc(w * h), luma = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) { alpha[i] = small[i * 4 + 3]; luma[i] = 0.2126 * small[i * 4] + 0.7152 * small[i * 4 + 1] + 0.0722 * small[i * 4 + 2]; }
  const grey = (b) => sharp(b, { raw: { width: w, height: h, channels: 1 } });
  const [near, far, soft] = await Promise.all([grey(alpha).blur(7), grey(alpha).blur(26), grey(luma).blur(1.6)].map((s) => s.extractChannel(0).raw().toBuffer()));
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const round = Math.max(0, (near[i] + far[i]) / 510 - 0.42) / 0.58;
    out[i * 4] = Math.min(255, 255 * (0.62 * Math.sqrt(round) + 0.38 * soft[i] / 255));
    out[i * 4 + 1] = luma[i]; out[i * 4 + 3] = alpha[i];
  }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ lossless: true }).toFile(join(root, "public/me/relief.webp"));
  await writeFile(join(root, "src/content/me.json"), `${JSON.stringify({ width: W, height: H }, null, 2)}\n`);
  console.log("Done. Run npm run build to see it.");
} finally { await rm(tmp, { recursive: true, force: true }); }
