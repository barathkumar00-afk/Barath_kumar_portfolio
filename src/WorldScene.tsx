import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react'
import * as THREE from 'three'

export type LocationId =
  | 'about'
  | 'skills'
  | 'firevision'
  | 'brain-disease'
  | 'smart-queue'
  | 'education'
  | 'contact'

type Location = {
  id: LocationId
  label: string
  position: [number, number, number]
  kind: 'hub' | 'lab' | 'fire' | 'research' | 'queue' | 'education' | 'contact'
}

type WorldSceneProps = {
  lowQuality: boolean
  quietMode: boolean
  onInteract: (location: LocationId) => void
  onNearby: (location: LocationId | null) => void
}

const locations: Location[] = [
  { id: 'about', label: 'Arrival hub', position: [0, 0, 0], kind: 'hub' },
  { id: 'skills', label: 'AI field lab', position: [-10, 0, 4], kind: 'lab' },
  { id: 'firevision', label: 'FireVision AI', position: [-12, 0, -8], kind: 'fire' },
  { id: 'brain-disease', label: 'Brain Disease AI', position: [0, 0, -15], kind: 'research' },
  { id: 'smart-queue', label: 'Smart Queue', position: [12, 0, -8], kind: 'queue' },
  { id: 'education', label: 'Learning observatory', position: [10, 0, 4], kind: 'education' },
  { id: 'contact', label: 'Signal point', position: [3, 0, 13], kind: 'contact' },
]

const keyToControl: Record<string, string> = {
  w: 'forward', arrowup: 'forward',
  s: 'backward', arrowdown: 'backward',
  a: 'left', arrowleft: 'left',
  d: 'right', arrowright: 'right',
}

function makeMaterial(color: string, roughness = 0.82, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function box(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  position: [number, number, number],
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function makeLocationLabel(label: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 96
  const context = canvas.getContext('2d')
  if (!context) return null

  context.fillStyle = 'rgba(20, 27, 26, 0.92)'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = 'rgba(227, 231, 219, 0.22)'
  context.lineWidth = 2
  context.strokeRect(1, 1, canvas.width - 2, canvas.height - 2)
  context.fillStyle = '#e9e9df'
  context.font = '500 30px Arial, sans-serif'
  context.textBaseline = 'middle'
  context.fillText(label, 24, 49)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }))
  sprite.scale.set(1.5, 0.45, 1)
  return sprite
}

function addStation(scene: THREE.Scene, location: Location, palette: Record<string, THREE.Material>) {
  const group = new THREE.Group()
  group.position.set(location.position[0], 0, location.position[2])

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.55, 0.28, 12),
    palette.stone,
  )
  platform.position.y = 0.14
  platform.castShadow = true
  platform.receiveShadow = true
  group.add(platform)

  const trimRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.16, 0.045, 5, 28),
    palette.route,
  )
  trimRing.rotation.x = Math.PI / 2
  trimRing.position.y = 0.32
  group.add(trimRing)

  if (location.kind === 'hub') {
    const base = box(2.7, 0.38, 2.7, palette.concrete, [0, 0.5, 0])
    group.add(base)
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.7, 2.6, 8), palette.glass)
    core.position.set(0, 1.98, 0)
    core.castShadow = true
    group.add(core)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.94, 0.8, 8), palette.copper)
    cap.position.set(0, 3.68, 0)
    cap.castShadow = true
    group.add(cap)
  } else if (location.kind === 'lab') {
    group.add(box(3.2, 1.45, 2.65, palette.concrete, [0, 1.03, 0]))
    group.add(box(2.75, 1.02, 0.08, palette.glass, [0, 1.06, 1.36]))
    group.add(box(0.12, 1.14, 2.78, palette.trim, [-1.52, 1.07, 0]))
    group.add(box(0.12, 1.14, 2.78, palette.trim, [1.52, 1.07, 0]))
    group.add(box(3.55, 0.18, 3.0, palette.trim, [0, 1.88, 0]))
    group.add(box(1.0, 0.06, 0.68, palette.route, [-0.74, 2.03, -0.5]))
    group.add(box(1.0, 0.06, 0.68, palette.route, [0.74, 2.03, -0.5]))
    group.add(box(0.1, 1.45, 0.1, palette.trim, [-1.08, 2.66, -0.82]))
  } else if (location.kind === 'fire') {
    group.add(box(2.4, 1.22, 2.1, palette.concrete, [0, 0.91, 0]))
    group.add(box(1.35, 0.76, 1.35, palette.trim, [0, 1.84, -0.18]))
    group.add(box(0.13, 1.4, 0.13, palette.copper, [-0.78, 2.9, -0.1]))
    group.add(box(0.13, 1.4, 0.13, palette.copper, [0.78, 2.9, -0.1]))
    const sensor = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.46, 8), palette.glass)
    sensor.position.set(0, 3.82, -0.1)
    sensor.castShadow = true
    group.add(sensor)
    group.add(box(2.55, 0.12, 2.25, palette.trim, [0, 1.58, 0]))
  } else if (location.kind === 'research') {
    group.add(box(2.8, 0.48, 2.4, palette.concrete, [0, 0.58, 0]))
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      palette.glass,
    )
    dome.position.set(0, 0.82, 0)
    dome.castShadow = true
    group.add(dome)
    group.add(box(2.55, 0.12, 2.2, palette.trim, [0, 0.87, 0]))
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 1.5, 6), palette.copper)
    antenna.position.set(1.4, 1.14, -0.78)
    antenna.rotation.z = -0.38
    group.add(antenna)
  } else if (location.kind === 'queue') {
    group.add(box(3.1, 0.38, 2.25, palette.trim, [0, 0.54, 0]))
    group.add(box(2.8, 1.16, 1.7, palette.concrete, [0, 1.28, 0]))
    group.add(box(2.98, 0.16, 1.92, palette.copper, [0, 1.96, 0]))
    for (const x of [-0.86, 0, 0.86]) {
      group.add(box(0.09, 1.1, 0.08, palette.glass, [x, 1.28, 0.88]))
    }
    group.add(box(1.2, 0.38, 0.1, palette.trim, [0, 0.94, 0.9]))
  } else if (location.kind === 'education') {
    for (const x of [-0.95, -0.32, 0.32, 0.95]) {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.05, 8), palette.concrete)
      column.position.set(x, 1.34, 0)
      column.castShadow = true
      group.add(column)
    }
    group.add(box(2.4, 0.22, 1.2, palette.trim, [0, 2.42, 0]))
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.2, 8), palette.concrete)
    roof.position.set(0, 3.12, 0)
    roof.castShadow = true
    group.add(roof)
    const step = box(2.1, 0.12, 1.7, palette.trim, [0, 0.35, 0.58])
    group.add(step)
  } else {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 4.7, 8), palette.concrete)
    mast.position.set(0, 2.6, 0)
    mast.castShadow = true
    group.add(mast)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.075, 6, 18), palette.copper)
    ring.position.set(0, 4.1, 0)
    ring.rotation.x = Math.PI / 2
    group.add(ring)
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), palette.glass)
    beacon.position.set(0, 5.12, 0)
    group.add(beacon)
    for (let index = 0; index < 3; index += 1) {
      const brace = box(0.07, 1.1, 0.07, palette.trim, [0, 1.7 + index * 0.8, 0])
      brace.rotation.z = index % 2 === 0 ? 0.5 : -0.5
      group.add(brace)
    }
  }

  const label = makeLocationLabel(location.label)
  if (label && location.kind !== 'contact') {
    label.position.set(0, 4.55, 0)
    group.add(label)
  }
  scene.add(group)
}

function makeVehicle() {
  const vehicle = new THREE.Group()
  const bodyMaterial = makeMaterial('#d17a4f', 0.45, 0.12)
  const frameMaterial = makeMaterial('#313a36', 0.55, 0.24)
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: '#81b5a9',
    roughness: 0.28,
    metalness: 0.14,
    emissive: '#275347',
    emissiveIntensity: 0.22,
  })
  const headlightMaterial = new THREE.MeshStandardMaterial({
    color: '#f5e2a8',
    emissive: '#d3a85d',
    emissiveIntensity: 0.7,
    roughness: 0.3,
  })

  vehicle.add(box(1.15, 0.34, 1.95, bodyMaterial, [0, 0.66, 0]))
  vehicle.add(box(0.84, 0.42, 0.86, frameMaterial, [0, 1.0, -0.13]))
  vehicle.add(box(0.71, 0.28, 0.73, windowMaterial, [0, 1.02, -0.1]))
  vehicle.add(box(0.94, 0.14, 0.3, frameMaterial, [0, 0.48, 0.91]))

  const wheels: THREE.Mesh[] = []
  for (const x of [-0.63, 0.63]) {
    for (const z of [-0.62, 0.62]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 8), frameMaterial)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(x, 0.38, z)
      wheel.castShadow = true
      vehicle.add(wheel)
      wheels.push(wheel)
    }
  }

  for (const x of [-0.38, 0.38]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), headlightMaterial)
    lamp.position.set(x, 0.66, 1.0)
    vehicle.add(lamp)
  }

  vehicle.userData.wheels = wheels
  vehicle.position.set(0, 0, 3.2)
  vehicle.rotation.y = Math.PI
  return vehicle
}

export default function WorldScene({ lowQuality, quietMode, onInteract, onNearby }: WorldSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const vehicleRef = useRef<THREE.Group | null>(null)
  const controlsRef = useRef(new Set<string>())
  const nearbyRef = useRef<LocationId | null>(null)
  const callbacksRef = useRef({ onInteract, onNearby })
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 })
  const orbitRef = useRef({ yaw: 0, pitch: 0 })
  const [unavailable, setUnavailable] = useState(false)
  const [nearbyLocation, setNearbyLocation] = useState<LocationId | null>(null)

  callbacksRef.current = { onInteract, onNearby }

  const resetVehicle = useCallback(() => {
    const vehicle = vehicleRef.current
    if (!vehicle) return
    vehicle.position.set(0, 0, 3.2)
    vehicle.rotation.y = Math.PI
    controlsRef.current.clear()
    nearbyRef.current = null
    setNearbyLocation(null)
    callbacksRef.current.onNearby(null)
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    setUnavailable(false)
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !lowQuality, alpha: false, powerPreference: 'high-performance' })
    } catch {
      setUnavailable(true)
      return
    }

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#22332d')
    scene.fog = new THREE.FogExp2('#22332d', 0.014)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120)
    camera.position.set(0, 9, 17)
    cameraRef.current = camera

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowQuality ? 1 : 1.45))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    renderer.shadowMap.enabled = !lowQuality
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const palette = {
      stone: makeMaterial('#859083', 0.94),
      concrete: makeMaterial('#c1bba7', 0.84),
      trim: makeMaterial('#46544b', 0.7, 0.12),
      glass: new THREE.MeshStandardMaterial({
        color: '#6faaa0',
        roughness: 0.3,
        metalness: 0.14,
        emissive: '#193d37',
        emissiveIntensity: 0.28,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: '#ce8054',
        roughness: 0.58,
        metalness: 0.14,
        emissive: '#4c2418',
        emissiveIntensity: 0.08,
      }),
      route: new THREE.MeshStandardMaterial({
        color: '#df9060',
        roughness: 0.55,
        emissive: '#9b4e2c',
        emissiveIntensity: 0.32,
      }),
    }

    const water = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), makeMaterial('#29423c', 0.52, 0.16))
    water.rotation.x = -Math.PI / 2
    water.position.y = -1.38
    water.receiveShadow = true
    scene.add(water)

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(23, 26, 1.25, 64),
      makeMaterial('#34473a', 0.95),
    )
    island.position.y = -0.72
    island.receiveShadow = true
    island.castShadow = true
    scene.add(island)

    const ground = new THREE.Mesh(new THREE.CircleGeometry(22.8, 64), makeMaterial('#4a5b49', 0.96))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.075
    ground.receiveShadow = true
    scene.add(ground)

    const routePoints: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.025, 16),
      new THREE.Vector3(-4, 0.025, 10),
      new THREE.Vector3(-10, 0.025, 6),
      new THREE.Vector3(-14, 0.025, 0),
      new THREE.Vector3(-13, 0.025, -8),
      new THREE.Vector3(-7, 0.025, -14),
      new THREE.Vector3(0, 0.025, -17),
      new THREE.Vector3(7, 0.025, -14),
      new THREE.Vector3(13, 0.025, -8),
      new THREE.Vector3(14, 0.025, 0),
      new THREE.Vector3(10, 0.025, 6),
      new THREE.Vector3(5, 0.025, 11),
    ]
    const routeCurve = new THREE.CatmullRomCurve3(routePoints, true, 'catmullrom', 0.18)
    const road = new THREE.Mesh(
      new THREE.TubeGeometry(routeCurve, 220, 0.82, 8, true),
      makeMaterial('#202923', 0.96),
    )
    road.receiveShadow = true
    scene.add(road)

    const routeLine = new THREE.Mesh(
      new THREE.TubeGeometry(routeCurve, 220, 0.055, 5, true),
      palette.route,
    )
    routeLine.position.y = 0.12
    scene.add(routeLine)

    for (let index = 0; index < 16; index += 1) {
      const point = routeCurve.getPointAt(index / 16)
      const tangent = routeCurve.getTangentAt(index / 16)
      const lamp = new THREE.Group()
      lamp.position.set(point.x + tangent.z * 1.35, 0, point.z - tangent.x * 1.35)
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 1.45, 6), palette.trim)
      post.position.y = 0.73
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), palette.copper)
      light.position.y = 1.5
      lamp.add(post, light)
      scene.add(lamp)
    }

    for (const location of locations) addStation(scene, location, palette)

    const scatterGeometry = new THREE.DodecahedronGeometry(0.55, 0)
    const scatterMaterial = makeMaterial('#4d5a4b', 0.98)
    for (let index = 0; index < 26; index += 1) {
      const angle = index * 2.399
      const radius = 17 + (index % 4) * 1.1
      const rock = new THREE.Mesh(scatterGeometry, scatterMaterial)
      rock.position.set(Math.cos(angle) * radius, -0.08 + (index % 3) * 0.12, Math.sin(angle) * radius)
      rock.rotation.set(angle * 0.7, angle, angle * 0.3)
      rock.scale.set(0.65 + (index % 3) * 0.2, 0.48 + (index % 4) * 0.14, 0.7 + (index % 2) * 0.3)
      rock.receiveShadow = true
      scene.add(rock)
    }

    const vehicle = makeVehicle()
    scene.add(vehicle)
    vehicleRef.current = vehicle

    const ambient = new THREE.HemisphereLight('#d8e2d5', '#35443a', 2.1)
    scene.add(ambient)

    const moonlight = new THREE.DirectionalLight('#e2e4d7', lowQuality ? 1.8 : 2.8)
    moonlight.position.set(-11, 18, 12)
    moonlight.castShadow = !lowQuality
    moonlight.shadow.mapSize.set(1024, 1024)
    moonlight.shadow.camera.left = -26
    moonlight.shadow.camera.right = 26
    moonlight.shadow.camera.top = 26
    moonlight.shadow.camera.bottom = -26
    scene.add(moonlight)

    const warmLight = new THREE.PointLight('#df9a6f', 28, 22, 2)
    warmLight.position.set(-12, 4.2, -8)
    scene.add(warmLight)

    let previousTime = 0
    const desiredCameraPosition = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()
    const forward = new THREE.Vector3()
    const wheelMeshes = vehicle.userData.wheels as THREE.Mesh[]
    let lastNearby: LocationId | null = null

    const renderFrame = (time: number) => {
      if (document.hidden || !host.isConnected) return
      const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.045)
      previousTime = time

      if (!quietMode) {
        const controls = controlsRef.current
        const throttle = Number(controls.has('forward')) - Number(controls.has('backward'))
        const steering = Number(controls.has('right')) - Number(controls.has('left'))
        const moving = throttle !== 0
        const turnScale = moving ? Math.sign(throttle) : 0.38
        vehicle.rotation.y -= steering * turnScale * delta * 1.85
        forward.set(Math.sin(vehicle.rotation.y), 0, Math.cos(vehicle.rotation.y))
        vehicle.position.addScaledVector(forward, throttle * delta * 5.4)
        vehicle.position.x = THREE.MathUtils.clamp(vehicle.position.x, -20, 20)
        vehicle.position.z = THREE.MathUtils.clamp(vehicle.position.z, -20, 20)
        for (const wheel of wheelMeshes) {
          wheel.rotation.x += throttle * delta * 5.4
        }

        let closest: Location | null = null
        let closestDistance = 3.8
        for (const location of locations) {
          const distance = Math.hypot(
            location.position[0] - vehicle.position.x,
            location.position[2] - vehicle.position.z,
          )
          if (distance < closestDistance) {
            closest = location
            closestDistance = distance
          }
        }
        const nextNearby = closest?.id ?? null
        if (nextNearby !== lastNearby) {
          lastNearby = nextNearby
          nearbyRef.current = nextNearby
          setNearbyLocation(nextNearby)
          callbacksRef.current.onNearby(nextNearby)
        }

        const yaw = vehicle.rotation.y + orbitRef.current.yaw
        const pitch = orbitRef.current.pitch
        forward.set(Math.sin(yaw), 0, Math.cos(yaw))
        desiredCameraPosition.set(
          vehicle.position.x - forward.x * (13 + pitch * 1.6),
          8.2 + pitch * 2.2,
          vehicle.position.z - forward.z * (13 + pitch * 1.6),
        )
        camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-delta * 3.2))
        lookTarget.set(
          vehicle.position.x + forward.x * 2.1,
          1.45 + pitch * 0.25,
          vehicle.position.z + forward.z * 2.1,
        )
        camera.lookAt(lookTarget)
      }

      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }

    const resizeObserver = new ResizeObserver(() => renderFrame(performance.now()))
    resizeObserver.observe(host)

    if (quietMode) {
      camera.position.set(0, 25, 34)
      camera.lookAt(0, 0, 0)
      renderFrame(performance.now())
    } else {
      renderer.setAnimationLoop(renderFrame)
    }

    return () => {
      renderer.setAnimationLoop(null)
      resizeObserver.disconnect()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
          object.geometry?.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => {
            if (material instanceof THREE.SpriteMaterial) material.map?.dispose()
            material.dispose()
          })
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
      rendererRef.current = null
      sceneRef.current = null
      cameraRef.current = null
      vehicleRef.current = null
      controlsRef.current.clear()
    }
  }, [lowQuality, quietMode])

  const setControl = useCallback((control: string, pressed: boolean) => {
    if (pressed) controlsRef.current.add(control)
    else controlsRef.current.delete(control)
  }, [])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const control = keyToControl[event.key.toLowerCase()]
    if (control) {
      event.preventDefault()
      setControl(control, true)
      return
    }

    if ((event.key.toLowerCase() === 'e' || event.key === 'Enter') && nearbyRef.current) {
      event.preventDefault()
      callbacksRef.current.onInteract(nearbyRef.current)
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLDivElement>) {
    const control = keyToControl[event.key.toLowerCase()]
    if (control) setControl(control, false)
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (quietMode) return
    event.currentTarget.focus()
    dragRef.current = { active: true, lastX: event.clientX, lastY: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || quietMode) return
    const deltaX = event.clientX - dragRef.current.lastX
    const deltaY = event.clientY - dragRef.current.lastY
    dragRef.current.lastX = event.clientX
    dragRef.current.lastY = event.clientY
    orbitRef.current.yaw = THREE.MathUtils.clamp(orbitRef.current.yaw - deltaX * 0.004, -0.8, 0.8)
    orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + deltaY * 0.003, -0.35, 0.45)
  }

  function endPointer(event: React.PointerEvent<HTMLDivElement>) {
    dragRef.current.active = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const interactNearby = () => {
    if (nearbyLocation) callbacksRef.current.onInteract(nearbyLocation)
  }

  return (
    <div className={`world-stage${lowQuality ? ' is-low-quality' : ''}${quietMode ? ' is-quiet' : ''}`}>
      {!unavailable ? (
        <div
          aria-label="Interactive research campus. Focus this scene and use W A S D or arrow keys to drive. Press E to enter nearby locations."
          className="world-canvas"
          onBlur={() => controlsRef.current.clear()}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onPointerCancel={endPointer}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointer}
          ref={hostRef}
          role="application"
          tabIndex={0}
        />
      ) : (
        <div className="world-fallback">
          <h2>Explore Barath’s AI World</h2>
          <p>3D is unavailable here, but every section is still available below.</p>
          <div>
            {locations.map((location) => (
              <button key={location.id} type="button" onClick={() => onInteract(location.id)}>
                {location.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="world-coordinate" aria-hidden="true">AI FIELD STATION / CAMPUS 01</div>
      <div className="world-direction" aria-hidden="true">N</div>

      {!unavailable && !quietMode && (
        <>
          <div className="world-controls-guide">
            <span className="keycap">W</span><span className="keycap">A</span>
            <span className="keycap">S</span><span className="keycap">D</span>
            <span>or arrows to drive</span>
            <span className="guide-separator" />
            <span className="keycap">E</span><span>interact</span>
          </div>
          <div className="mobile-drive" aria-label="Vehicle movement controls">
            <button type="button" aria-label="Drive forward" onPointerDown={() => setControl('forward', true)} onPointerUp={() => setControl('forward', false)} onPointerLeave={() => setControl('forward', false)} onPointerCancel={() => setControl('forward', false)}><ArrowUp size={21} /></button>
            <button type="button" aria-label="Steer left" onPointerDown={() => setControl('left', true)} onPointerUp={() => setControl('left', false)} onPointerLeave={() => setControl('left', false)} onPointerCancel={() => setControl('left', false)}><ArrowLeft size={21} /></button>
            <button type="button" aria-label="Drive backward" onPointerDown={() => setControl('backward', true)} onPointerUp={() => setControl('backward', false)} onPointerLeave={() => setControl('backward', false)} onPointerCancel={() => setControl('backward', false)}><ArrowDown size={21} /></button>
            <button type="button" aria-label="Steer right" onPointerDown={() => setControl('right', true)} onPointerUp={() => setControl('right', false)} onPointerLeave={() => setControl('right', false)} onPointerCancel={() => setControl('right', false)}><ArrowRight size={21} /></button>
          </div>
        </>
      )}

      <div className="world-actions">
        {!quietMode && nearbyLocation && (
          <button className="world-interact" type="button" onClick={interactNearby}>
            Enter {locations.find((location) => location.id === nearbyLocation)?.label}
            <span className="keycap">E</span>
          </button>
        )}
        {!quietMode && (
          <button className="world-reset" type="button" onClick={resetVehicle} aria-label="Respawn at the arrival hub" title="Respawn">
            <RotateCcw size={17} />
          </button>
        )}
      </div>

      {quietMode && (
        <div className="quiet-note">Quiet view enabled · use the page navigation to explore</div>
      )}
    </div>
  )
}
