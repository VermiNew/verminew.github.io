import sharp from 'sharp';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const RESPONSIVE_SIZES = { original: null, md: 800, sm: 400 };
const PWA_SIZES = [16, 32, 64, 180, 192, 512];
const MASKABLE_SIZES = [192, 512];
const FORMATS = ['webp', 'avif'];
const INPUT_DIR = 'src/assets/images';
const OUTPUT_DIR = 'public/assets/images';
const FAVICON_OUTPUT_DIR = 'public/assets/favicons';
const SOCIAL_CARD_PATH = path.join(OUTPUT_DIR, 'social-card.png');

const ensureDirectory = (directory) => fs.mkdir(directory, { recursive: true });

async function generatePwaIcons(logoPath) {
  await ensureDirectory(FAVICON_OUTPUT_DIR);

  for (const size of PWA_SIZES) {
    const outputPath = path.join(FAVICON_OUTPUT_DIR, `logo${size}.png`);
    await sharp(logoPath)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(outputPath);
    console.log(`Generated PWA icon: ${outputPath}`);
  }

  for (const size of MASKABLE_SIZES) {
    const inset = Math.round(size * 0.18);
    const logo = await sharp(logoPath)
      .resize(size - inset * 2, size - inset * 2, { fit: 'contain' })
      .png()
      .toBuffer();
    const outputPath = path.join(FAVICON_OUTPUT_DIR, `logo${size}-maskable.png`);
    await sharp({
      create: { width: size, height: size, channels: 4, background: '#14224a' },
    })
      .composite([{ input: logo, left: inset, top: inset }])
      .png({ compressionLevel: 9 })
      .toFile(outputPath);
    console.log(`Generated maskable icon: ${outputPath}`);
  }
}

// Social card in the site's "squared notebook" style: graph paper, red margin
// line, the name set large. Text uses Atkinson Hyperlegible Next when the font
// is installed on the machine generating the card (falls back to Arial).
async function generateSocialCard(logoPath) {
  const width = 1200;
  const height = 630;
  const grid = 30;
  const marginX = 250;
  const lines = [];
  for (let x = grid; x < width; x += grid) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}"/>`);
  for (let y = grid; y < height; y += grid) lines.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}"/>`);

  const logo = await sharp(logoPath).resize(120, 120, { fit: 'contain' }).png().toBuffer();
  const font = "'Atkinson Hyperlegible Next', Arial, sans-serif";
  const textLayer = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#f7f9fc"/>
      <g stroke="#2443c4" stroke-opacity="0.09" stroke-width="1.5">${lines.join('')}</g>
      <line x1="${marginX}" y1="0" x2="${marginX}" y2="${height}" stroke="#d9466b" stroke-opacity="0.7" stroke-width="2"/>
      <text x="${marginX + 48}" y="268" fill="#14224a" font-family="${font}" font-size="118" font-weight="800" letter-spacing="-5">Michał</text>
      <text x="${marginX + 48}" y="386" fill="#14224a" font-family="${font}" font-size="118" font-weight="800" letter-spacing="-5">Oślizło</text>
      <text x="${marginX + 52}" y="462" fill="#4b5875" font-family="${font}" font-size="34">Strony, aplikacje webowe, ESP32 i PowerShell</text>
      <text x="${marginX + 52}" y="512" fill="#2443c4" font-family="${font}" font-size="30" font-weight="700">verminew.github.io</text>
    </svg>
  `);
  await sharp(textLayer)
    .composite([{ input: logo, left: 65, top: 165 }])
    .png({ compressionLevel: 9 })
    .toFile(SOCIAL_CARD_PATH);
  console.log(`Generated social card: ${SOCIAL_CARD_PATH}`);
}

async function writeConvertedImage(inputPath, outputPath, width, format) {
  const image = sharp(inputPath);
  if (width) image.resize(width, null, { withoutEnlargement: true });
  await image[format]({ quality: 80, effort: 6 }).toFile(outputPath);
  console.log(`Converted: ${outputPath}`);
}

async function convertImage(inputPath, fileName) {
  const parsedName = path.parse(fileName);
  const isLogo = parsedName.name.toLowerCase() === 'logo';

  if (isLogo) {
    await generatePwaIcons(inputPath);
    await generateSocialCard(inputPath);
  }

  for (const [sizeName, targetWidth] of Object.entries(RESPONSIVE_SIZES)) {
    for (const format of FORMATS) {
      const outputFileName = sizeName === 'original'
        ? `${parsedName.name}.${format}`
        : `${parsedName.name}-${sizeName}.${format}`;
      await writeConvertedImage(inputPath, path.join(OUTPUT_DIR, outputFileName), targetWidth, format);
    }
  }
}

async function processImages() {
  await ensureDirectory(OUTPUT_DIR);
  await ensureDirectory(FAVICON_OUTPUT_DIR);
  const files = await fs.readdir(INPUT_DIR);
  const imageFiles = files.filter((file) => /\.(jpg|jpeg|png)$/i.test(file));
  if (imageFiles.length === 0) throw new Error(`No source images found in ${INPUT_DIR}`);

  for (const file of imageFiles) {
    await convertImage(path.join(INPUT_DIR, file), file);
  }
  console.log('Image conversion completed successfully.');
}

processImages().catch((error) => {
  console.error('Image conversion failed:', error);
  process.exitCode = 1;
});
