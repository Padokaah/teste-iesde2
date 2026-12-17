import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SCENE_CONFIG, BOOKS_CONFIG } from './config.js';

// Elementos de UI
const container = document.getElementById('canvas-container');
const loaderEl = document.getElementById('loader');
const tooltipEl = document.getElementById('hoverTooltip');
const tooltipTagEl = document.getElementById('tooltipTag');
const tooltipTitleEl = document.getElementById('tooltipTitle');

const drawerEl = document.getElementById('detailDrawer');
const backdropEl = document.getElementById('drawerBackdrop');
const drawerCloseEl = document.getElementById('drawerClose');
const drawerCategoryEl = document.getElementById('drawerCategory');
const drawerTitleEl = document.getElementById('drawerTitle');
const drawerSubtitleEl = document.getElementById('drawerSubtitle');
const drawerDescriptionEl = document.getElementById('drawerDescription');
const drawerMetaEl = document.getElementById('drawerMeta');
const drawerCtaEl = document.getElementById('drawerCta');

const menuToggleEl = document.getElementById('menuToggle');
const menuOverlayEl = document.getElementById('menuOverlay');
const menuCloseEl = document.getElementById('menuClose');

// Cena, Câmera e Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  SCENE_CONFIG.camera.fov,
  window.innerWidth / window.innerHeight,
  0.1,
  50
);
camera.position.set(
  SCENE_CONFIG.camera.position.x,
  SCENE_CONFIG.camera.position.y,
  SCENE_CONFIG.camera.position.z
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

// Controles suaves (mouse + toque)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 3.2;
controls.maxDistance = 8.2;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minPolarAngle = Math.PI / 4;
controls.target.set(
  SCENE_CONFIG.camera.target.x,
  SCENE_CONFIG.camera.target.y,
  SCENE_CONFIG.camera.target.z
);

// Iluminação limpa de estúdio editorial
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd8dee9, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
keyLight.position.set(3.2, 5.8, 4.4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 16;
const shadowBounds = 3.6;
keyLight.shadow.camera.left = -shadowBounds;
keyLight.shadow.camera.right = shadowBounds;
keyLight.shadow.camera.top = shadowBounds;
keyLight.shadow.camera.bottom = -shadowBounds;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.radius = 4;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xe6eefc, 0.55);
rimLight.position.set(-4, 2.5, -3.5);
scene.add(rimLight);

// Plano invisível para receber sombra sutil no chão
const shadowFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 18),
  new THREE.ShadowMaterial({ opacity: 0.14 })
);
shadowFloor.rotation.x = -Math.PI / 2;
shadowFloor.position.y = -1.18;
shadowFloor.receiveShadow = true;
scene.add(shadowFloor);

// Grupo raiz dos livros e controle de interação
const booksRoot = new THREE.Group();
scene.add(booksRoot);

const bookEntries = []; // { id, node, config, basePos, baseRot, targetLift, currentLift }
const interactiveMeshes = [];
let hoveredBook = null;
let selectedBook = null;
let isDragging = false;
let pointerDownPos = { x: 0, y: 0 };

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-999, -999);
const textureLoader = new THREE.TextureLoader();

/**
 * Aplica cor/textura provisória diferenciando os 3 livros enquanto o .glb tem apenas o miolo.
 */
function configureBookMaterial(mesh, config) {
  const materialParams = {
    color: new THREE.Color(config.placeholderColor),
    roughness: config.roughness ?? 0.65,
    metalness: config.metalness ?? 0.04,
    side: THREE.DoubleSide
  };

  if (config.coverTexture) {
    const tex = textureLoader.load(config.coverTexture);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    materialParams.map = tex;
    materialParams.color = new THREE.Color(0xffffff);
  }

  mesh.material = new THREE.MeshStandardMaterial(materialParams);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
}

/**
 * Carrega o arquivo .glb e posiciona os 3 nós na composição em leque.
 */
function loadBooksModel() {
  const gltfLoader = new GLTFLoader();

  gltfLoader.load(
    SCENE_CONFIG.modelPath,
    (gltf) => {
      const root = gltf.scene;

      Object.entries(BOOKS_CONFIG).forEach(([nodeName, cfg], index) => {
        const node = root.getObjectByName(nodeName);
        if (!node) {
          console.warn(`Nó não encontrado no .glb: "${nodeName}"`);
          return;
        }

        // Clona/re-parenta para o grupo controlado pela cena
        booksRoot.add(node);

        node.scale.setScalar(SCENE_CONFIG.scale);
        node.position.set(cfg.layout.position.x, cfg.layout.position.y, cfg.layout.position.z);
        node.rotation.set(cfg.layout.rotation.x, cfg.layout.rotation.y, cfg.layout.rotation.z);

        node.userData.bookId = cfg.id;

        node.traverse((child) => {
          if (child.isMesh) {
            child.userData.bookId = cfg.id;
            configureBookMaterial(child, cfg);
            interactiveMeshes.push(child);
          }
        });

        bookEntries.push({
          id: cfg.id,
          node,
          config: cfg,
          phase: index * 1.15,
          basePos: node.position.clone(),
          baseRot: node.rotation.clone(),
          currentLift: 0
        });
      });

      loaderEl.classList.add('is-hidden');
    },
    undefined,
    (error) => {
      console.error('Erro ao carregar o arquivo .glb:', error);
      loaderEl.innerHTML = '<span>Verifique se o arquivo <strong>./assets/livros_catalogo.glb</strong> existe no projeto.</span>';
    }
  );
}

/**
 * Abre/fecha a gaveta com os detalhes do material selecionado.
 */
function openBookDetails(bookId) {
  const entry = bookEntries.find((b) => b.id === bookId);
  if (!entry) return;

  selectedBook = entry;
  const { config } = entry;

  drawerCategoryEl.textContent = config.category;
  drawerTitleEl.textContent = config.title;
  drawerSubtitleEl.textContent = config.subtitle;
  drawerDescriptionEl.textContent = config.description;

  drawerMetaEl.innerHTML = Object.entries(config.meta)
    .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
    .join('');

  drawerEl.classList.add('is-open');
  drawerEl.setAttribute('aria-hidden', 'false');
  backdropEl.classList.add('is-open');
  backdropEl.setAttribute('aria-hidden', 'false');
  tooltipEl.classList.remove('is-visible');
}

function closeBookDetails() {
  selectedBook = null;
  drawerEl.classList.remove('is-open');
  drawerEl.setAttribute('aria-hidden', 'true');
  backdropEl.classList.remove('is-open');
  backdropEl.setAttribute('aria-hidden', 'true');
}

function resetCameraView() {
  camera.position.set(
    SCENE_CONFIG.camera.position.x,
    SCENE_CONFIG.camera.position.y,
    SCENE_CONFIG.camera.position.z
  );
  controls.target.set(
    SCENE_CONFIG.camera.target.x,
    SCENE_CONFIG.camera.target.y,
    SCENE_CONFIG.camera.target.z
  );
  controls.update();
}

// Eventos de ponteiro (Hover + Clique sem conflitar com arraste)
function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function performRaycast() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.bookId;
    return bookEntries.find((b) => b.id === id) || null;
  }
  return null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = false;
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (e.buttons > 0 && dist > 6) {
    isDragging = true;
    tooltipEl.classList.remove('is-visible');
    return;
  }

  updatePointer(e);
  hoveredBook = performRaycast();

  if (hoveredBook && !drawerEl.classList.contains('is-open')) {
    container.classList.add('is-hovering');
    tooltipTagEl.textContent = hoveredBook.config.category;
    tooltipTitleEl.textContent = hoveredBook.config.title;
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY}px`;
    tooltipEl.classList.add('is-visible');
  } else {
    container.classList.remove('is-hovering');
    tooltipEl.classList.remove('is-visible');
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (isDragging) return;
  updatePointer(e);
  const hit = performRaycast();
  if (hit) {
    openBookDetails(hit.id);
  }
});

renderer.domElement.addEventListener('pointerleave', () => {
  hoveredBook = null;
  container.classList.remove('is-hovering');
  tooltipEl.classList.remove('is-visible');
});

// UI: Drawer & Menu
drawerCloseEl.addEventListener('click', closeBookDetails);
backdropEl.addEventListener('click', closeBookDetails);
drawerCtaEl.addEventListener('click', () => {
  if (selectedBook) {
    alert(`Abrindo amostra de: ${selectedBook.config.title}`);
  }
});

function toggleMenu(open) {
  menuOverlayEl.classList.toggle('is-open', open);
  menuOverlayEl.setAttribute('aria-hidden', String(!open));
  menuToggleEl.setAttribute('aria-expanded', String(open));
}

menuToggleEl.addEventListener('click', () => toggleMenu(true));
menuCloseEl.addEventListener('click', () => toggleMenu(false));

menuOverlayEl.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const bookId = link.dataset.selectBook;
    const shouldReset = link.dataset.resetView;
    toggleMenu(false);

    if (bookId) {
      openBookDetails(bookId);
    } else if (shouldReset) {
      closeBookDetails();
      resetCameraView();
    }
  });
});

// Responsividade
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Loop de animação (Idle float + destaque no hover/seleção)
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  bookEntries.forEach((entry) => {
    const isHovered = hoveredBook && hoveredBook.id === entry.id;
    const isSelected = selectedBook && selectedBook.id === entry.id;
    const targetLift = isHovered || isSelected ? 0.22 : 0;

    entry.currentLift += (targetLift - entry.currentLift) * 0.1;

    const floatY = Math.sin(elapsed * 1.1 + entry.phase) * 0.045;
    const tiltZ = Math.sin(elapsed * 0.75 + entry.phase) * 0.015;

    entry.node.position.y = entry.basePos.y + floatY + entry.currentLift;
    entry.node.position.z = entry.basePos.z + entry.currentLift * 0.65;
    entry.node.rotation.z = entry.baseRot.z + tiltZ;
  });

  controls.update();
  renderer.render(scene, camera);
}

loadBooksModel();
animate();
