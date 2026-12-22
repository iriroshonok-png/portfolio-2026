(() => {
  const data = window.PORTFOLIO;
  const preloader = document.getElementById("preloader");
  const preDigits = document.getElementById("preDigits");
  const intro = document.getElementById("intro");
  const enterBtn = document.getElementById("enterBtn");
  const introSound = document.getElementById("introSound");
  const story = document.getElementById("story");
  const storyVideo = document.getElementById("storyVideo");
  const storyYear = document.getElementById("storyYear");
  const storyText = document.getElementById("storyText");
  const storyChapter = document.getElementById("storyChapter");
  const storyBar = document.getElementById("storyBar");
  const storySkip = document.getElementById("storySkip");
  const storySound = document.getElementById("storySound");
  const fade = document.getElementById("fade");
  const experience = document.getElementById("experience");
  const canvas = document.getElementById("scene");
  const scrollTrack = document.getElementById("scrollTrack");
  const lakePhrase = document.getElementById("lakePhrase");
  const scrollHint = document.getElementById("scrollHint");
  const caption = document.getElementById("caption");
  const soundBtn = document.getElementById("soundBtn");
  const finaleCopy = document.getElementById("finaleCopy");
  const works = document.getElementById("works");
  const worksYear = document.getElementById("worksYear");
  const worksTitle = document.getElementById("worksTitle");
  const worksMeta = document.getElementById("worksMeta");
  const worksCount = document.getElementById("worksCount");
  const worksStage = document.getElementById("worksStage");
  const worksTimeline = document.getElementById("worksTimeline");
  const lightbox = document.getElementById("lightbox");
  const lbBody = document.getElementById("lbBody");
  const cursor = document.getElementById("cursor");

  const state = {
    entered: false,
    storyStarted: false,
    storyDone: false,
    withSound: true,
    storyChapter: 0,
    storyLock: 0,
    sound: false,
    progress: 0,
    target: 0,
    focus: null,
    pointer: { x: 0, y: 0, downX: 0, downY: 0 },
    year: 2026,
    photo: 0,
    fan: 0,
    fanTarget: 0
  };

  let renderer, scene, camera, clock, path;
  let water, lilies = [], frames = [], dust, moonOnWater;
  let lilyRoom, lotus, panorama, lilyTex;
  let reflectRT, mirrorCam, textureMatrix;
  let audioCtx, masterGain;
  let hallFog, lilyFog;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function runPreloader() {
    const stops = [0, 12, 27, 41, 58, 73, 89, 100];
    const strips = [...preDigits.querySelectorAll(".digit__strip")];
    let i = 0;
    function show(n) {
      const s = String(n).padStart(3, "0");
      strips.forEach((strip, idx) => { strip.textContent = s[idx]; });
    }
    show(0);
    const timer = setInterval(() => {
      i += 1;
      show(stops[Math.min(i, stops.length - 1)]);
      if (i === 2) preloader.classList.add("is-clear");
      if (i >= stops.length - 1) {
        clearInterval(timer);
        setTimeout(() => {
          preloader.classList.add("is-done");
          intro.classList.add("is-ready");
          setTimeout(() => intro.classList.add("is-clear"), 900);
        }, 700);
      }
    }, 820);
  }

  function makeCanvasTexture(draw, w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function wallTexture() {
    return makeCanvasTexture((g, w, h) => {
      g.fillStyle = "#243152";
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 46) {
        const shade = 48 + ((x / 46) % 3) * 8;
        g.fillStyle = `rgb(${shade + 8}, ${shade + 16}, ${shade + 48})`;
        g.fillRect(x + 2, 0, 42, h);
        g.fillStyle = "rgba(210, 222, 255, 0.14)";
        g.fillRect(x + 3, 0, 2, h);
        g.fillStyle = "rgba(8, 12, 24, 0.45)";
        g.fillRect(x + 42, 0, 3, h);
      }
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
        g.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }, 512, 1024);
  }

  function woodTexture() {
    return makeCanvasTexture((g, w, h) => {
      g.fillStyle = "#6a4328";
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 28) {
        const tone = 90 + (y % 56);
        g.fillStyle = `rgb(${tone + 20}, ${tone - 18}, ${40})`;
        g.fillRect(0, y, w, 26);
        g.strokeStyle = "rgba(40, 22, 10, 0.45)";
        g.beginPath();
        g.moveTo(0, y + 26);
        g.lineTo(w, y + 26);
        g.stroke();
        for (let i = 0; i < 18; i++) {
          g.strokeStyle = `rgba(255, 210, 150, ${0.04 + Math.random() * 0.05})`;
          g.beginPath();
          const yy = y + 4 + Math.random() * 18;
          g.moveTo(0, yy);
          g.bezierCurveTo(w * 0.3, yy + 2, w * 0.7, yy - 2, w, yy);
          g.stroke();
        }
      }
    }, 512, 512);
  }

  function panoramaTexture() {
    return makeCanvasTexture((g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#e4d3a0");
      sky.addColorStop(0.28, "#d2c08a");
      sky.addColorStop(0.55, "#8f9a62");
      sky.addColorStop(1, "#4d5a38");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(255, 244, 210, ${0.08 + Math.random() * 0.1})`;
        g.beginPath();
        g.ellipse(Math.random() * w, 40 + Math.random() * h * 0.28, 70 + Math.random() * 140, 18 + Math.random() * 30, 0, 0, Math.PI * 2);
        g.fill();
      }
      for (let y = h * 0.38; y < h; y += 7) {
        g.strokeStyle = `rgba(${70 + Math.random() * 40}, ${90 + Math.random() * 30}, ${50}, 0.18)`;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y);
        g.stroke();
      }
      for (let i = 0; i < 160; i++) {
        const x = Math.random() * w;
        const y = h * 0.4 + Math.random() * h * 0.52;
        g.fillStyle = `rgba(${46 + Math.random() * 30}, ${78 + Math.random() * 36}, ${38 + Math.random() * 16}, 0.72)`;
        g.beginPath();
        g.ellipse(x, y, 22 + Math.random() * 34, 10 + Math.random() * 12, Math.random() * 0.6, 0.35, Math.PI * 2 - 0.2);
        g.fill();
      }
      for (let i = 0; i < 48; i++) {
        const x = Math.random() * w;
        const y = h * 0.46 + Math.random() * h * 0.4;
        g.fillStyle = i % 2 ? "#efc0c8" : "#f3d2c4";
        for (let p = 0; p < 7; p++) {
          const a = (p / 7) * Math.PI * 2;
          g.beginPath();
          g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 4, 6, 3.2, a, 0, Math.PI * 2);
          g.fill();
        }
      }
      const fog = g.createLinearGradient(0, 0, 0, h);
      fog.addColorStop(0, "rgba(236, 220, 176, 0.28)");
      fog.addColorStop(0.45, "rgba(210, 196, 150, 0.08)");
      fog.addColorStop(1, "rgba(70, 78, 48, 0.18)");
      g.fillStyle = fog;
      g.fillRect(0, 0, w, h);
    }, 2048, 1024);
  }

  function makeWaterMaterial() {
    return new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uRipple: { value: new THREE.Vector3(0, 0, 0) },
        tReflection: { value: null },
        textureMatrix: { value: new THREE.Matrix4() },
        uDeep: { value: new THREE.Color("#0a1220") }
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorld;
        varying vec4 vReflectUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 1.8 + uTime * 0.7) * 0.016 + cos(p.y * 1.3 + uTime * 0.5) * 0.012;
          vec4 world = modelMatrix * vec4(p, 1.0);
          vWorld = world.xyz;
          vReflectUv = textureMatrix * world;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        uniform sampler2D tReflection;
        uniform float uTime;
        uniform vec3 uRipple;
        uniform vec3 uDeep;
        varying vec2 vUv;
        varying vec3 vWorld;
        varying vec4 vReflectUv;
        void main() {
          vec2 distort = vec2(
            sin(vUv.y * 48.0 + uTime * 0.9) + cos(vUv.x * 20.0 - uTime * 0.45),
            cos(vUv.x * 38.0 - uTime * 0.75) + sin(vUv.y * 18.0 + uTime * 0.55)
          ) * 0.0055;
          float d = distance(vWorld.xz, uRipple.xz);
          float ring = sin(d * 12.0 - uTime * 7.2) * exp(-d * 0.4) * max(uRipple.y, 0.0);
          vec2 uv = vReflectUv.xy / max(vReflectUv.w, 0.0001) + distort + ring * 0.02;
          vec3 refl = texture2D(tReflection, clamp(uv, 0.001, 0.999)).rgb;
          float wave = 0.5 + 0.5 * sin(vUv.x * 54.0 + uTime) * cos(vUv.y * 40.0 - uTime * 0.8);
          vec3 col = mix(uDeep, refl, 0.9 + wave * 0.06);
          col += vec3(0.62, 0.7, 0.82) * abs(ring) * 0.16;
          float towardMoon = smoothstep(8.0, -60.0, vWorld.z);
          float wobble = sin(vWorld.z * 1.7 + uTime * 0.65) * 0.08 + sin(vWorld.z * 6.4 - uTime * 1.3) * 0.03;
          float width = mix(0.55, 0.28, towardMoon);
          float lane = exp(-pow((vWorld.x - wobble) / width, 2.0));
          float spark = pow(0.5 + 0.5 * sin(vWorld.z * 17.0 + uTime * 2.8 + sin(vWorld.x * 8.0 + uTime) * 1.8), 2.6);
          float bands = pow(0.5 + 0.5 * sin(vWorld.z * 5.2 - uTime * 1.5 + sin(vWorld.z * 0.8) * 1.4), 2.2);
          float shimmer = 0.28 + spark * 0.7 + bands * 0.32;
          col += vec3(1.0, 0.94, 0.74) * lane * shimmer * (0.42 + towardMoon * 0.85);
          float moonPool = exp(-pow(vWorld.x * 1.15, 2.0) - pow((vWorld.z + 60.2) * 0.48, 2.0));
          col += vec3(1.0, 0.96, 0.82) * moonPool * (0.28 + spark * 0.12);
          gl_FragColor = vec4(col, 0.97);
        }
      `
    });
  }

  function setupReflection() {
    const pr = Math.min(window.devicePixelRatio, 1.5);
    reflectRT = new THREE.WebGLRenderTarget(
      Math.max(2, Math.floor(window.innerWidth * pr)),
      Math.max(2, Math.floor(window.innerHeight * pr))
    );
    mirrorCam = camera.clone();
    textureMatrix = new THREE.Matrix4();
    water.material.uniforms.tReflection.value = reflectRT.texture;
  }

  function renderReflection() {
    if (!reflectRT || !water) return;
    water.visible = false;
    if (lotus) lotus.visible = false;
    mirrorCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const target = camera.position.clone().add(dir);
    target.y *= -1;
    mirrorCam.up.set(0, -1, 0);
    mirrorCam.lookAt(target);
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCam.updateMatrixWorld(true);
    mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert();
    textureMatrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    textureMatrix.multiply(mirrorCam.projectionMatrix);
    textureMatrix.multiply(mirrorCam.matrixWorldInverse);
    water.material.uniforms.textureMatrix.value.copy(textureMatrix);
    renderer.setRenderTarget(reflectRT);
    renderer.clear();
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(null);
    water.visible = true;
    if (lotus) lotus.visible = true;
  }

  function fitTexture(src, material, portrait) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = portrait ? 1024 : 1400;
      c.height = portrait ? 1400 : 1024;
      const g = c.getContext("2d");
      g.fillStyle = "#111";
      g.fillRect(0, 0, c.width, c.height);
      const scale = Math.max(c.width / img.width, c.height / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    };
    img.src = src;
  }

  function makeLabel(text) {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 128;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = "rgba(239,226,191,0.9)";
    g.font = "42px Manrope, sans-serif";
    g.fillText(text, 8, 78);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(2.8, 0.35, 1);
    return sp;
  }

  function addFrame(item, z, wide) {
    const group = new THREE.Group();
    const side = item.side === "left" ? -1 : 1;
    const fw = wide ? 2.95 : 2.35;
    const fh = wide ? 2.2 : 3.15;
    group.position.set(side * 5.28, 2.28, z);
    group.rotation.y = side * -Math.PI / 2;

    const gold = new THREE.MeshStandardMaterial({ color: 0xc6a15a, metalness: 0.62, roughness: 0.32 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2118, roughness: 0.55 });
    group.add(new THREE.Mesh(new THREE.BoxGeometry(fw + 0.16, fh + 0.16, 0.08), gold));
    const lip = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.04, fh + 0.04, 0.05), dark);
    lip.position.z = 0.03;
    group.add(lip);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(fw - 0.08, fh - 0.08),
      new THREE.MeshBasicMaterial({ color: 0xf4efe4 })
    );
    art.position.z = 0.07;
    art.userData.item = item;
    group.add(art);
    fitTexture(item.image, art.material, !wide);

    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(wide ? 1.35 : 1.05, 0.035, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xe6d3a0, emissive: 0xffe2a8, emissiveIntensity: 1.4, metalness: 0.4, roughness: 0.3 })
    );
    lamp.position.set(0, fh * 0.5 + 0.28, 0.18);
    lamp.rotation.x = -0.35;
    group.add(lamp);

    const light = new THREE.SpotLight(0xffe2b0, 22, 9, 0.7, 0.5, 1.05);
    light.position.set(side * 4.55, 3.85, z);
    light.target = group;
    scene.add(light);
    scene.add(light.target);

    const glow = new THREE.PointLight(0xffd7a0, 1.6, 4.2, 2);
    glow.position.set(side * 4.9, 3.4, z);
    scene.add(glow);

    const label = makeLabel(item.title);
    label.position.set(side * 4.35, 3.85, z + (side < 0 ? 0.7 : -0.7));
    scene.add(label);

    scene.add(group);
    frames.push({ group, art, item, z, side, light });
  }

  function starGeometry(outer, inner) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
  }

  function makeStar(x, z, s, yaw) {
    const g = new THREE.Group();
    const star = new THREE.Mesh(
      starGeometry(0.2 * s, 0.082 * s),
      new THREE.MeshStandardMaterial({
        color: 0xfff1c4, roughness: 0.22, metalness: 0.28,
        emissive: 0xf0c56a, emissiveIntensity: 0.9, side: THREE.DoubleSide
      })
    );
    star.rotation.x = -Math.PI / 2 + 0.72;
    star.rotation.z = yaw;
    star.position.y = 0.08;
    g.add(star);

    const reflection = star.clone();
    reflection.material = star.material.clone();
    reflection.material.transparent = true;
    reflection.material.opacity = 0.32;
    reflection.material.emissiveIntensity = 0.2;
    reflection.scale.y = -1;
    reflection.position.y = -0.1;
    g.add(reflection);

    g.position.set(x, 0.02, z);
    g.userData.base = { x, z };
    scene.add(g);
    lilies.push(g);
  }

  function makeLotus() {
    const g = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xe8b7a6, roughness: 0.36, emissive: 0x6a4038, emissiveIntensity: 0.14,
      side: THREE.DoubleSide, transparent: true, opacity: 0.96
    });
    for (let ring = 0; ring < 4; ring++) {
      const count = 7 + ring * 2;
      for (let i = 0; i < count; i++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.16 + ring * 0.02, 0.95 - ring * 0.08, 7), petalMat);
        const a = (i / count) * Math.PI * 2 + ring * 0.2;
        const open = 0.08 + ring * 0.12;
        petal.position.set(Math.cos(a) * open, 0.48 + ring * 0.02, Math.sin(a) * open);
        petal.rotation.z = Math.cos(a) * (0.18 + ring * 0.16);
        petal.rotation.x = Math.sin(a) * (0.18 + ring * 0.16);
        petal.rotation.y = -a;
        g.add(petal);
      }
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xf0d48a, roughness: 0.4, emissive: 0x8a6a28, emissiveIntensity: 0.25 })
    );
    core.position.y = 0.62;
    g.add(core);
    g.position.set(0, 0.02, -70.6);
    g.scale.setScalar(2.2);
    scene.add(g);
    lotus = g;
  }

  function buildLilyRoom() {
    lilyRoom = new THREE.Group();
    const tex = panoramaTexture();
    tex.wrapS = THREE.RepeatWrapping;
    panorama = new THREE.Mesh(
      new THREE.CylinderGeometry(10.2, 10.2, 8.2, 64, 1, true),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
    );
    panorama.position.set(0, 2.6, -72);
    lilyRoom.add(panorama);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(7.4, 0.18, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0x1a140e, roughness: 0.7 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.08, -70.2);
    lilyRoom.add(rim);

    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(7.3, 48),
      new THREE.MeshStandardMaterial({ color: 0x3a4630, roughness: 0.35, metalness: 0.15 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(0, 0.02, -72);
    lilyRoom.add(pond);

    scene.add(lilyRoom);
    makeLotus();
  }

  function buildScene() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");
    hallFog = new THREE.FogExp2("#070b16", 0.018);
    lilyFog = new THREE.FogExp2("#cbb98a", 0.045);
    scene.fog = hallFog;

    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 160);
    camera.position.set(0, 1.62, 13);
    clock = new THREE.Clock();

    scene.add(new THREE.AmbientLight(0xa8b6d4, 0.42));
    scene.add(new THREE.HemisphereLight(0xc5d2ee, 0x2a2016, 0.46));
    const moon = new THREE.DirectionalLight(0xfff1d6, 0.42);
    moon.position.set(2, 8, 4);
    scene.add(moon);

    const hallLen = 78;
    const wallMap = wallTexture();
    wallMap.repeat.set(8, 2);
    const woodMap = woodTexture();
    woodMap.repeat.set(2, 18);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.78, color: 0xd5dcf0 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.62, color: 0xd8b48a });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x0c1220, roughness: 0.92 });

    const floorL = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, hallLen), woodMat);
    floorL.position.set(-4.35, -0.02, -hallLen / 2 + 12);
    const floorR = floorL.clone();
    floorR.position.x = 4.35;
    scene.add(floorL, floorR);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.8, hallLen), wallMat);
    wallL.position.set(-5.7, 3.3, -hallLen / 2 + 12);
    const wallR = wallL.clone();
    wallR.position.x = 5.7;
    scene.add(wallL, wallR);
    for (let z = 8; z > -60; z -= 8) {
      const washL = new THREE.PointLight(0x9eb0d8, 1.8, 9, 1.6);
      washL.position.set(-4.6, 3.2, z);
      const washR = washL.clone();
      washR.position.x = 4.6;
      scene.add(washL, washR);
    }

    const ceil = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, hallLen), ceilMat);
    ceil.position.set(0, 6.7, -hallLen / 2 + 12);
    scene.add(ceil);

    const endWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 6.8, 0.3), wallMat);
    endWall.position.set(0, 3.3, -64.2);
    scene.add(endWall);

    water = new THREE.Mesh(new THREE.PlaneGeometry(6.4, hallLen, 96, 180), makeWaterMaterial());
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.012, -hallLen / 2 + 12);
    water.renderOrder = 1;
    scene.add(water);
    setupReflection();

    const moonTex = new THREE.TextureLoader().load("assets/moon/moon.png");
    moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.15),
      new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, side: THREE.DoubleSide, depthWrite: false })
    );
    moonDisc.position.set(0, 4.48, -62.6);
    scene.add(moonDisc);
    moonOnWater = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 3.2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false, fog: false })
    );
    moonOnWater.rotation.x = -Math.PI / 2;
    moonOnWater.position.set(0, 0.1, -62.05);
    moonOnWater.renderOrder = 3;
    scene.add(moonOnWater);
    const moonImg = new Image();
    moonImg.onload = () => {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 768;
      const g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.save();
      g.translate(c.width / 2, c.height * 0.28);
      g.scale(1, -1);
      g.drawImage(moonImg, -250, -250, 500, 500);
      g.restore();
      const fade = g.createLinearGradient(0, 0, 0, c.height);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(0.08, "rgba(0,0,0,1)");
      fade.addColorStop(0.5, "rgba(0,0,0,0.85)");
      fade.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = fade;
      g.fillRect(0, 0, c.width, c.height);
      const moonReflectMap = new THREE.CanvasTexture(c);
      moonReflectMap.colorSpace = THREE.SRGBColorSpace;
      moonReflectMap.wrapS = THREE.ClampToEdgeWrapping;
      moonReflectMap.wrapT = THREE.ClampToEdgeWrapping;
      moonOnWater.material.map = moonReflectMap;
      moonOnWater.material.needsUpdate = true;
    };
    moonImg.src = "assets/moon/moon.png";
    const moonLight = new THREE.PointLight(0xdde6ff, 10, 22, 1.4);
    moonLight.position.set(0, 4.5, -60.5);
    scene.add(moonLight);

    data.frames.forEach((item, i) => addFrame(item, -1.6 - i * 6.1, i % 3 === 2));

    const finaleVideo = document.createElement("video");
    finaleVideo.src = "assets/acting/finale.mp4";
    finaleVideo.loop = true;
    finaleVideo.muted = true;
    finaleVideo.playsInline = true;
    finaleVideo.play().catch(() => {});
    const finaleTex = new THREE.VideoTexture(finaleVideo);
    finaleTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 3.16),
      new THREE.MeshBasicMaterial({ map: finaleTex })
    );
    screen.position.set(0, 2.2, -64.02);
    scene.add(screen);
    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 3.36, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xc6a15a, roughness: 0.34, metalness: 0.42 })
    );
    screenFrame.position.set(0, 2.2, -64.06);
    scene.add(screenFrame);
    const screenLight = new THREE.SpotLight(0xfff1d2, 28, 12, 0.55, 0.4, 1);
    screenLight.position.set(0, 4.6, -60.4);
    screenLight.target = screen;
    scene.add(screenLight, screenLight.target);
    state.finaleVideo = finaleVideo;

    buildLilyRoom();
    if (lilyRoom) lilyRoom.visible = false;
    if (lotus) lotus.visible = false;

    const dustGeo = new THREE.BufferGeometry();
    const dustCount = 420;
    const pos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 6.2;
      pos[i * 3 + 2] = 12 - Math.random() * 78;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0xf4efe4, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false
    }));
    scene.add(dust);

    path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.62, 13.2),
      new THREE.Vector3(0.08, 1.58, 4),
      new THREE.Vector3(-0.1, 1.58, -10),
      new THREE.Vector3(0.12, 1.6, -24),
      new THREE.Vector3(-0.08, 1.58, -38),
      new THREE.Vector3(0, 1.56, -50),
      new THREE.Vector3(0, 1.64, -55.2),
      new THREE.Vector3(0, 1.7, -57.6)
    ]);
  }

  function updatePhrase(t) {
    const hallT = clamp(t / 0.72, 0, 1);
    const idx = Math.min(data.phrases.length - 1, Math.floor(hallT * data.phrases.length));
    const local = (hallT * data.phrases.length) - idx;
    const show = t > 0.06 && t < 0.7 && local > 0.14 && local < 0.86;
    lakePhrase.textContent = data.phrases[idx];
    lakePhrase.classList.toggle("is-on", show && !state.focus);
    scrollHint.style.opacity = t < 0.04 ? "1" : "0";
    finaleCopy.hidden = t < 0.93;
    document.body.classList.toggle("is-lilies", t > 0.78);
    document.querySelector('[data-jump="gallery"]').classList.toggle("is-on", t < 0.74);
    document.querySelector('[data-jump="lilies"]').classList.toggle("is-on", t >= 0.74);
  }

  function openCaption(item) {
    state.focus = item;
    document.getElementById("capYear").textContent = item.year;
    document.getElementById("capTitle").textContent = item.title;
    document.getElementById("capMeta").textContent = item.meta;
    document.getElementById("capText").textContent = item.text;
    caption.hidden = false;
  }

  function closeCaption() {
    state.focus = null;
    caption.hidden = true;
  }

  function onPointer(e) {
    const x = e.clientX || 0;
    const y = e.clientY || 0;
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    state.pointer.x = (x / window.innerWidth) * 2 - 1;
    state.pointer.y = -(y / window.innerHeight) * 2 + 1;
    if (water) water.material.uniforms.uRipple.value.set(state.pointer.x * 2.4, 1, camera ? camera.position.z - 6 : 0);
  }

  function tryPick(e) {
    if (!state.entered || state.focus) return;
    const moved = Math.hypot((e.clientX || 0) - state.pointer.downX, (e.clientY || 0) - state.pointer.downY);
    if (moved > 6) return;
    state.pointer.x = ((e.clientX || 0) / window.innerWidth) * 2 - 1;
    state.pointer.y = -(((e.clientY || 0) / window.innerHeight) * 2 - 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera({ x: state.pointer.x, y: state.pointer.y }, camera);
    const hits = ray.intersectObjects(frames.map((f) => f.art));
    if (hits[0]) openCaption(hits[0].object.userData.item);
  }

  function startAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(audioCtx.destination);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 920;
    filter.connect(masterGain);
    const notes = [146.83, 196.0, 246.94, 293.66, 369.99, 440.0];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = i % 2 ? "sine" : "triangle";
      osc.frequency.value = freq;
      gain.gain.value = i < 2 ? 0.05 : 0.028;
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.035 + i * 0.012;
      lfoGain.gain.value = 0.018;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      lfo.start();
    });
    const melody = [293.66, 369.99, 329.63, 246.94, 293.66, 220.0];
    let step = 0;
    const playNote = () => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = melody[step % melody.length];
      const now = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.6);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 4.8);
      step += 1;
    };
    playNote();
    setInterval(playNote, 4200);
  }

  function setSound(on) {
    state.sound = on;
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    storySound.setAttribute("aria-pressed", on ? "true" : "false");
    if (!audioCtx) startAudio();
    if (audioCtx.state === "suspended") audioCtx.resume();
    masterGain.gain.linearRampToValueAtTime(on ? 0.08 : 0.0001, audioCtx.currentTime + 0.8);
    storyVideo.muted = !on;
  }

  function showStoryChapter(index) {
    const item = data.story.chapters[index];
    if (!item) return;
    storyYear.textContent = item.year;
    storyChapter.textContent = item.chapter;
    storyText.textContent = item.text;
    storyBar.style.setProperty("--p", `${((index + 1) / data.story.chapters.length) * 100}%`);
    const videoIndex = Math.min(
      data.story.videos.length - 1,
      Math.floor(index * data.story.videos.length / data.story.chapters.length)
    );
    if (storyVideo.dataset.i !== String(videoIndex)) {
      storyVideo.dataset.i = String(videoIndex);
      storyVideo.src = data.story.videos[videoIndex];
      storyVideo.play().catch(() => {});
    }
  }

  function finishStory() {
    if (state.storyDone) return;
    state.storyDone = true;
    storyVideo.pause();
    fade.hidden = false;
    requestAnimationFrame(() => fade.classList.add("is-on"));
    setTimeout(() => {
      story.hidden = true;
      document.body.classList.remove("is-story");
      startWalk();
      fade.classList.remove("is-on");
      setTimeout(() => { fade.hidden = true; }, 900);
    }, 900);
  }

  function startStory() {
    state.storyDone = false;
    state.storyChapter = 0;
    document.body.classList.add("is-story", "is-locked");
    story.hidden = false;
    intro.hidden = true;
    storyVideo.muted = !state.withSound;
    showStoryChapter(0);
    if (state.withSound) setSound(true);
  }

  function advanceStory(dir) {
    if (!state.storyStarted || state.storyDone) return;
    const now = performance.now();
    if (now - state.storyLock < 520) return;
    state.storyLock = now;
    const next = state.storyChapter + dir;
    if (next < 0) return;
    if (next >= data.story.chapters.length) {
      finishStory();
      return;
    }
    state.storyChapter = next;
    showStoryChapter(next);
  }

  function startWalk() {
    if (state.entered) return;
    state.entered = true;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-walk");
    experience.hidden = false;
    scrollTrack.hidden = false;
    works.hidden = false;
    if (!renderer) buildScene();
    if (state.withSound) setSound(true);
    window.scrollTo(0, 0);
    animate();
    onScroll();
  }

  function enter() {
    if (state.entered || state.storyStarted) return;
    state.storyStarted = true;
    startStory();
  }

  function worksStart() {
    return scrollTrack.offsetHeight;
  }

  function onScroll() {
    if (!state.entered) return;
    const max = scrollTrack.offsetHeight - window.innerHeight;
    const y = window.scrollY;
    if (y <= max) {
      document.body.classList.remove("is-works");
      experience.style.opacity = "1";
      experience.style.pointerEvents = "auto";
      state.target = clamp(y / max, 0, 1);
    } else {
      const fadeAmt = clamp(1 - (y - max) / (window.innerHeight * 0.45), 0, 1);
      experience.style.opacity = String(fadeAmt);
      experience.style.pointerEvents = fadeAmt < 0.05 ? "none" : "auto";
      state.target = 1;
      document.body.classList.toggle("is-works", fadeAmt < 0.25);
      const worksMax = Math.max(1, works.offsetHeight - window.innerHeight);
      const local = clamp((y - worksStart()) / worksMax, 0, 1);
      state.fanTarget = local * (data.gallery.length - 1);
    }
    paintWorks();
  }

  function jumpTo(kind) {
    const max = scrollTrack.offsetHeight - window.innerHeight;
    if (kind === "gallery") window.scrollTo({ top: 0, behavior: "smooth" });
    if (kind === "lilies" || kind === "finale") window.scrollTo({ top: max * 0.9, behavior: "smooth" });
    if (kind === "works") window.scrollTo({ top: worksStart() + 8, behavior: "smooth" });
  }

  function animate() {
    if (!state.entered) return;
    requestAnimationFrame(animate);
    const t = clock.getDelta();
    state.progress = lerp(state.progress, state.target, 1 - Math.pow(0.001, t));
    const p = path.getPointAt(clamp(state.progress, 0, 1));
    if (state.progress > 0.82) {
      const u = clamp((state.progress - 0.82) / 0.18, 0, 1);
      p.x = 0;
      p.y = lerp(1.66, 1.78, u);
      p.z = lerp(-52.4, -57.4, u);
    }
    if (state.focus) {
      const fr = frames.find((f) => f.item.id === state.focus.id);
      if (fr) {
        camera.position.x = lerp(camera.position.x, fr.side * 2.35, 0.06);
        camera.position.y = lerp(camera.position.y, 2.15, 0.06);
        camera.position.z = lerp(camera.position.z, fr.z + 0.15, 0.06);
        camera.lookAt(fr.side * 5.28, 2.2, fr.z);
      }
    } else {
      camera.position.x = lerp(camera.position.x, p.x + state.pointer.x * 0.16, 0.08);
      camera.position.y = lerp(camera.position.y, p.y + state.pointer.y * 0.07, 0.08);
      camera.position.z = lerp(camera.position.z, p.z, 0.08);
      if (state.progress > 0.84) {
        camera.lookAt(state.pointer.x * 0.12, 2.15, -64.02);
      } else {
        const lookZ = camera.position.z - 8;
        camera.lookAt(state.pointer.x * 0.28, 1.7, lookZ);
      }
    }

    scene.fog = hallFog;
    scene.background = new THREE.Color("#070b14");

    if (water) water.material.uniforms.uTime.value += t;
    if (moonOnWater) {
      moonOnWater.position.x = Math.sin(clock.elapsedTime * 0.7) * 0.05;
      moonOnWater.material.opacity = 0.94 + Math.sin(clock.elapsedTime * 1.4) * 0.04;
    }
    renderReflection();

    frames.forEach((fr) => {
      const near = Math.abs(camera.position.z - fr.z) < 7;
      fr.light.intensity = near ? 16 : 7;
    });

    updatePhrase(state.progress);
    renderer.render(scene, camera);
  }

  function yearsWithPhotos() {
    return [...new Set(data.gallery.map((item) => item.year))];
  }

  function renderTimeline() {
    const years = [];
    for (let y = 2010; y <= 2026; y++) years.push(y);
    const filled = new Set(yearsWithPhotos());
    worksTimeline.innerHTML = years.map((y) => {
      const label = y === 2010 || y === 2015 || y === 2020 || y === 2026 || y % 5 === 0;
      return `<button type="button" data-year="${y}" class="${label ? "is-label" : ""} ${y % 5 === 0 ? "is-five" : ""} ${filled.has(y) ? "" : "is-empty"}"><strong>${y}</strong></button>`;
    }).join("");
    worksTimeline.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const year = Number(btn.dataset.year);
      const idx = data.gallery.findIndex((item) => item.year === year);
      const target = idx >= 0 ? idx : data.gallery.findIndex((item) => item.year >= year);
      const photo = target < 0 ? data.gallery.length - 1 : target;
      const worksMax = Math.max(1, works.offsetHeight - window.innerHeight);
      const top = worksStart() + (photo / Math.max(1, data.gallery.length - 1)) * worksMax;
      window.scrollTo({ top, behavior: "smooth" });
    });
    buildFan();
    paintWorks();
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function punchBlack(img, threshold) {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] < threshold && d[i + 1] < threshold && d[i + 2] < threshold) d[i + 3] = 0;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
  }

  function cropOpaque(canvas) {
    const ctx = canvas.getContext("2d");
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    const pad = 4;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(canvas.width - 1, maxX + pad);
    maxY = Math.min(canvas.height - 1, maxY + pad);
    const out = document.createElement("canvas");
    out.width = Math.max(1, maxX - minX + 1);
    out.height = Math.max(1, maxY - minY + 1);
    out.getContext("2d").drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  function openingRect(canvas) {
    const ctx = canvas.getContext("2d");
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const cx = Math.floor(canvas.width / 2);
    const cy = Math.floor(canvas.height / 2);
    const clear = (x, y) => pixels[(y * canvas.width + x) * 4 + 3] < 20;
    let left = cx;
    let right = cx;
    let top = cy;
    let bottom = cy;
    while (left > 0 && clear(left, cy)) left--;
    while (right < canvas.width - 1 && clear(right, cy)) right++;
    while (top > 0 && clear(cx, top)) top--;
    while (bottom < canvas.height - 1 && clear(cx, bottom)) bottom++;
    return {
      x: left + 2,
      y: top + 2,
      w: Math.max(8, right - left - 4),
      h: Math.max(8, bottom - top - 4)
    };
  }

  function drawCover(ctx, img, rect) {
    const scale = Math.max(rect.w / img.width, rect.h / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.drawImage(img, rect.x + (rect.w - w) / 2, rect.y + (rect.h - h) / 2, w, h);
    ctx.restore();
  }

  const frameCache = {};
  async function framedPhoto(photoSrc, frameSrc) {
    if (!frameCache[frameSrc]) {
      const frameImg = await loadImage(frameSrc);
      frameCache[frameSrc] = cropOpaque(punchBlack(frameImg, 28));
    }
    const frame = frameCache[frameSrc];
    const photo = await loadImage(photoSrc);
    const canvas = document.createElement("canvas");
    canvas.width = frame.width;
    canvas.height = frame.height;
    const ctx = canvas.getContext("2d");
    drawCover(ctx, photo, openingRect(frame));
    ctx.drawImage(frame, 0, 0);
    return canvas.toDataURL("image/png");
  }

  function cutoutTexture(url, threshold) {
    return loadImage(url).then((img) => {
      const canvas = punchBlack(img, threshold);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    });
  }

  function buildFan() {
    worksStage.innerHTML = data.gallery.map((item, i) => `
      <button class="works__card" type="button" data-i="${i}">
        <img src="${item.image}" alt="${item.title}" />
      </button>
    `).join("");
    data.gallery.forEach((item, i) => {
      const frame = data.framesGallery[i % data.framesGallery.length];
      framedPhoto(item.image, frame).then((src) => {
        const img = worksStage.querySelector(`[data-i="${i}"] img`);
        if (img) img.src = src;
      }).catch(() => {});
    });
    worksStage.querySelectorAll(".works__card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.i);
        if (Math.abs(i - state.fan) < 0.45) openPhoto(data.gallery[i]);
        else {
          const worksMax = Math.max(1, works.offsetHeight - window.innerHeight);
          window.scrollTo({ top: worksStart() + (i / Math.max(1, data.gallery.length - 1)) * worksMax, behavior: "smooth" });
        }
      });
    });
  }

  function paintWorks() {
    if (!worksStage.children.length) return;
    state.fan = lerp(state.fan, state.fanTarget, 0.12);
    const index = Math.round(clamp(state.fan, 0, data.gallery.length - 1));
    const current = data.gallery[index];
    state.photo = index;
    state.year = current.year;
    worksYear.textContent = String(current.year);
    worksTitle.textContent = data.projects[index % data.projects.length];
    worksMeta.innerHTML = `${current.title}<br />${current.meta}`;
    worksCount.innerHTML = `No. ${String(index + 1).padStart(2, "0")}<br />of ${String(data.gallery.length).padStart(2, "0")}`;
    [...worksTimeline.querySelectorAll("button")].forEach((b) => {
      b.classList.toggle("is-on", Number(b.dataset.year) === current.year);
    });

    const cards = [...worksStage.querySelectorAll(".works__card")];
    cards.forEach((card, i) => {
      const h = i - state.fan;
      const abs = Math.abs(h);
      if (abs > 2.35) {
        card.style.opacity = "0";
        card.style.pointerEvents = "none";
        return;
      }
      const rot = Math.min(72, Math.min(abs, 1) * 50 + Math.max(0, abs - 1) * 8) * Math.sign(h || 1);
      const x = h * 210;
      const z = -abs * 90 - (abs > 1 ? (abs - 1) * 28 : 0);
      const y = abs * 6;
      card.style.opacity = String(clamp(1 - abs * 0.12, 0.25, 1));
      card.style.pointerEvents = "auto";
      card.style.zIndex = String(20 - Math.round(abs * 2));
      card.style.filter = `brightness(${clamp(1 - abs * 0.12, 0.55, 1)})`;
      card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${-rot}deg)`;
    });
  }

  function openPhoto(item) {
    lbBody.innerHTML = `<img src="${item.image}" alt="${item.title}" />`;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbBody.innerHTML = "";
  }

  function tickFan() {
    if (state.entered) paintWorks();
    requestAnimationFrame(tickFan);
  }

  enterBtn.addEventListener("pointermove", (e) => {
    const box = enterBtn.getBoundingClientRect();
    const dx = ((e.clientX - box.left) / box.width - 0.5) * 16;
    const dy = ((e.clientY - box.top) / box.height - 0.5) * 16;
    enterBtn.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
  });
  enterBtn.addEventListener("pointerleave", () => {
    enterBtn.style.transform = "";
  });
  enterBtn.addEventListener("click", enter);
  introSound.addEventListener("click", () => {
    state.withSound = !state.withSound;
    introSound.setAttribute("aria-pressed", state.withSound ? "true" : "false");
    introSound.textContent = state.withSound ? "Sound on" : "Sound off";
  });
  storySkip.addEventListener("click", finishStory);
  storySound.addEventListener("click", () => setSound(!state.sound));
  soundBtn.addEventListener("click", () => setSound(!state.sound));
  document.getElementById("capClose").addEventListener("click", closeCaption);
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("toStart").addEventListener("click", (e) => {
    e.preventDefault();
    jumpTo("gallery");
    closeCaption();
  });
  document.getElementById("backToHall").addEventListener("click", () => jumpTo("lilies"));
  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => jumpTo(btn.dataset.jump));
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerdown", (e) => {
    state.pointer.downX = e.clientX; state.pointer.downY = e.clientY;
  });
  canvas.addEventListener("pointerup", tryPick);
  window.addEventListener("wheel", (e) => {
    if (!state.storyStarted || state.storyDone) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 8) return;
    advanceStory(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  let storySwipeY = null;
  story.addEventListener("pointerdown", (e) => {
    if (!state.storyStarted || state.storyDone) return;
    if (e.target.closest("button")) return;
    storySwipeY = e.clientY;
  });
  story.addEventListener("pointerup", (e) => {
    if (storySwipeY == null) return;
    const dy = storySwipeY - e.clientY;
    storySwipeY = null;
    if (Math.abs(dy) < 40) return;
    advanceStory(dy > 0 ? 1 : -1);
  });
  story.addEventListener("pointercancel", () => { storySwipeY = null; });
  window.addEventListener("resize", () => {
    if (!renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (reflectRT) {
      const pr = Math.min(window.devicePixelRatio, 1.5);
      reflectRT.setSize(Math.max(2, Math.floor(window.innerWidth * pr)), Math.max(2, Math.floor(window.innerHeight * pr)));
    }
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeCaption(); closeLightbox(); }
    if (state.storyStarted && !state.storyDone && (e.key === "ArrowDown" || e.key === " " || e.key === "PageDown")) {
      e.preventDefault();
      advanceStory(1);
    }
    if (state.storyStarted && !state.storyDone && (e.key === "ArrowUp" || e.key === "PageUp")) {
      e.preventDefault();
      advanceStory(-1);
    }
  });

  function sizeTracks() {
    scrollTrack.style.height = `${Math.round(window.innerHeight * 12)}px`;
    works.style.height = `${Math.round(window.innerHeight * Math.max(10, data.gallery.length * 0.28))}px`;
  }

  sizeTracks();
  window.addEventListener("resize", sizeTracks);
  renderTimeline();
  runPreloader();
  tickFan();
})();
