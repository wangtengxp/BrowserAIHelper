import sharp from 'sharp'
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const iconsDir = resolve(__dirname, '../public/icons')

// 创建简单的蓝色背景 + 文本行图标
const sizes = [16, 32, 48, 128] as const

async function generateIcons() {
  for (const size of sizes) {
    // 创建 SVG 内容
    const svgContent = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size}" height="${size}" rx="${size / 8}" fill="#3B82F6"/>
        <line x1="${size * 0.25}" y1="${size * 0.3}" x2="${size * 0.75}" y2="${size * 0.3}" stroke="white" stroke-width="${size / 10}" stroke-linecap="round"/>
        <line x1="${size * 0.25}" y1="${size * 0.5}" x2="${size * 0.75}" y2="${size * 0.5}" stroke="white" stroke-width="${size / 10}" stroke-linecap="round"/>
        <line x1="${size * 0.25}" y1="${size * 0.7}" x2="${size * 0.55}" y2="${size * 0.7}" stroke="white" stroke-width="${size / 10}" stroke-linecap="round"/>
      </svg>
    `

    const svgBuffer = Buffer.from(svgContent)

    await sharp(svgBuffer)
      .png()
      .toFile(resolve(iconsDir, `icon${size}.png`))

    console.log(`Generated icon${size}.png`)
  }

  console.log('All icons generated successfully!')
}

generateIcons().catch(console.error)