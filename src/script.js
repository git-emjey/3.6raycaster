import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'


/**
 * Base
 */
// Debug
const gui = new dat.GUI()


// Canvas
const canvas = document.querySelector('canvas.webgl')


// Scene
const scene = new THREE.Scene()


/**
 * Floor
 */
const floor = new THREE.Mesh(
    new THREE.CircleGeometry(5, 64),
    new THREE.MeshStandardMaterial({
        color: '#444444',
        metalness: 0,
        roughness: 0.5
    })
)
floor.receiveShadow = true
floor.rotation.x = -Math.PI * 0.5
scene.add(floor)


// Fox
const draco_loader = new DRACOLoader()
draco_loader.setDecoderPath('/3.6raycaster/draco/')

const gltf_loader = new GLTFLoader()
gltf_loader.setDRACOLoader(draco_loader)

let animation_mixer = null
let fox_scene_ref = null
let fox_jump_height = 0.5
let fox_jump_speed = 3

let fox_materials_ref = []
let fox_color_settings = { color: '#ffffff' }
let fox_scale_settings = { size: 0.05 }
let fox_jump_settings = { height: fox_jump_height }

gltf_loader.load(
    '/3.6raycaster/models/Fox/glTF/Fox.gltf',
    (gltf) => {
        const fox_scene = gltf.scene
        fox_scene.scale.set(fox_scale_settings.size, fox_scale_settings.size, fox_scale_settings.size)
        fox_scene.position.set(0, 0, 0)
        scene.add(fox_scene)

        animation_mixer = new THREE.AnimationMixer(fox_scene)
        const fox_action = animation_mixer.clipAction(gltf.animations[0])
        fox_action.play()

        fox_scene_ref = fox_scene

        fox_scene.traverse((child) => {
            if (child.isMesh && child.material) {
                fox_materials_ref.push(child.material)
            }
        })

        gui.addColor(fox_color_settings, 'color')
            .name('Fox Color')
            .onChange(() => {
                fox_materials_ref.forEach(mat => {
                    if (mat.color) mat.color.set(fox_color_settings.color)
                })
            })

        gui.add(fox_scale_settings, 'size')
            .min(0.01)
            .max(0.2)
            .step(0.005)
            .name('Fox Size')
            .onChange(() => {
                fox_scene_ref.scale.set(
                    fox_scale_settings.size,
                    fox_scale_settings.size,
                    fox_scale_settings.size
                )
            })

        gui.add(fox_jump_settings, 'height')
            .min(0.1)
            .max(2)
            .step(0.05)
            .name('Jump Height')
            .onChange(() => {
                fox_jump_height = fox_jump_settings.height
            })
    }
)


/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(1024, 1024)
directionalLight.shadow.camera.far = 15
directionalLight.shadow.camera.left = -7
directionalLight.shadow.camera.top = 7
directionalLight.shadow.camera.right = 7
directionalLight.shadow.camera.bottom = -7
directionalLight.position.set(5, 5, 5)
scene.add(directionalLight)


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})


/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(2, 2, 2)
scene.add(camera)


// Controls
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 0.75, 0)
controls.enableDamping = true


/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))


/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0

const tick = () => {
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    controls.update()

    if (animation_mixer !== null) animation_mixer.update(deltaTime)

    if (fox_scene_ref !== null) {
        fox_scene_ref.position.y = Math.abs(Math.sin(elapsedTime * fox_jump_speed)) * fox_jump_height
    }

    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}
tick()
