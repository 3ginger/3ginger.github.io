'use strict'
const byId = id => document.getElementById(id)
const file = byId('file'), video = byId('video'), reset = byId('reset'), info = byId('info')
let url = ''
function clearPreview() {
  video.onloadedmetadata = video.onerror = null
  video.pause()
  video.removeAttribute('src')
  video.load()
  if (url) URL.revokeObjectURL(url)
  url = ''
  file.value = ''
  video.hidden = reset.hidden = true
  byId('monitor').classList.remove('ready')
  info.textContent = ''
  byId('status').textContent = 'No clip selected'
  byId('choose').textContent = 'Choose a video'
}
reset.addEventListener('click', () => { clearPreview(); file.focus() })
file.addEventListener('change', () => {
  const clip = file.files[0]
  if (!clip) return
  clearPreview()
  if (!clip.type.startsWith('video/')) {
    info.textContent = 'Choose a video file that your browser can play.'
    return
  }
  url = URL.createObjectURL(clip)
  const selection = url
  byId('status').textContent = 'Reading clip'
  reset.hidden = false
  video.onloadedmetadata = () => {
    if (url !== selection) return
    const {videoWidth: w, videoHeight: h, duration: d} = video
    if (!w || !h || !Number.isFinite(d)) return video.onerror()
    video.hidden = false
    byId('monitor').classList.add('ready')
    byId('status').textContent = w === h ? 'Square' : w > h ? 'Landscape' : 'Portrait'
    byId('choose').textContent = 'Choose another'
    info.textContent = [clip.name, w + ' × ' + h + ' px', d.toFixed(1) + ' s', (clip.size / 1000000).toFixed(2) + ' MB'].join(' · ')
  }
  video.onerror = () => {
    if (url !== selection) return
    clearPreview()
    info.textContent = 'This browser could not play the file. Try an MP4 encoded with H.264.'
  }
  video.src = url
})
window.addEventListener('pagehide', clearPreview)
