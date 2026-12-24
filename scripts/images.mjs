import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'
import { planner, screenshotBase } from '../src/data/projects.ts'

for (const key of planner.images) {
  const base = 'public' + screenshotBase(key)
  const original = sharp(base + '.jpg')
  for (const width of planner.widths) {
    // Preserve fine coloured text by keeping full chroma resolution.
    await original.clone().resize(width).avif({ quality: 85, chromaSubsampling: '4:4:4', effort: 5 })
      .toFile(base + '-' + width + '.avif')
  }
  await original.clone().resize(480).webp({ quality: 94, smartSubsample: true, effort: 5 })
    .toFile(base + '-480.webp')
}

const file = 'public/portfolio-preview.png'
const input = await readFile(file)
const image = sharp(input)
if ((await image.stats()).isOpaque) image.removeAlpha()
const output = await image.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer()
const pixels = (data) => sharp(data).ensureAlpha().raw().toBuffer()
if (!(await pixels(output)).equals(await pixels(input))) throw new Error('Banner pixel mismatch')
if (output.length < input.length) await writeFile(file, output)
console.log('PNG pixels verified.', input.length, '→', Math.min(input.length, output.length), 'bytes')
