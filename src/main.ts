import { gradeHint, localName } from './gis7'
import './style.css'
import R from '@dimforge/rapier3d-compat'
import { Stage } from './scene'
import {
  clamp,
  D,
  height,
  loadMap,
  areas,
  path,
  tileAt,
  places,
  point,
  width,
} from './map'
import { quality, mapConfig as cfg, S } from './mapConfig'
import { Drive, keys, step } from './drive'
import { Car } from './car'
import { vehicles } from './bmw'
import { Sound, Effects, gear, revs } from './fx'
import { Traffic } from './traffic'
import { initSignals } from './signals'
import { clock } from './surface'
const el = (s: string) => document.getElementById(s)!
const select = (s: string) => el(s) as HTMLSelectElement
const map = (el('map') as HTMLCanvasElement).getContext('2d')!
function radar(d: Drive) {
  const c = map
  c.fillStyle = '#192532'
  c.fillRect(0, 0, 360, 360)
  c.save()
  c.translate(180, 180)
  c.rotate(Math.PI + d.a)
  c.scale(1.05, 1.05)
  c.translate(-d.x, -d.z)
  c.lineJoin = c.lineCap = 'round'
  const tiles = []
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const t = tileAt(d.x + i * D, d.z + j * D)
      tiles.push(t)
      areas(c, t[2], '#233e39')
      areas(c, t[3], '#216889')
      areas(c, t[4], '#4c5860')
      for (const b of t[1]) areas(c, [b[7]], b[8] ? '#a9967c' : '#56646d')
      for (const [type, , p] of t[6])
        if (type !== 4) {
          c.strokeStyle = '#676d63'
          c.lineWidth = type === 8 ? 5 : 1.4
          c.beginPath()
          path(c, p)
          c.stroke()
        }
    }
  for (const t of tiles)
    for (const r of t[0]) {
      if (r[0] < 0) continue
      c.lineWidth = width(r) * 1.25
      c.strokeStyle = r[0] >= 3 ? '#fbf6e8' : r[0] === 2 ? '#aab5bf' : '#62717a'
      c.beginPath()
      path(c, r[3])
      c.stroke()
    }
  c.restore()
  c.beginPath()
  c.moveTo(180, 155)
  c.lineTo(197, 199)
  c.lineTo(180, 191)
  c.lineTo(163, 199)
  c.closePath()
  c.strokeStyle = 'white'
  c.lineWidth = 5
  c.stroke()
  c.fillStyle = '#ff5026'
  c.fill()
  c.font = '900 22px sans-serif'
  c.textAlign = 'center'
  c.fillStyle = 'white'
  c.strokeStyle = '#1b2633'
  const x = 180 - Math.sin(d.a) * 150,
    y = 188 + Math.cos(d.a) * 150
  c.strokeText('N', x, y)
  c.fillText('N', x, y)
}
async function start() {
  await Promise.all([loadMap(), R.init()])
  initSignals()
  const stage = new Stage(),
    d = new Drive(),
    car = new Car(stage.scene, stage.camera),
    audio = new Sound(),
    fx = new Effects(stage.scene),
    traffic = new Traffic(stage.scene, d)
  let q =
      matchMedia('(pointer:coarse)').matches ||
      (navigator.hardwareConcurrency || 8) <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ??
        8) <= 4
        ? 0
        : 1,
    day = 0,
    snap = true,
    toastTime = 0,
    last = performance.now(),
    acc = 0,
    refresh = 0,
    statTime = 0,
    frameSum = 0,
    frameCount = 0,
    frameMs = 16
  const dialog = el('settings') as HTMLDialogElement
  const travel = select('travel'),
    view = select('view')
  const invert = select("invert")
  try { invert.value = localStorage.getItem("drift.cameraInvert") || "" } catch { /* Offline */ }
  invert.onchange = () => { try { localStorage.setItem("drift.cameraInvert", invert.value) } catch { /* Session only */ } }
  const configure = () => stage.configure(q, day)
  const garage = select('vehicle')
  vehicles.forEach((v, i) => garage.add(new Option(v, String(i))))
  garage.selectedIndex = 2
  car.select(2)
  garage.onchange = () => {
    car.select(garage.selectedIndex)
    ;(el('paint') as HTMLInputElement).value = [
      '#c4372d',
      '#dfdfdc',
      '#264c86',
      '#858b8e',
    ][garage.selectedIndex]
    snap = true
    toast(vehicles[garage.selectedIndex])
  }
  el('paint').oninput = (e) =>
    car.setColor((e.target as HTMLInputElement).value)
  configure()
  select('quality').selectedIndex = q
  select('day').selectedIndex = day
  // The actual driveable approach can be on the other side of a river or
  // behind a forest. Show a short establishing view, cancelled by any input.
  const overlooks: Record<string, number[]> = {
    'Gerdašių bažnyčia': [-5913, 6466, -5886, 6460, 5.7, 6.85],
    'Baltosios Ančios HE': [-11400, 3928, -11414, 3951, 5, 4.3],
    '„Ryto“ gimnazija': [-1114, -505, -1083, -505, 4.4, 4.58],
    'Liškiavos mokykla': [3329, -10880, 3344, -10854, 4.8, 5.11],
    'Švietimo centras': [382, 198, 401, 163, 4.9, 5.72],
    'Miškų urėdija': [1392, 769, 1380, 750, 3.31, 3.55],
    'Circle K · M. K. Čiurlionio g.': [889, 503, 875, 526, 4.65, 2.5],
  }
  let overlook: number[] | undefined,
    remaining = 0
  function arrive(i: number) {
    traffic.clear()
    d.travel(i)
    car.pitch = car.look = car.orbitHold = 0
    overlook = car.mode === 0 ? overlooks[places[i][0]] : undefined
    remaining = 5
    const target = places[i][3]
    if (target && car.mode === 0) {
      const aimX = i === 13 && stage.camera.aspect < 0.86 ? -131 : target[0]
      const dir = Math.atan2(aimX * S - d.x, target[1] * S - d.z)
      if (Math.cos(dir - d.a) < 0) d.reset(d.x, d.z, d.a + Math.PI)
      car.look = Math.atan2(Math.sin(dir - d.a), Math.cos(dir - d.a))
      car.pitch = target[2]
    }
  }
  let destination = 13
  arrive(destination)
  travel.add(new Option('Pasirinkti vietą…', ''))
  travel.options[0].disabled = true
  const radius = cfg.radius[cfg.activeZone]
  places.forEach(([name, lat, lon], i) => {
    if (Math.hypot(...point(lat, lon)) <= radius * S)
      travel.add(new Option(name, String(i)))
  })
  const bars = Array.from({ length: 24 }, () =>
    el('rpm').appendChild(document.createElement('i')),
  )
  function toast(s: string) {
    el('toast').textContent = s
    toastTime = 1.6
  }
  function camera(mode: number) {
    overlook = undefined
    car.mode = view.selectedIndex = mode
    car.look = car.pitch = 0
    snap = true
    toast(view.options[mode].text + (mode === 1 ? ' · Vilkite vaizdą' : ''))
  }
  function reset() {
    overlook = undefined
    d.reset()
    car.pitch = car.look = car.orbitHold = 0
    snap = true
    toast('Grįžta į kelią')
  }
  function pause() {
    if (dialog.open) {
      dialog.close()
      return
    }
    keys.clear()
    audio.update(d, true)
    el('info').textContent =
      radius / 1000 + ' km zona · mastelis ' + S + ' · ' + quality[q].name
    dialog.showModal()
  }
  dialog.onclose = () => {
    last = performance.now()
    acc = 0
  }
  el('menu').onclick = el('location').onclick = el('radar').onclick = pause
  el('resume').onclick = el('close').onclick = () => dialog.close()
  el('camera').onclick = () => camera((car.mode + 1) % 3)
  el('reset').onclick = reset
  function waves() {
    el('waves').setAttribute(
      'd',
      audio.muted || audio.volume === 0
        ? 'M17 9l5 6m0-6-5 6'
        : 'M16 8q4 4 0 8M19 5q7 7 0 14',
    )
  }
  el('audio').onclick = () => {
    audio.muted = !audio.muted
    waves()
  }
  el('volume').oninput = (e) => {
    audio.volume = Number((e.target as HTMLInputElement).value) / 100
    audio.muted = false
    waves()
  }
  select('adaptive').onchange = () => configure()
  select('traffic').onchange = () => {
    traffic.enabled = select('traffic').selectedIndex === 0
    if (!traffic.enabled) traffic.clear()
  }
  select('quality').onchange = () => {
    q = select('quality').selectedIndex
    stage.world.clear()
    configure()
    snap = true
    el('info').textContent = quality[q].name
  }
  select('day').onchange = () => {
    day = select('day').selectedIndex
    configure()
  }
  travel.onchange = () => {
    destination = Number(travel.value)
    arrive(destination)
    travel.selectedIndex = 0
    snap = true
    toast(places[destination][0])
    dialog.close()
  }
  view.onchange = () => camera(view.selectedIndex)
  window.onresize = configure
  window.onkeydown = (e) => {
    if (dialog.open) return
    if (e.code === 'Space' && document.activeElement?.tagName === 'BUTTON')
      (document.activeElement as HTMLElement).blur()
    if (
      ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
        e.code,
      )
    )
      e.preventDefault()
    if (e.repeat) return
    audio.start()
    keys.add(e.code)
    if (e.code === 'KeyC') camera((car.mode + 1) % 3)
    if (e.code === 'KeyR') reset()
    if (e.code === 'Escape') {
      e.preventDefault()
      pause()
    }
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onpointerdown = () => audio.start()
  window.onblur = () => {
    keys.clear()
    document
      .querySelectorAll('.active')
      .forEach((b) => b.classList.remove('active'))
  }
  document.onvisibilitychange = () => {
    if (document.hidden) {
      keys.clear()
      audio.update(d, true)
    }
    last = performance.now()
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-code]')) {
    const code = b.dataset.code!
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      keys.add(code)
      b.classList.add('active')
    }
    b.onlostpointercapture =
      b.onpointerup =
      b.onpointercancel =
        () => {
          keys.delete(code)
          b.classList.remove('active')
        }
  }
  const surface = stage.renderer.domElement
  let px = 0,
    py = 0
  surface.onpointerdown = (e) => {
    overlook = undefined
    surface.setPointerCapture(e.pointerId)
    px = e.clientX
    py = e.clientY
  }
  surface.onpointermove = (e) => {
    if (!surface.hasPointerCapture(e.pointerId) || car.mode === 2) return
    car.orbitHold = Infinity
    car.look += (e.clientX - px) * (invert.value.includes("x") ? -0.005 : 0.005)
    car.pitch = clamp(
      car.pitch + (e.clientY - py) * (invert.value.includes("y") ? -0.004 : 0.004),
      car.mode === 0 ? -0.56 : -1,
      car.mode === 0 ? 0.37 : 1,
    )
    px = e.clientX
    py = e.clientY
  }
  surface.onlostpointercapture = () => {
    car.orbitHold = 2.8
  }
  document.oncontextmenu = (e) => e.preventDefault()
  function frame(now: number) {
    const elapsed = Math.max(0, now - last)
    const dt = clamp(elapsed / 1000, 0, 0.1)
    last = now
    if (!dialog.open && !document.hidden) {
      acc += dt
      while (acc >= step) {
        traffic.tick(q)
        d.tick()
        acc -= step
      }
      clock.value += dt
      stage.world.update(d.x, d.z, q, day === 2, snap)
      traffic.render()
      stage.world.signalUpdate(traffic.time)
      car.update(d, dt, day === 2, snap)
      if (overlook) {
        remaining -= dt
        if (remaining <= 0 || keys.size || Math.abs(d.forward) > 0.4)
          overlook = undefined
        else {
          const [a, b, x, z, eye, target] = overlook
          const pad = height(x * S, z * S)
          stage.camera.position.set(
            a * S,
            Math.max(pad + eye, height(a * S, b * S) + 2),
            b * S,
          )
          stage.camera.lookAt(x * S, pad + target, z * S)
        }
      }
      fx.update(d, dt, q)
      audio.update(d, false)
      stage.draw(d.x, height(d.x, d.z), d.z)
      frameSum += elapsed
      frameCount++
      statTime += elapsed / 1000
      if (statTime >= 2.2 && !snap) {
        frameMs = frameSum / Math.max(1, frameCount)
        if (select('adaptive').selectedIndex === 0) stage.adapt(frameMs, q)
        const info = stage.renderer.info.render
        el('perf').textContent =
          Math.round(1000 / Math.max(1, frameMs)) +
          ' FPS · ' +
          stage.pixelRatio.toFixed(2) +
          '× · ' +
          traffic.agents.length +
          ' auto'
        ;(window as any).__driftStats = {
          fps: 1000 / Math.max(1, frameMs),
          calls: info.calls,
          triangles: info.triangles,
          dpr: stage.pixelRatio,
          traffic: traffic.agents.length,
          trafficEdges: traffic.graph.edges.length,
        }
        frameSum = statTime = frameCount = 0
      }
      if ((refresh -= dt) <= 0 || snap) {
        refresh = q === 0 ? 0.12 : 0.065
        radar(d)
        el('street').textContent =
          d.current.road[2] ||
          localName(d.x, d.z) ||
          (d.current.road[0] === 4
            ? 'Žiedinė sankryža'
            : d.current.on
              ? 'Vietinis kelias'
              : 'Bekelė')
        if (d.current.on)
          el('street').textContent += gradeHint(d.current.road, d.x, d.z, d.a)
        el('speed').textContent = String(Math.round(d.speed * 3.6)).padStart(
          3,
          '0',
        )
        el('pts').textContent = Math.floor(d.score).toLocaleString('lt')
        el('combo').textContent = '×' + d.combo.toFixed(1)
        el('angle').textContent =
          Math.round((Math.abs(d.slip) * 180) / Math.PI) + '°'
        el('gear').textContent = gear(d)
        el('time').style.width = Math.max(0, (d.timer / 1.65) * 100) + '%'
        bars.forEach((b, i) =>
          b.classList.toggle('lit', i < revs(d) * bars.length),
        )
      }
      if ((toastTime -= dt) <= 0)
        el('toast').textContent = d.drift ? 'DRIFT' : ''
      snap = false
    }
    requestAnimationFrame(frame)
  }
  frame(performance.now())
  el('load').remove()
}
start().catch((e) => {
  console.error(e)
  el('load').textContent =
    'Nepavyko paleisti. Patikrinkite WebGL 2 ir žemėlapio failus. ' + String(e)
})
