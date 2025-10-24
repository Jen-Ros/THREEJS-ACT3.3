import * as THREE from 'three'
import * as dat from 'lil-gui'
import gsap from 'gsap'

/**
 * Debug
 */
const gui = new dat.GUI()

const parameters = {
    particleCount: 200,
    particleSize: 0.03,
    particleColor: '#ffffff'
}


/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Test cube
 
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: '#ff0000' })
)
scene.add(cube)
*/


// Texture
const textureLoader = new THREE.TextureLoader()
const gradientTexture = textureLoader.load('textures/gradients/3.jpg')
gradientTexture.magFilter = THREE.NearestFilter


/**
* Objects
*/
// Materials (each with unique color)
const darkBlueMaterial = new THREE.MeshToonMaterial({
    color: '#d6b26f',
    gradientMap: gradientTexture
})

const darkVioletMaterial = new THREE.MeshToonMaterial({
    color: '#3d0066', // dark violet
    gradientMap: gradientTexture
})

const emeraldGreenMaterial = new THREE.MeshToonMaterial({
    color: '#491b1b', // emerald green
    gradientMap: gradientTexture
})

// Meshes
const mesh1 = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.4, 16, 60),
    darkBlueMaterial
)
const mesh2 = new THREE.Mesh(
    new THREE.ConeGeometry(1, 2, 32),
    darkVioletMaterial
)
const mesh3 = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.35, 100, 16),
    emeraldGreenMaterial
)
scene.add(mesh1, mesh2, mesh3)

const objectsDistance = 4
const sectionMeshes = [ mesh1, mesh2, mesh3 ]

mesh1.position.x = 2
mesh2.position.x = - 2
mesh3.position.x = 2
mesh1.position.y = - objectsDistance * 0
mesh2.position.y = - objectsDistance * 1
mesh3.position.y = - objectsDistance * 2


// Object colors GUI
gui.addColor(parameters, 'particleColor')
    .name('Particles Color')
    .onChange(() => {
        if (particlesMaterial) {
            particlesMaterial.color.set(parameters.particleColor)
        }
    })
    
gui.add(parameters, 'particleCount', 50, 1000, 50).name('Particle Count').onFinishChange(generateParticles)
gui.add(parameters, 'particleSize', 0.01, 0.1, 0.01).name('Particle Size').onChange(updateParticleSize)

/**
 * Particles
 */
let particlesGeometry = null
let particlesMaterial = null
let particles = null

function generateParticles() {
    // Remove old particles if they exist
    if (particles !== null) {
        particlesGeometry.dispose()
        particlesMaterial.dispose()
        scene.remove(particles)
    }

    const particlesCount = parameters.particleCount
    const positions = new Float32Array(particlesCount * 3)

    for (let i = 0; i < particlesCount; i++) {
        positions[i * 3 + 0] = (Math.random() - 0.5) * 10
        positions[i * 3 + 1] = -Math.random() * objectsDistance * sectionMeshes.length
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10
    }

    particlesGeometry = new THREE.BufferGeometry()
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    particlesMaterial = new THREE.PointsMaterial({
        color: parameters.particleColor,
        sizeAttenuation: true,
        size: parameters.particleSize
    })

    particles = new THREE.Points(particlesGeometry, particlesMaterial)
    scene.add(particles)
}

function updateParticleSize() {
    if (particlesMaterial) {
        particlesMaterial.size = parameters.particleSize
    }
}

// Initial particles
generateParticles()


//GUI CONTROLS
gui.addColor(darkBlueMaterial, 'color').name('Torus Color')
gui.addColor(darkVioletMaterial, 'color').name('Cone Color')
gui.addColor(emeraldGreenMaterial, 'color').name('TorusKnot Color')

/**
* Cursor
*/
const cursor = {}
cursor.x = 0
cursor.y = 0

window.addEventListener('mousemove', (event) =>
{
cursor.x = event.clientX / sizes.width - 0.5
cursor.y = event.clientY / sizes.height - 0.5
console.log(cursor)
})



/**
* Lights
*/
const directionalLight = new THREE.DirectionalLight('#ffffff', 1)
directionalLight.position.set(1, 1, 0)
scene.add(directionalLight)


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})


/**
* Scroll
*/
let scrollY = window.scrollY
let currentSection = 0

window.addEventListener('scroll', () =>
{
scrollY = window.scrollY
const newSection = Math.round(scrollY / sizes.height)

    if(newSection != currentSection)
        {
        currentSection = newSection
        console.log('changed', currentSection)
        }

        gsap.to(
        sectionMeshes[currentSection].rotation,
        {
        duration: 1.5,
        ease: 'power2.inOut',
        x: '+=6',
        y: '+=3',
        z: '+=1.5'
        }
        )

})


/**
* Camera
*/
// Group
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)
// Base camera
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height,
0.1, 100)
camera.position.z = 6
cameraGroup.add(camera)


/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearAlpha(0)


/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0


const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime
    console.log(deltaTime)

    // Animate meshes
    for(const mesh of sectionMeshes)
    {
        mesh.rotation.x = elapsedTime * 0.1
        mesh.rotation.y = elapsedTime * 0.12
    }

    // Animate camera
    camera.position.y = -scrollY / sizes.height * objectsDistance
    
    const parallaxX = cursor.x * 0.5
    const parallaxY = - cursor.y * 0.5
    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 5 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 5 * deltaTime

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()