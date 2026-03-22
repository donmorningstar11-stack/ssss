import * as THREE from 'three';

const canvasContainer = document.createElement('div');
canvasContainer.id = 'three-canvas';
document.body.prepend(canvasContainer);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.007);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
canvasContainer.appendChild(renderer.domElement);

// Objects with purple/blue tones
const knotGeometry = new THREE.TorusKnotGeometry(1.8, 0.4, 200, 32, 3, 4);
const knotMaterial = new THREE.MeshStandardMaterial({ color: 0xaa88ff, wireframe: true, emissive: 0x330066 });
const knot = new THREE.Mesh(knotGeometry, knotMaterial);
scene.add(knot);

const particleCount = 2000;
const particlesGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i*3] = (Math.random() - 0.5) * 80;
  positions[i*3+1] = (Math.random() - 0.5) * 40;
  positions[i*3+2] = (Math.random() - 0.5) * 50 - 20;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({ color: 0xaa88ff, size: 0.1, transparent: true, opacity: 0.6 });
const particles = new THREE.Points(particlesGeometry, particleMaterial);
scene.add(particles);

const ringGeo = new THREE.TorusGeometry(2.4, 0.08, 64, 200);
const ringMat = new THREE.MeshStandardMaterial({ color: 0xaa88ff, emissive: 0x330066 });
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2;
scene.add(ring);

const ring2Geo = new THREE.TorusGeometry(3.0, 0.05, 64, 200);
const ring2Mat = new THREE.MeshStandardMaterial({ color: 0x88aaff });
const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
ring2.rotation.z = Math.PI / 3;
scene.add(ring2);

const ambientLight = new THREE.AmbientLight(0x222222);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xccaa88, 1);
directionalLight.position.set(1, 2, 3);
scene.add(directionalLight);
const backLight = new THREE.PointLight(0x88aaff, 0.7);
backLight.position.set(-2, 1, -4);
scene.add(backLight);
const accentLight = new THREE.PointLight(0xaa88ff, 0.8);
accentLight.position.set(0, 2, 5);
scene.add(accentLight);

let time = 0;
function animate() {
  requestAnimationFrame(animate);
  time += 0.009;
  knot.rotation.x = Math.sin(time * 0.35) * 0.5;
  knot.rotation.y = time * 0.45;
  knot.rotation.z = Math.cos(time * 0.25) * 0.3;
  ring.rotation.z += 0.003;
  ring.rotation.x = Math.sin(time * 0.2) * 0.2;
  ring2.rotation.x += 0.002;
  ring2.rotation.y += 0.001;
  particles.rotation.y = time * 0.05;
  particles.rotation.x = Math.sin(time * 0.1) * 0.1;
  camera.position.x += (0 - camera.position.x) * 0.02;
  camera.position.y += (2 + Math.sin(time * 0.2) * 0.15 - camera.position.y) * 0.02;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Mobile menu toggle
const mobileBtn = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');
if (mobileBtn) {
  mobileBtn.addEventListener('click', () => navLinks.classList.toggle('active'));
}