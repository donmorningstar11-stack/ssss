import * as THREE from 'three';
import { blogPosts, owner, teamMembers } from './data.js';

// Setup canvas
const canvasContainer = document.createElement('div');
canvasContainer.id = 'three-canvas';
document.body.prepend(canvasContainer);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.008);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
canvasContainer.appendChild(renderer.domElement);

// Shape creation helper
let currentShape = null;
function createShape(type, color, emissive) {
  if (currentShape) scene.remove(currentShape);
  let geometry, material;
  switch(type) {
    case 'torusKnot':
      geometry = new THREE.TorusKnotGeometry(1.8, 0.4, 200, 32, 3, 4);
      break;
    case 'cube':
      geometry = new THREE.BoxGeometry(2, 2, 2);
      break;
    case 'sphere':
      geometry = new THREE.SphereGeometry(1.5, 32, 32);
      break;
    case 'icosahedron':
      geometry = new THREE.IcosahedronGeometry(1.5, 0);
      break;
    case 'cylinder':
      geometry = new THREE.CylinderGeometry(1.2, 1.2, 2.2, 32);
      break;
    case 'cone':
      geometry = new THREE.ConeGeometry(1.2, 2.2, 32);
      break;
    default:
      geometry = new THREE.TorusKnotGeometry(1.8, 0.4, 200, 32, 3, 4);
  }
  material = new THREE.MeshStandardMaterial({ color, wireframe: true, emissive });
  currentShape = new THREE.Mesh(geometry, material);
  scene.add(currentShape);
}
createShape('torusKnot', 0xffffff, 0x111111);

// Particles
const particleCount = 2000;
const particlesGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i*3] = (Math.random() - 0.5) * 80;
  positions[i*3+1] = (Math.random() - 0.5) * 40;
  positions[i*3+2] = (Math.random() - 0.5) * 50 - 20;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.6 });
const particles = new THREE.Points(particlesGeometry, particleMaterial);
scene.add(particles);

// Rings
const ringGeo = new THREE.TorusGeometry(2.4, 0.08, 64, 200);
const ringMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222222 });
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2;
scene.add(ring);

const ring2Geo = new THREE.TorusGeometry(3.0, 0.05, 64, 200);
const ring2Mat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
ring2.rotation.z = Math.PI / 3;
scene.add(ring2);

// Lighting
const ambientLight = new THREE.AmbientLight(0x222222);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 2, 3);
scene.add(directionalLight);
const backLight = new THREE.PointLight(0x444444, 0.5);
backLight.position.set(-2, 1, -4);
scene.add(backLight);
const accentLight = new THREE.PointLight(0xffffff, 0.5);
accentLight.position.set(0, 2, 5);
scene.add(accentLight);

// Section states
const sectionStates = {
  hero: { shape: 'torusKnot', color: 0xffffff, emissive: 0x111111, ringColor: 0xffffff, ring2Color: 0xaaaaaa, particleSize: 0.08, cameraY: 2, cameraZ: 12, lightIntensity: 0.5, rotationSpeed: 0.008 },
  about: { shape: 'cube', color: 0xaaffaa, emissive: 0x224422, ringColor: 0xaaffaa, ring2Color: 0x88aaff, particleSize: 0.09, cameraY: 2.2, cameraZ: 11.8, lightIntensity: 0.6, rotationSpeed: 0.009 },
  services: { shape: 'sphere', color: 0xffaa88, emissive: 0x442200, ringColor: 0xffaa88, ring2Color: 0x88aaff, particleSize: 0.1, cameraY: 1.5, cameraZ: 11, lightIntensity: 0.7, rotationSpeed: 0.012 },
  blog: { shape: 'icosahedron', color: 0xaaffff, emissive: 0x004444, ringColor: 0xaaffff, ring2Color: 0xffaaff, particleSize: 0.12, cameraY: 2.5, cameraZ: 13, lightIntensity: 0.9, rotationSpeed: 0.01 },
  team: { shape: 'cylinder', color: 0xffaaff, emissive: 0x440044, ringColor: 0xffaaff, ring2Color: 0xaaffaa, particleSize: 0.09, cameraY: 2, cameraZ: 12.5, lightIntensity: 0.8, rotationSpeed: 0.014 },
  faq: { shape: 'cone', color: 0xccccff, emissive: 0x333366, ringColor: 0xccccff, ring2Color: 0xffccaa, particleSize: 0.1, cameraY: 1.8, cameraZ: 12, lightIntensity: 0.7, rotationSpeed: 0.011 },
  contact: { shape: 'torusKnot', color: 0xffffff, emissive: 0x333333, ringColor: 0xcccccc, ring2Color: 0xccccff, particleSize: 0.07, cameraY: 2.2, cameraZ: 12, lightIntensity: 0.6, rotationSpeed: 0.009 }
};
let currentState = sectionStates.hero;

// Observer for section changes
const sections = document.querySelectorAll('.scene-section');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      let newState = sectionStates.hero;
      if (id === 'hero') newState = sectionStates.hero;
      else if (id === 'about') newState = sectionStates.about;
      else if (id === 'services') newState = sectionStates.services;
      else if (id === 'blog') newState = sectionStates.blog;
      else if (id === 'team') newState = sectionStates.team;
      else if (id === 'faq') newState = sectionStates.faq;
      else if (id === 'contact') newState = sectionStates.contact;
      if (newState !== currentState) {
        currentState = newState;
        createShape(currentState.shape, currentState.color, currentState.emissive);
      }
    }
  });
}, { threshold: 0.4 });
sections.forEach(section => observer.observe(section));

// Entrance animation
let entranceProgress = 0;
const startTime = performance.now();
function entranceAnimation(now) {
  const elapsed = now - startTime;
  entranceProgress = Math.min(1, elapsed / 2000);
  const easeOut = 1 - Math.pow(1 - entranceProgress, 3);
  camera.position.z = 12 + (5 * (1 - easeOut));
  camera.position.y = 2 + (1 * (1 - easeOut));
  camera.lookAt(0, 0, 0);
  if (entranceProgress < 1) requestAnimationFrame(entranceAnimation);
}
requestAnimationFrame(entranceAnimation);

let time = 0;
function animate() {
  requestAnimationFrame(animate);
  time += currentState.rotationSpeed;
  if (currentShape) {
    currentShape.material.color.setHex(currentState.color);
    currentShape.material.emissive.setHex(currentState.emissive);
    currentShape.rotation.x = Math.sin(time * 0.3) * 0.5;
    currentShape.rotation.y = time * 0.4;
    currentShape.rotation.z = Math.cos(time * 0.2) * 0.3;
  }
  ringMat.color.setHex(currentState.ringColor);
  ring2Mat.color.setHex(currentState.ring2Color);
  particleMaterial.size = currentState.particleSize;
  accentLight.intensity = currentState.lightIntensity;
  if (entranceProgress >= 1) {
    camera.position.y += (currentState.cameraY - camera.position.y) * 0.05;
    camera.position.z += (currentState.cameraZ - camera.position.z) * 0.05;
  }
  camera.lookAt(0, 0, 0);
  ring.rotation.z += 0.003;
  ring.rotation.x = Math.sin(time * 0.2) * 0.2;
  ring2.rotation.x += 0.002;
  ring2.rotation.y += 0.001;
  particles.rotation.y = time * 0.05;
  particles.rotation.x = Math.sin(time * 0.1) * 0.1;
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// UI
const mobileBtn = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');
if (mobileBtn) {
  mobileBtn.addEventListener('click', () => navLinks.classList.toggle('active'));
}
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      if (navLinks.classList.contains('active')) navLinks.classList.remove('active');
    }
  });
});

// Data population
const blogContainer = document.getElementById('blog-grid-container');
if (blogContainer) {
  blogPosts.forEach(post => {
    const card = document.createElement('div');
    card.className = 'blog-card';
    card.innerHTML = `
      <div class="card-image"><img src="${post.image}" alt="${post.title}" loading="lazy"></div>
      <div class="card-icon"><i class="fas ${post.icon}"></i></div>
      <h3>${post.title}</h3>
      <p>${post.excerpt}</p>
      <a href="article.html?id=${post.id}" class="read-more">Read story →</a>
    `;
    blogContainer.appendChild(card);
  });
}

const ownerContainer = document.getElementById('owner-card-container');
if (ownerContainer && owner) {
  ownerContainer.innerHTML = `
    <div class="owner-card">
      <div class="owner-photo"><img src="${owner.photo}" alt="${owner.name}"></div>
      <div class="owner-info">
        <h3>${owner.name}</h3>
        <p class="owner-role">${owner.role}</p>
        <p class="owner-summary">${owner.summary}</p>
      </div>
    </div>
  `;
}

function renderTeamGrid(containerId, members) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = members.map(m => `
    <div class="team-card">
      <div class="team-photo"><img src="${m.photo}" alt="${m.name}"></div>
      <h3>${m.name}</h3>
      <p class="team-role">${m.role}</p>
      <a href="member.html?id=${m.id}" class="btn-small">View Profile →</a>
    </div>
  `).join('');
}
renderTeamGrid('creative-grid', teamMembers.creative);
renderTeamGrid('technical-grid', teamMembers.technical);
renderTeamGrid('strategic-grid', teamMembers.strategic);

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    try {
      const response = await fetch('https://formsubmit.co/donmorningstar11@gmail.com', {
        method: 'POST',
        body: formData
      });
      if (response.ok) {
        alert('✅ Message sent! We will resonate with you soon.');
        contactForm.reset();
      } else {
        alert('❌ Error sending message. Please try again or email us directly.');
      }
    } catch (error) {
      console.error(error);
      alert('Network error. Please try again later.');
    }
  });
}

const revealSections = document.querySelectorAll('.scene-section');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });
revealSections.forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(30px)';
  section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  revealObserver.observe(section);
});
setTimeout(() => {
  if (revealSections[0]) {
    revealSections[0].style.opacity = '1';
    revealSections[0].style.transform = 'translateY(0)';
  }
}, 200);