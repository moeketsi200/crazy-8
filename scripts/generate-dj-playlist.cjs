'use strict'

const fs = require('node:fs')
const path = require('node:path')

const projectRoot = process.cwd()
const musicDirectory = path.join(projectRoot, 'assets', 'Audio', 'DJ')
const generatedFile = path.join(projectRoot, 'src', 'game', 'dj_playlist.generated.ts')

const files = fs
  .readdirSync(musicDirectory, { withFileTypes: true })
  .filter((entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === '.mp3')
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }))

if (files.length === 0) {
  throw new Error('Add at least one .mp3 file to assets/Audio/DJ before starting or publishing the scene.')
}

const mixes = files.map((file) => ({
  title: path.basename(file, path.extname(file)).replace(/[_-]+/g, ' '),
  src: `assets/Audio/DJ/${file}`
}))

const output = `// Generated from assets/Audio/DJ. Run npm run dj:playlist after changing the folder.\nexport type DJMix = { title: string; src: string }\n\nexport const DJ_MIXES: DJMix[] = ${JSON.stringify(mixes, null, 2)}\n`

fs.writeFileSync(generatedFile, output)
console.log(`Indexed ${mixes.length} DJ mix${mixes.length === 1 ? '' : 'es'}.`)
