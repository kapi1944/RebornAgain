// Tworzy warianty 720p i 480p klipów IWS-NN.mp4 dla wyboru jakości w odtwarzaczu.
// Użycie: node warianty-jakosci.cjs <folder z klipami> [ścieżka do ffmpeg] [numer klipu]
const fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process')
const [dir, ffmpeg = 'ffmpeg', only] = process.argv.slice(2)
if (!dir) { console.error('Podaj folder z klipami IWS-NN.mp4.'); process.exit(1) }

const run = args => spawnSync(ffmpeg, ['-hide_banner', '-v', 'error', '-nostdin', '-y', ...args], { stdio: 'inherit' }).status === 0
const nvenc = run(['-f', 'lavfi', '-i', 'color=s=640x360:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'])
const video = crf => nvenc
  ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', String(crf + 5), '-b:v', '0']
  : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf)]

const clips = fs.readdirSync(dir).filter(f => /^IWS-\d{2}\.mp4$/i.test(f) && (!only || f.includes('-' + only.padStart(2, '0') + '.'))).sort()
for (const clip of clips) for (const [height, crf] of [[720, 23], [480, 25]]) {
  const out = path.join(dir, clip.replace(/\.mp4$/i, `_${height}p.mp4`))
  if (fs.existsSync(out)) continue
  const tmp = out + '.part.mp4'
  if (!run(['-i', path.join(dir, clip), '-vf', `scale=-2:${height}`, ...video(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tmp])) {
    console.error('Błąd kodowania: ' + clip)
    process.exit(1)
  }
  fs.renameSync(tmp, out)
  console.log(path.basename(out))
}
console.log('Gotowe.')
