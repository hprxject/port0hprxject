import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const SITE_CONFIG_PATH = path.join(process.cwd(), 'content', 'site.json')
const PUBLIC_DIR = path.join(process.cwd(), 'public')

export async function GET() {
  try {
    const raw = fs.readFileSync(SITE_CONFIG_PATH, 'utf-8')
    const site = JSON.parse(raw)
    return NextResponse.json({
      success: true,
      heroMode: site.heroMode === 'gif' ? 'gif' : 'cards',
      heroGif: site.heroGif || '',
      heroProjectSlugs: Array.isArray(site.heroProjectSlugs) ? site.heroProjectSlugs : [],
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal membaca konfigurasi hero.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const modeRaw = (formData.get('heroMode') as string) || 'cards'
    const heroMode: 'cards' | 'gif' = modeRaw === 'gif' ? 'gif' : 'cards'
    const gifFile = formData.get('gifFile') as File | null
    const heroProjectSlugsRaw = formData.get('heroProjectSlugs') as string | null

    const raw = fs.readFileSync(SITE_CONFIG_PATH, 'utf-8')
    const site = JSON.parse(raw)

    let heroGif: string = site.heroGif || ''

    if (gifFile && gifFile.size > 0) {
      const ext = path.extname(gifFile.name).toLowerCase() || '.gif'
      const filename = `hero-showcase-${Date.now()}${ext}`
      const targetPath = path.join(PUBLIC_DIR, filename)

      // Clean up previous hero-showcase-* files
      const existingFiles = fs.readdirSync(PUBLIC_DIR)
      for (const f of existingFiles) {
        if (f.startsWith('hero-showcase-')) {
          try {
            fs.unlinkSync(path.join(PUBLIC_DIR, f))
          } catch {
            // ignore cleanup error
          }
        }
      }

      const bytes = await gifFile.arrayBuffer()
      fs.writeFileSync(targetPath, Buffer.from(bytes))
      heroGif = `/${filename}`
    }

    if (heroMode === 'gif' && !heroGif) {
      return NextResponse.json(
        { success: false, error: 'Silakan upload file GIF terlebih dahulu untuk mengaktifkan mode GIF.' },
        { status: 400 }
      )
    }

    site.heroMode = heroMode
    if (heroGif) {
      site.heroGif = heroGif
    }
    if (heroProjectSlugsRaw !== null) {
      try {
        const parsed = JSON.parse(heroProjectSlugsRaw)
        if (Array.isArray(parsed)) {
          site.heroProjectSlugs = parsed.filter((s): s is string => typeof s === 'string')
        }
      } catch {
        // ignore invalid JSON
      }
    }

    fs.writeFileSync(SITE_CONFIG_PATH, JSON.stringify(site, null, 2), 'utf-8')

    return NextResponse.json({
      success: true,
      heroMode,
      heroGif,
      heroProjectSlugs: Array.isArray(site.heroProjectSlugs) ? site.heroProjectSlugs : [],
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menyimpan pengaturan hero.' },
      { status: 500 }
    )
  }
}

