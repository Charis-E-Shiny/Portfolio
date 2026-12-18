import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.querySelector("#world-canvas");
const stage = document.querySelector("#world-stage");
const loading = document.querySelector("#world-loading");

if (canvas && stage) {
  const projectData = [
    {
      id: "cadvoice",
      title: "CADVoice",
      category: "AI · CREATIVE TOOLS",
      description: "Natural-language commands meet 3D room design and circuit layouts.",
      href: "projects/cadvoice.html",
      color: "#b7c997",
      image: "assets/cadvoice-room.png",
    },
    {
      id: "credchain",
      title: "CredChain",
      category: "AI · FINTECH",
      description: "An academic prototype for human-reviewed, AI-assisted micro-lending.",
      href: "projects/credchain.html",
      color: "#a9c5b2",
    },
    {
      id: "moneysplit",
      title: "MoneySplit",
      category: "GROUP FINANCE",
      description: "A shared-expense ledger with group decisions and sample payment offers.",
      href: "projects/moneysplit.html",
      color: "#d1aa83",
    },
    {
      id: "busgo",
      title: "BusGo",
      category: "MOBILITY · BENGALURU",
      description: "A Bengaluru bus-travel prototype for finding routes and nearby stops.",
      href: "projects/busgo.html",
      color: "#91b8ca",
    },
    {
      id: "camot-sign",
      title: "CAMOT-Sign",
      category: "AI · ACCESSIBILITY",
      description: "A small-vocabulary ASL research prototype with a browser demo.",
      href: "projects/camot-sign.html",
      color: "#c99298",
    },
    {
      id: "bmc-generator",
      title: "BMC Generator",
      category: "TOOLS FOR IDEAS",
      description: "A full-stack canvas for drafting a startup business model.",
      href: "projects/bmc-generator.html",
      color: "#d0b77e",
    },
  ];

  const stationById = new Map(projectData.map((project) => [project.id, project]));
  const stations = new Map();
  const destinationButtons = new Map(
    Array.from(document.querySelectorAll("[data-world-destination]"), (button) => [button.dataset.worldDestination, button]),
  );
  const pickMeshes = [];
  const heldKeys = new Set();
  const playerPosition = new THREE.Vector3(0, 0, 0);
  const movementTarget = new THREE.Vector3();
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const worldUp = new THREE.Vector3(0, 1, 0);
  let renderer;
  let scene;
  let camera;
  let controls;
  let player;
  let selectedProject = null;
  let nearbyProject = null;
  let isWalkingToTarget = false;
  let lastPointer = null;

  const isLightTheme = () => document.body.dataset.theme === "light";

  function showUnavailable(message) {
    if (!loading) return;
    loading.hidden = false;
    loading.classList.add("world-error");
    loading.innerHTML = `<strong>THE WORLD COULD NOT LOAD</strong><span>${message} · USE THE PROJECT MAP BELOW</span>`;
  }

  function makePoster(project) {
    const artwork = document.createElement("canvas");
    artwork.width = 640;
    artwork.height = 420;
    const context = artwork.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable for exhibit artwork.");

    const background = context.createLinearGradient(0, 0, 640, 420);
    background.addColorStop(0, "#343a38");
    background.addColorStop(1, "#171b1a");
    context.fillStyle = background;
    context.fillRect(0, 0, artwork.width, artwork.height);
    context.strokeStyle = "rgba(240,240,240,.12)";
    context.lineWidth = 1;
    for (let x = 20; x < artwork.width; x += 32) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, artwork.height);
      context.stroke();
    }
    for (let y = 18; y < artwork.height; y += 32) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(artwork.width, y);
      context.stroke();
    }
    context.fillStyle = project.color;
    context.beginPath();
    context.arc(520, 92, 48, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(255,255,255,.82)";
    context.font = "16px Arial, sans-serif";
    context.fillText(project.category, 34, 50);
    context.fillStyle = "#fff";
    context.font = "bold 46px Arial, sans-serif";
    context.fillText(project.title, 34, 220, 540);
    context.fillStyle = "rgba(255,255,255,.72)";
    context.font = "18px Arial, sans-serif";
    context.fillText(project.description, 34, 275, 555);
    context.fillStyle = project.color;
    context.fillRect(34, 330, 76, 4);
    context.fillStyle = "rgba(255,255,255,.55)";
    context.font = "13px Arial, sans-serif";
    context.fillText("CHARIS E SHINY  /  PROJECT EXHIBIT", 34, 378);

    const texture = new THREE.CanvasTexture(artwork);
    texture.colorSpace = THREE.SRGBColorSpace;

    if (project.image) {
      const image = new Image();
      image.onload = () => {
        context.save();
        context.globalAlpha = 0.46;
        context.drawImage(image, 0, 0, artwork.width, artwork.height);
        context.restore();
        context.fillStyle = "rgba(17,19,18,.48)";
        context.fillRect(0, 0, artwork.width, artwork.height);
        context.fillStyle = project.color;
        context.beginPath();
        context.arc(520, 92, 48, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "rgba(255,255,255,.9)";
        context.font = "16px Arial, sans-serif";
        context.fillText(project.category, 34, 50);
        context.fillStyle = "#fff";
        context.font = "bold 46px Arial, sans-serif";
        context.fillText(project.title, 34, 220, 540);
        context.fillStyle = "rgba(255,255,255,.84)";
        context.font = "18px Arial, sans-serif";
        context.fillText(project.description, 34, 275, 555);
        context.fillStyle = project.color;
        context.fillRect(34, 330, 76, 4);
        context.fillStyle = "rgba(255,255,255,.7)";
        context.font = "13px Arial, sans-serif";
        context.fillText("CHARIS E SHINY  /  PROJECT EXHIBIT", 34, 378);
        texture.needsUpdate = true;
      };
      image.src = project.image;
    }

    return texture;
  }

  function createExhibit(project, index) {
    const angle = (index / projectData.length) * Math.PI * 2 - Math.PI / 2;
    const radius = 10.5;
    const group = new THREE.Group();
    group.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    group.lookAt(0, 0, 0);
    group.userData.projectId = project.id;
    scene.add(group);
    stations.set(project.id, group);

    const accent = new THREE.Color(project.color);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: isLightTheme() ? 0xf0f0ee : 0x323332, roughness: 0.82 });
    const accentMaterial = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55, metalness: 0.12 });
    const screenMaterial = new THREE.MeshBasicMaterial({ map: makePoster(project), side: THREE.DoubleSide });

    const marker = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.16, 48), baseMaterial);
    marker.position.y = 0.08;
    group.add(marker);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.68 }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.2;
    group.add(halo);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.64, 1.08), baseMaterial);
    plinth.position.set(0, 0.43, 0);
    group.add(plinth);

    const board = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.2, 0.22), baseMaterial);
    board.position.set(0, 2.05, 0);
    group.add(board);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 1.92), screenMaterial);
    screen.position.set(0, 2.05, 0.116);
    group.add(screen);
    pickMeshes.push(screen);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.08, 0.25), accentMaterial);
    trim.position.set(0, 3.2, 0);
    group.add(trim);

    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.15, 8), accentMaterial);
    leftPost.position.set(-0.74, 1.02, 0.02);
    group.add(leftPost);
    const rightPost = leftPost.clone();
    rightPost.position.x = 0.74;
    group.add(rightPost);

    group.traverse((object) => {
      if (object.isMesh) object.userData.projectId = project.id;
    });
  }

  function addScenery() {
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: isLightTheme() ? 0xd5d5d2 : 0x202221,
      roughness: 0.96,
      metalness: 0,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.userData.walkable = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(36, 36, isLightTheme() ? 0x999995 : 0x6a6e6c, isLightTheme() ? 0xb9b9b5 : 0x414442);
    grid.position.y = 0.005;
    grid.material.transparent = true;
    grid.material.opacity = 0.34;
    scene.add(grid);

    const hubMaterial = new THREE.MeshStandardMaterial({ color: isLightTheme() ? 0xe9e9e7 : 0x373a38, roughness: 0.78 });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.65, 0.3, 64), hubMaterial);
    hub.position.y = 0.1;
    scene.add(hub);

    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.045, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0xb3b3ae, metalness: 0.32, roughness: 0.45 }),
    );
    hubRing.rotation.x = Math.PI / 2;
    hubRing.position.y = 0.28;
    scene.add(hubRing);

    const centerPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x979994, metalness: 0.3, roughness: 0.48 }),
    );
    centerPost.position.y = 0.77;
    scene.add(centerPost);
    const centerOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.48, 1),
      new THREE.MeshStandardMaterial({ color: 0xe1e1dc, metalness: 0.25, roughness: 0.3, flatShading: true }),
    );
    centerOrb.position.y = 1.48;
    scene.add(centerOrb);

    const pathMaterial = new THREE.LineDashedMaterial({
      color: isLightTheme() ? 0x777873 : 0xa4a6a2,
      dashSize: 0.28,
      gapSize: 0.2,
      transparent: true,
      opacity: 0.58,
    });
    projectData.forEach((_, index) => {
      const angle = (index / projectData.length) * Math.PI * 2 - Math.PI / 2;
      const end = new THREE.Vector3(Math.cos(angle) * 8.6, 0.025, Math.sin(angle) * 8.6);
      const points = [new THREE.Vector3(0, 0.025, 0), end];
      const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), pathMaterial);
      path.computeLineDistances();
      scene.add(path);
    });
  }

  function createPlayer() {
    const group = new THREE.Group();
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.78 });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x272927, roughness: 0.88 });
    const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xb99076, roughness: 0.92 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.62, 4, 8), bodyMaterial);
    body.position.y = 0.82;
    group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), skinMaterial);
    head.position.y = 1.42;
    group.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), darkMaterial);
    hair.position.y = 1.47;
    group.add(hair);
    const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.38), darkMaterial);
    leftFoot.position.set(-0.15, 0.12, 0.03);
    group.add(leftFoot);
    const rightFoot = leftFoot.clone();
    rightFoot.position.x = 0.15;
    group.add(rightFoot);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.24 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    group.add(shadow);
    group.position.copy(playerPosition);
    scene.add(group);
    return group;
  }

  function updateInteraction(project = nearbyProject || selectedProject) {
    const title = document.querySelector("#world-project-title");
    const copy = document.querySelector("#world-project-copy");
    const category = document.querySelector("#world-category");
    const link = document.querySelector("#world-project-link");
    const location = document.querySelector("#world-location");
    if (!title || !copy || !category || !link || !location) return;

    if (!project) {
      category.textContent = "THE COMMONS · BENGALURU, INDIA";
      title.textContent = "Welcome to my world.";
      copy.textContent = "Walk toward a building to see what's inside. Click the ground to move there automatically.";
      link.href = "work.html";
      link.innerHTML = "BROWSE THE PROJECT MAP <span aria-hidden=\"true\">↗</span>";
      location.textContent = "THE COMMONS";
      return;
    }

    category.textContent = project.category;
    title.textContent = project.title;
    copy.textContent = project.description;
    link.href = project.href;
    link.innerHTML = `${nearbyProject?.id === project.id ? "OPEN PROJECT" : "VIEW PROJECT"} <span aria-hidden="true">↗</span>`;
    location.textContent = nearbyProject?.id === project.id ? project.title.toUpperCase() : "EXPLORING THE COMMONS";
  }

  function selectProject(project, walkToIt = true) {
    if (!project) return;
    selectedProject = project;
    destinationButtons.forEach((button, id) => button.classList.toggle("is-near", id === project.id));
    updateInteraction(project);

    if (walkToIt) {
      const station = stations.get(project.id);
      if (station) {
        const direction = new THREE.Vector3(-station.position.x, 0, -station.position.z).normalize();
        movementTarget.copy(station.position).addScaledVector(direction, 3);
        movementTarget.y = 0;
        isWalkingToTarget = true;
      }
    }
  }

  function resetWorld() {
    playerPosition.set(0, 0, 0);
    player.position.copy(playerPosition);
    movementTarget.copy(playerPosition);
    isWalkingToTarget = false;
    nearbyProject = null;
    selectedProject = null;
    heldKeys.clear();
    controls.target.set(0, 0.8, 0);
    camera.position.set(0, 13, 19);
    destinationButtons.forEach((button) => button.classList.remove("is-near"));
    updateInteraction(null);
  }

  function updateTheme() {
    const light = isLightTheme();
    scene.background.set(light ? 0xd4d4d1 : 0x171918);
    scene.fog.color.set(light ? 0xd4d4d1 : 0x171918);
    scene.children.forEach((object) => {
      if (object.isMesh && object.geometry.type === "PlaneGeometry" && object.geometry.parameters.width === 48) {
        object.material.color.set(light ? 0xd5d5d2 : 0x202221);
      }
    });
    renderer.setClearColor(light ? 0xd4d4d1 : 0x171918);
  }

  function setPointerCoordinates(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  }

  function onCanvasPointerDown(event) {
    if (event.button !== 0) return;
    lastPointer = { x: event.clientX, y: event.clientY };
  }

  function onCanvasPointerUp(event) {
    if (!lastPointer || event.button !== 0) return;
    const moved = Math.hypot(event.clientX - lastPointer.x, event.clientY - lastPointer.y);
    lastPointer = null;
    if (moved > 5) return;

    setPointerCoordinates(event);
    const exhibitHit = raycaster.intersectObjects(pickMeshes, false)[0];
    if (exhibitHit) {
      const projectId = exhibitHit.object.userData.projectId;
      selectProject(stationById.get(projectId));
      return;
    }

    const floorHit = raycaster.intersectObjects(scene.children, false).find((hit) => hit.object.userData.walkable);
    if (!floorHit) return;
    movementTarget.copy(floorHit.point);
    movementTarget.y = 0;
    isWalkingToTarget = true;
    selectedProject = null;
    updateInteraction(null);
  }

  function handleKeyDown(event) {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest("button, a, input, textarea, select, [contenteditable='true']")) return;
    if (event.key.toLowerCase() === "e" && nearbyProject) {
      window.location.href = nearbyProject.href;
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(event.key.toLowerCase())) {
      heldKeys.add(event.key.toLowerCase());
      isWalkingToTarget = false;
      event.preventDefault();
    }
  }

  function handleKeyUp(event) {
    heldKeys.delete(event.key.toLowerCase());
  }

  function setThemeFromPage() {
    updateTheme();
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(isLightTheme() ? 0xd4d4d1 : 0x171918);
    scene.fog = new THREE.Fog(scene.background, 25, 55);
    camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight, 0.1, 100);
    camera.position.set(0, 13, 19);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.8, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 7;
    controls.maxDistance = 29;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.screenSpacePanning = true;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    scene.add(new THREE.HemisphereLight(0xffffff, 0x60615c, 2.05));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-8, 14, 9);
    scene.add(keyLight);

    addScenery();
    projectData.forEach(createExhibit);
    player = createPlayer();
    updateInteraction(null);

    const resizeObserver = new ResizeObserver(() => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(stage);
    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointerup", onCanvasPointerUp);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", () => heldKeys.clear());
    window.addEventListener("portfolio-theme-change", setThemeFromPage);

    destinationButtons.forEach((button, id) => {
      button.addEventListener("click", () => selectProject(stationById.get(id)));
    });
    document.querySelectorAll("[data-world-move]").forEach((button) => {
      const keyForDirection = { forward: "w", left: "a", back: "s", right: "d" };
      const movementKey = keyForDirection[button.dataset.worldMove];
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        heldKeys.add(movementKey);
        isWalkingToTarget = false;
      });
      const stopMove = () => heldKeys.delete(movementKey);
      button.addEventListener("pointerup", stopMove);
      button.addEventListener("pointercancel", stopMove);
      button.addEventListener("lostpointercapture", stopMove);
    });
    document.querySelector("#world-reset")?.addEventListener("click", resetWorld);

    function animate() {
      const delta = Math.min(clock.getDelta(), 0.05);
      const previousPlayerPosition = playerPosition.clone();
      controls.update();

      const input = new THREE.Vector3();
      if (heldKeys.has("w") || heldKeys.has("arrowup")) input.z -= 1;
      if (heldKeys.has("s") || heldKeys.has("arrowdown")) input.z += 1;
      if (heldKeys.has("a") || heldKeys.has("arrowleft")) input.x -= 1;
      if (heldKeys.has("d") || heldKeys.has("arrowright")) input.x += 1;
      const hasInput = input.lengthSq() > 0;

      if (hasInput) {
        input.normalize();
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
        const movement = new THREE.Vector3()
          .addScaledVector(forward, -input.z)
          .addScaledVector(right, input.x)
          .normalize()
          .multiplyScalar(5 * delta);
        playerPosition.add(movement);
      } else if (isWalkingToTarget) {
        const toTarget = movementTarget.clone().sub(playerPosition);
        toTarget.y = 0;
        const distance = toTarget.length();
        if (distance < 0.12) {
          isWalkingToTarget = false;
        } else {
          toTarget.normalize().multiplyScalar(Math.min(distance, 4.7 * delta));
          playerPosition.add(toTarget);
        }
      }

      const extent = 14.5;
      playerPosition.x = THREE.MathUtils.clamp(playerPosition.x, -extent, extent);
      playerPosition.z = THREE.MathUtils.clamp(playerPosition.z, -extent, extent);
      player.position.copy(playerPosition);
      const isMoving = hasInput || isWalkingToTarget;
      if (hasInput || isWalkingToTarget) {
        const direction = hasInput ? input : movementTarget.clone().sub(previousPlayerPosition);
        player.rotation.y = Math.atan2(direction.x, direction.z);
      }
      player.position.y = isMoving ? Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.07 : 0;

      const previousNearby = nearbyProject;
      nearbyProject = null;
      for (const project of projectData) {
        const station = stations.get(project.id);
        const distance = Math.hypot(station.position.x - playerPosition.x, station.position.z - playerPosition.z);
        const button = destinationButtons.get(project.id);
        button?.classList.toggle("is-near", distance < 3.2);
        if (distance < 3.2) nearbyProject = project;
      }
      if (nearbyProject !== previousNearby) updateInteraction(nearbyProject || selectedProject);

      const cameraShift = playerPosition.clone().sub(previousPlayerPosition);
      cameraShift.y = 0;
      camera.position.add(cameraShift);
      controls.target.add(cameraShift);
      renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);
    if (loading) loading.hidden = true;
  } catch (error) {
    console.error("Could not initialize the 3D portfolio world.", error);
    showUnavailable("WebGL is unavailable in this browser");
  }
}
