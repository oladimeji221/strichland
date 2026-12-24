// Home hero: a real-time 3D scales of justice in polished brass on a dark green marble plinth,
// lit from above with a soft beam of light and drifting dust. The beam follows the pointer on a
// spring, the pans swing on their chains with inertia, and the scale settles in the client's favour.
// Everything is modelled in code (lathe-turned parts, instanced chain links, procedural marble).
// three.js is loaded on demand so it never delays the first paint.

// intro: rise + camera dolly on start (skipped when a still of the scale is already on screen).
// atmosphere: light cone and dust (left out when rendering the transparent still).
export async function createJusticeScene(host, { reduce = false, intro: withIntro = true, atmosphere = true, onFrame } = {}) {
  const THREE = await import('three')
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
  const V = (x, y) => new THREE.Vector2(x, y)

  // ── renderer / camera ──────────────────────────────────────────────────────
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  const lowEnd = small && (navigator.hardwareConcurrency || 4) <= 4
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  let dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1.25 : 1.5)
  renderer.setPixelRatio(dpr)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = !lowEnd
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  const LOOK = new THREE.Vector3(0, 2.25, 0)
  const CAM = new THREE.Vector3(0, 2.9, 13.6)

  // ── materials ──────────────────────────────────────────────────────────────
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xd9b872, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 1.15 })
  const brassDark = new THREE.MeshPhysicalMaterial({ color: 0xa88a4a, metalness: 1, roughness: 0.32, envMapIntensity: 0.9 })
  const bowlMat = brass.clone()
  bowlMat.side = THREE.DoubleSide

  // procedural dark-green marble with pale and gold veins
  const marbleTex = (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 1024
    const g = c.getContext('2d')
    const grd = g.createLinearGradient(0, 0, 1024, 1024)
    grd.addColorStop(0, '#0b2a21'); grd.addColorStop(0.5, '#0f3328'); grd.addColorStop(1, '#08201a')
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 900; i++) { // cloudy depth
      g.fillStyle = `rgba(${Math.random() > 0.5 ? '40,110,85' : '4,18,14'},${Math.random() * 0.05})`
      g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 1024, 10 + Math.random() * 60, 0, 7); g.fill()
    }
    const vein = (color, width, n) => {
      for (let v = 0; v < n; v++) {
        let x = Math.random() * 1024, y = Math.random() * 1024
        let a = Math.random() * Math.PI * 2
        g.strokeStyle = color; g.lineWidth = width * (0.4 + Math.random()); g.beginPath(); g.moveTo(x, y)
        for (let s = 0; s < 90; s++) { a += (Math.random() - 0.5) * 0.6; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y) }
        g.stroke()
      }
    }
    vein('rgba(170,214,190,0.22)', 1.6, 26)
    vein('rgba(220,196,130,0.28)', 0.9, 14)
    vein('rgba(255,255,255,0.08)', 4, 10)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
    return t
  })()
  const marble = new THREE.MeshPhysicalMaterial({ map: marbleTex, color: 0x557a6b, roughness: 0.38, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.14, envMapIntensity: 0.18 })

  const lathe = (pts, mat, seg = 64) => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => V(r, y)), seg), mat)
    m.castShadow = m.receiveShadow = true
    return m
  }

  // ── the scale ──────────────────────────────────────────────────────────────
  const rig = new THREE.Group() // whole object (intro rise + slow turn)
  scene.add(rig)

  // plinth: stepped marble drum with brass inlay rings
  rig.add(lathe([[0, 0], [1.42, 0], [1.42, 0.1], [1.36, 0.14], [1.36, 0.3], [1.3, 0.34], [1.08, 0.36], [1.08, 0.5], [1.0, 0.54], [0.66, 0.6], [0, 0.6]], marble))
  for (const [r, y] of [[1.365, 0.162], [1.365, 0.286], [1.085, 0.43]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 12, 128), brass)
    ring.rotation.x = Math.PI / 2; ring.position.y = y
    rig.add(ring)
  }
  // the firm's name engraved in gold around the front of the lower drum
  const nameTex = await (async () => {
    try { await document.fonts.load('500 100px Jost') } catch {}
    const c = document.createElement('canvas')
    c.width = 2048; c.height = 128
    const g = c.getContext('2d')
    g.font = '500 100px Jost, "Plus Jakarta Sans", sans-serif'
    g.textBaseline = 'middle'
    g.fillStyle = '#fff'
    const word = 'STRICHLAND', track = 0.5 // extra space between letters, in ems
    const widths = [...word].map((ch) => g.measureText(ch).width)
    const total = widths.reduce((a, b) => a + b, 0) + track * 100 * (word.length - 1)
    let x = (c.width - total) / 2
    ;[...word].forEach((ch, i) => { g.fillText(ch, x, 68); x += widths[i] + track * 100 })
    // small diamonds either side of the name
    for (const dx of [-1, 1]) {
      const cx = c.width / 2 + dx * (total / 2 + 80)
      g.beginPath(); g.moveTo(cx, 46); g.lineTo(cx + 15, 64); g.lineTo(cx, 82); g.lineTo(cx - 15, 64); g.closePath(); g.fill()
    }
    const t = new THREE.CanvasTexture(c)
    t.anisotropy = 8
    return t
  })()
  const nameMat = new THREE.MeshPhysicalMaterial({ map: nameTex, color: 0xf3d58f, metalness: 0.85, roughness: 0.28, clearcoat: 0.6, envMapIntensity: 1.6, emissive: 0x6b5220, emissiveIntensity: 0.55, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2 })
  const NAME_ARC = 1.25 // radians of the drum the name covers, centred toward the camera
  const name = new THREE.Mesh(new THREE.CylinderGeometry(1.3625, 1.3625, 0.112, 96, 1, true, 0.34 - NAME_ARC / 2, NAME_ARC), nameMat)
  name.position.y = 0.224
  rig.add(name)

  // collar, column, capital
  rig.add(lathe([[0, 0.6], [0.48, 0.6], [0.48, 0.66], [0.4, 0.7], [0.32, 0.78], [0.2, 0.84], [0, 0.84]], brass))
  rig.add(lathe([[0, 0.84], [0.135, 0.84], [0.125, 0.92], [0.155, 0.98], [0.11, 1.06], [0.096, 1.6], [0.082, 3.42], [0.105, 3.5], [0.082, 3.58], [0.12, 3.68], [0.13, 3.74], [0.07, 3.84], [0, 3.86]], brass))
  // fluting highlights on the shaft
  for (let i = 0; i < 12; i++) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 2.3, 6), brassDark)
    const a = (i / 12) * Math.PI * 2
    f.position.set(Math.cos(a) * 0.088, 2.3, Math.sin(a) * 0.088)
    rig.add(f)
  }
  const PIVOT_Y = 3.98
  // finial
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 32, 24), brass); knob.position.y = 4.16; rig.add(knob)
  const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brass); spire.scale.set(0.8, 2.1, 0.8); spire.position.y = 4.44; rig.add(spire)

  // beam (rotates about the pivot)
  const beam = new THREE.Group(); beam.position.y = PIVOT_Y; rig.add(beam)
  const ARM = 2.05
  const beamCurve = new THREE.CatmullRomCurve3([[-ARM, -0.05], [-1.2, 0.04], [0, 0.1], [1.2, 0.04], [ARM, -0.05]].map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const beamMesh = new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 80, 0.042, 16, false), brass); beamMesh.castShadow = true; beam.add(beamMesh)
  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), brass); cap.position.set(s * ARM, -0.05, 0); beam.add(cap)
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 48), brass); hub.rotation.x = Math.PI / 2; beam.add(hub)
  const hubGem = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), new THREE.MeshStandardMaterial({ color: 0x5fbb62, metalness: 0.2, roughness: 0.15, emissive: 0x1f9d78, emissiveIntensity: 0.6 }))
  hubGem.position.z = 0.09; beam.add(hubGem)

  // pans: hook, three chains of real links, shallow bowl with rolled rim
  const DROP = 1.72, RIM_R = 0.66
  const linkGeo = new THREE.TorusGeometry(0.03, 0.008, 8, 20)
  const makePan = () => {
    const g = new THREE.Group()
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 10, 28), brass); hook.position.y = -0.06; g.add(hook)
    const ringTop = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), brass); ringTop.position.y = -0.13; g.add(ringTop)
    const top = new THREE.Vector3(0, -0.15, 0)
    const ends = [0, 1, 2].map((i) => { const a = Math.PI / 2 + (i * Math.PI * 2) / 3; return new THREE.Vector3(Math.cos(a) * (RIM_R - 0.02), -DROP, Math.sin(a) * (RIM_R - 0.02)) })
    const step = 0.052
    const count = ends.reduce((n, e) => n + Math.floor(e.distanceTo(top) / step), 0)
    const links = new THREE.InstancedMesh(linkGeo, brass, count)
    links.castShadow = true
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qTwist = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)
    let k = 0
    for (const e of ends) {
      const dir = e.clone().sub(top), len = dir.length(); dir.normalize()
      q.setFromUnitVectors(up, dir)
      const n = Math.floor(len / step)
      for (let i = 0; i < n; i++) {
        qTwist.setFromAxisAngle(dir, i % 2 ? Math.PI / 2 : 0)
        const p = top.clone().addScaledVector(dir, (i + 0.5) * step)
        m.compose(p, qTwist.clone().multiply(q), new THREE.Vector3(1, 1.7, 1))
        links.setMatrixAt(k++, m)
      }
    }
    g.add(links)
    const bowl = lathe([[0, -DROP - 0.24], [0.22, -DROP - 0.23], [0.42, -DROP - 0.18], [0.56, -DROP - 0.1], [0.64, -DROP - 0.03], [RIM_R, -DROP]], bowlMat, 80)
    g.add(bowl)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(RIM_R, 0.02, 12, 96), brass); rim.rotation.x = Math.PI / 2; rim.position.y = -DROP; g.add(rim)
    rig.add(g)
    return g
  }
  const panL = makePan(), panR = makePan()

  // floor: soft contact shadow only (the page background shows through)
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: 0.55 }))
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true
  rig.add(floor)

  // ── light ──────────────────────────────────────────────────────────────────
  scene.add(new THREE.HemisphereLight(0xcfe8d8, 0x06110e, 0.35))
  const key = new THREE.DirectionalLight(0xfff0d6, 2.4)
  key.position.set(2.5, 9, 4.5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 6, bottom: -2, near: 1, far: 20 })
  key.shadow.radius = 6
  key.shadow.bias = -0.0004
  scene.add(key)
  const rimLime = new THREE.PointLight(0xa8d03e, 42, 14, 1.6); rimLime.position.set(-3.4, 4.2, -2.6); scene.add(rimLime)
  const rimGreen = new THREE.PointLight(0x1f9d78, 50, 14, 1.6); rimGreen.position.set(3.6, 2.2, -2.2); scene.add(rimGreen)
  const fill = new THREE.PointLight(0xffffff, 8, 16, 2); fill.position.set(-2, 1.5, 6); scene.add(fill)

  // beam of light from above
  const coneMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(0xd8f0b0) }, uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uAlpha; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge=pow(abs(dot(vN,vV)),2.2); float fade=smoothstep(0.0,0.55,vUv.y)*smoothstep(1.0,0.75,vUv.y); gl_FragColor=vec4(uColor, edge*fade*uAlpha); }',
  })
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 2.5, 8.5, 64, 1, true), coneMat)
  cone.position.y = 4.6
  if (atmosphere) scene.add(cone)

  // drifting dust in the light
  const DUST = lowEnd ? 120 : 260
  const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST)
  for (let i = 0; i < DUST; i++) {
    const r = Math.sqrt(Math.random()) * 2.3, a = Math.random() * Math.PI * 2
    dustPos.set([Math.cos(a) * r, Math.random() * 7.5, Math.sin(a) * r], i * 3)
    dustSeed[i] = Math.random() * 100
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })()
  const dustMat = new THREE.PointsMaterial({ size: 0.05, map: dot, color: 0xe9dca8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  const dust = new THREE.Points(dustGeo, dustMat)
  if (atmosphere) scene.add(dust)

  // ── physics & interaction ──────────────────────────────────────────────────
  let theta = withIntro ? 0 : 0.12, vel = 0, phi = 0, phiV = 0, tip = 0.12
  let pointer = null, px = 0, py = 0, sx = 0, sy = 0, scrollP = 0, sp = 0
  let intro = reduce || !withIntro ? 1 : 0
  const endL = new THREE.Vector3(), endR = new THREE.Vector3(), tmp = new THREE.Vector3()

  const pose = () => {
    beam.rotation.z = -theta
    const c = Math.cos(theta), s = Math.sin(theta)
    const ey = PIVOT_Y - 0.05 * c
    panL.position.set(-ARM * c, ey + ARM * s, 0)
    panR.position.set(ARM * c, ey - ARM * s, 0)
    panL.rotation.z = panR.rotation.z = phi
  }

  const W = { w: 1, h: 1 }
  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1
    W.w = w; W.h = h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // keep the whole scale in frame on tall/narrow stages
    camera.fov = w / h < 0.85 ? 38 : 30
    camera.updateProjectionMatrix()
    // reduced motion draws on demand only: redraw after a resize, which clears the canvas
    if (reduce && drawOnce) drawOnce()
  }
  let drawOnce = null
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(host)

  // project a point under each pan to the stage, for the HTML labels
  const toScreen = (obj) => {
    tmp.set(0, -DROP - 0.62, 0)
    obj.localToWorld(tmp)
    tmp.project(camera)
    return { x: (tmp.x * 0.5 + 0.5) * W.w, y: (-tmp.y * 0.5 + 0.5) * W.h }
  }

  // adaptive quality: if the device can't hold ~35 fps, lower resolution, then drop shadows
  let samples = [], prev = 0, level = 0
  const adapt = (now) => {
    if (prev) samples.push(now - prev)
    prev = now
    if (samples.length < 40) return
    samples.sort((a, b) => a - b)
    const median = samples[samples.length >> 1]
    samples = []
    if (median > 28 && level < 3) {
      level++
      if (level === 1) dpr = Math.min(dpr, 1)
      if (level === 2) { renderer.shadowMap.enabled = false; scene.traverse((o) => o.material && [].concat(o.material).forEach((m) => (m.needsUpdate = true))) }
      if (level === 3) dpr = 0.75
      renderer.setPixelRatio(dpr)
      resize()
    }
  }

  const ease = (t) => 1 - Math.pow(1 - t, 4)
  let last = performance.now(), running = true, raf = 0, t0 = performance.now()

  const render = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const t = (now - t0) / 1000
    if (!reduce) intro = Math.min(1, intro + dt / 2.6)
    const e = ease(intro)

    // spring toward the pointer (or toward the client's side, with a gentle idle sway)
    const target = (pointer ?? tip + Math.sin(t * 0.6) * 0.012) + sp * 0.1
    if (!reduce) {
      vel = (vel + (target - theta) * 2.1 * dt * 60 * 0.017) * Math.pow(0.9, dt * 60)
      theta += vel * dt * 60
      phiV += (-phi * 0.03 - vel * 0.28) * dt * 60
      phiV *= Math.pow(0.94, dt * 60)
      phi += phiV * dt * 60
    } else theta = tip
    pose()

    // camera parallax and slow turn of the object
    sx += (px - sx) * Math.min(1, dt * 3); sy += (py - sy) * Math.min(1, dt * 3)
    rig.rotation.y = (reduce ? -0.18 : Math.sin(t * 0.18) * 0.22 - 0.18) + sx * 0.35
    rig.position.y = (1 - e) * -0.9
    // scroll: the camera circles round and rises a little as the hero leaves the screen
    sp = reduce ? scrollP : sp + (scrollP - sp) * Math.min(1, dt * 6)
    const orbitA = sp * 0.85, dist = CAM.z - (1 - e) * 2.2 - sp * 1.2
    camera.position.set(CAM.x + sx * 0.7 + Math.sin(orbitA) * dist, CAM.y + sy * 0.4 + (1 - e) * -0.6 + sp * 1.6, Math.cos(orbitA) * dist)
    camera.lookAt(LOOK)
    // the key light follows the pointer, so reflections slide across the brass
    key.position.set(2.5 + sx * 4.5, 9 - sy * 1.5, 4.5 + Math.abs(sx) * -1.5)
    fill.position.set(-2 - sx * 2.5, 1.5 + sy, 6)

    coneMat.uniforms.uAlpha.value = 0.16 * e
    dustMat.opacity = 0.8 * e
    if (!reduce) {
      const p = dustGeo.attributes.position
      for (let i = 0; i < DUST; i++) {
        let y = p.getY(i) + dt * (0.08 + (dustSeed[i] % 1) * 0.12)
        if (y > 7.5) y = 0.2
        p.setY(i, y)
        p.setX(i, p.getX(i) + Math.sin(t * 0.4 + dustSeed[i]) * dt * 0.04)
      }
      p.needsUpdate = true
    }

    renderer.render(scene, camera)
    adapt(now)
    onFrame?.({ left: toScreen(panL), right: toScreen(panR), intro: e })
  }

  // compile shaders off the main thread where supported, so the page never freezes
  pose(); camera.position.copy(CAM); camera.lookAt(LOOK)
  try { await renderer.compileAsync(scene, camera) } catch {}
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    if (running) render(now)
  }
  if (reduce) { drawOnce = () => { render(performance.now()); render(performance.now()) }; drawOnce() } else raf = requestAnimationFrame(loop)

  return {
    /** -1 … 1 across the stage; null to let the scale settle. */
    setPointer(x, y) {
      if (x === null) { pointer = null; px = 0; py = 0; return }
      pointer = Math.max(-0.3, Math.min(0.3, x * 0.34)); px = x; py = y
    },
    /** Balance (0) or tip toward the outcome side (0.12). */
    setTip(v) { tip = v },
    /** 0 … 1 as the hero scrolls away: the scale tips home and the camera circles. */
    setScroll(v) { if (!reduce) scrollP = Math.max(0, Math.min(1, v)) },
    setRunning(v) { running = v; last = performance.now() },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose() }) })
      envTex.dispose(); pmrem.dispose(); marbleTex.dispose(); nameTex.dispose(); dot.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
