/*
 * CraftVoxel —— 开源体素沙盒原型
 * 纯 JavaScript + Three.js(r128)，无构建步骤，直接浏览器运行。
 * 操作：WASD 移动 / 空格跳跃 / 鼠标视角 / 左键破坏 / 右键放置 / 1-7 选方块
 */
(function () {
  'use strict';

  // ---------- 常量与方块定义 ----------
  const WORLD = 48;          // 地面边长（方块）
  const HALF = WORLD / 2;
  const MAX_Y = 32;
  const REACH = 6;

  const BLOCKS = {
    1: { name: '草方块', color: 0x6ab04c },
    2: { name: '泥土',   color: 0x8d6e4a },
    3: { name: '石头',   color: 0x8a8a8a },
    4: { name: '沙子',   color: 0xdcd29a },
    5: { name: '木头',   color: 0x9c7b4f },
    6: { name: '树叶',   color: 0x4e9a3f },
    7: { name: '木板',   color: 0xc9a86a }
  };
  const HOTBAR = [1, 2, 3, 4, 5, 6, 7];

  // 面表：方向、四角顶点、明暗系数
  const FACES = [
    { dir: [1, 0, 0],  shade: 0.85, corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { dir: [-1, 0, 0], shade: 0.85, corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
    { dir: [0, 1, 0],  shade: 1.00, corners: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] },
    { dir: [0, -1, 0], shade: 0.60, corners: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]] },
    { dir: [0, 0, 1],  shade: 0.90, corners: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
    { dir: [0, 0, -1], shade: 0.90, corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] }
  ];

  const key = (x, y, z) => x + ',' + y + ',' + z;
  const world = new Map(); // key -> blockId

  // ---------- 简易确定性噪声（地形） ----------
  function heightAt(x, z) {
    const h = 4
      + 2.2 * Math.sin(x * 0.28)
      + 2.0 * Math.cos(z * 0.25)
      + 1.4 * Math.sin((x + z) * 0.16)
      + 0.8 * Math.cos((x - z) * 0.11);
    return Math.max(1, Math.min(MAX_Y - 6, Math.floor(h)));
  }
  function hash2(x, z) {
    let n = (x * 374761393 + z * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  // ---------- 世界生成 ----------
  function generateWorld() {
    world.clear();
    for (let x = -HALF; x < HALF; x++) {
      for (let z = -HALF; z < HALF; z++) {
        const h = heightAt(x, z);
        for (let y = 0; y <= h; y++) {
          let id;
          if (y === 0) id = 3;
          else if (y === h) id = (h <= 3 ? 4 : 1);
          else if (y >= h - 2) id = 2;
          else id = 3;
          world.set(key(x, y, z), id);
        }
        // 随机种树（确定性）
        if (h > 3 && hash2(x, z) > 0.985) {
          const trunk = 3 + Math.floor(hash2(z, x) * 2);
          for (let t = 1; t <= trunk; t++) world.set(key(x, h + t, z), 5);
          const ly = h + trunk;
          for (let dx = -2; dx <= 2; dx++)
            for (let dz = -2; dz <= 2; dz++)
              for (let dy = -1; dy <= 1; dy++) {
                if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy) > 3) continue;
                if (dx === 0 && dz === 0 && dy <= 0) continue;
                const k = key(x + dx, ly + dy, z + dz);
                if (!world.has(k)) world.set(k, 6);
              }
        }
      }
    }
  }

  function solid(x, y, z) { return world.has(key(x, y, z)); }

  // ---------- Three.js 场景 ----------
  let scene, camera, renderer, sun, hemi;
  let meshes = [];
  const player = {
    pos: new THREE.Vector3(0, 12, 0),
    vel: new THREE.Vector3(0, 0, 0),
    yaw: 0, pitch: 0,
    onGround: false,
    w: 0.6, h: 1.8
  };
  const keys = {};
  let locked = false;
  let selected = 0;
  let lastTime = performance.now();

  function initThree() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9fc5e8);
    scene.fog = new THREE.Fog(0x9fc5e8, 24, 70);

    camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 200);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    document.getElementById('game').appendChild(renderer.domElement);

    hemi = new THREE.HemisphereLight(0xffffff, 0x6b8f5a, 0.75);
    scene.add(hemi);
    sun = new THREE.DirectionalLight(0xffffff, 0.7);
    sun.position.set(30, 50, 20);
    scene.add(sun);

    addEventListener('resize', () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });
  }

  // ---------- 几何体构建（按方块类型分桶，剔除隐藏面） ----------
  function buildWorldMesh() {
    meshes.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
    meshes = [];

    const buckets = {};
    Object.keys(BLOCKS).forEach(id => buckets[id] = { pos: [], col: [] });

    const c = new THREE.Color();
    world.forEach((id, k) => {
      const [x, y, z] = k.split(',').map(Number);
      const b = BLOCKS[id];
      c.setHex(b.color);
      FACES.forEach(f => {
        const nx = x + f.dir[0], ny = y + f.dir[1], nz = z + f.dir[2];
        if (solid(nx, ny, nz)) return; // 邻接实心面剔除
        const bucket = buckets[id];
        const shade = f.shade;
        const verts = [0, 1, 2, 0, 2, 3];
        verts.forEach(vi => {
          const v = f.corners[vi];
          bucket.pos.push(x + v[0], y + v[1], z + v[2]);
          bucket.col.push(c.r * shade, c.g * shade, c.b * shade);
        });
      });
    });

    Object.keys(buckets).forEach(id => {
      const bk = buckets[id];
      if (!bk.pos.length) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(bk.pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(bk.col, 3));
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);
      meshes.push(mesh);
    });
  }

  // ---------- 碰撞检测 ----------
  function aabbHits(px, py, pz) {
    const minX = Math.floor(px - player.w / 2), maxX = Math.floor(px + player.w / 2);
    const minY = Math.floor(py), maxY = Math.floor(py + player.h);
    const minZ = Math.floor(pz - player.w / 2), maxZ = Math.floor(pz + player.w / 2);
    for (let x = minX; x <= maxX; x++)
      for (let y = minY; y <= maxY; y++)
        for (let z = minZ; z <= maxZ; z++)
          if (solid(x, y, z)) return true;
    return false;
  }

  // ---------- 体素射线（DDA） ----------
  function raycast() {
    const o = camera.position;
    const d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
    const stepX = Math.sign(d.x), stepY = Math.sign(d.y), stepZ = Math.sign(d.z);
    const tDeltaX = d.x === 0 ? Infinity : Math.abs(1 / d.x);
    const tDeltaY = d.y === 0 ? Infinity : Math.abs(1 / d.y);
    const tDeltaZ = d.z === 0 ? Infinity : Math.abs(1 / d.z);
    let tMaxX = d.x === 0 ? Infinity : ((stepX > 0 ? x + 1 - o.x : o.x - x) / Math.abs(d.x));
    let tMaxY = d.y === 0 ? Infinity : ((stepY > 0 ? y + 1 - o.y : o.y - y) / Math.abs(d.y));
    let tMaxZ = d.z === 0 ? Infinity : ((stepZ > 0 ? z + 1 - o.z : o.z - z) / Math.abs(d.z));
    let nx = 0, ny = 0, nz = 0;
    let t = 0;
    for (let i = 0; i < REACH * 4; i++) {
      if (solid(x, y, z)) return { x, y, z, nx, ny, nz };
      if (tMaxX < tMaxY && tMaxX < tMaxZ) {
        x += stepX; t = tMaxX; tMaxX += tDeltaX; nx = -stepX; ny = 0; nz = 0;
      } else if (tMaxY < tMaxZ) {
        y += stepY; t = tMaxY; tMaxY += tDeltaY; nx = 0; ny = -stepY; nz = 0;
      } else {
        z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -stepZ;
      }
      if (t > REACH) return null;
    }
    return null;
  }

  // ---------- 交互 ----------
  function breakBlock() {
    const hit = raycast();
    if (!hit) return;
    world.delete(key(hit.x, hit.y, hit.z));
    buildWorldMesh();
    saveWorld();
  }
  function placeBlock() {
    const hit = raycast();
    if (!hit) return;
    const x = hit.x + hit.nx, y = hit.y + hit.ny, z = hit.z + hit.nz;
    if (y < 0 || y > MAX_Y) return;
    if (solid(x, y, z)) return;
    // 不要放进玩家身体
    const oldPos = player.pos;
    player.pos.set(oldPos.x, y, oldPos.z);
    const test = { x, y, z };
    const overlap = !(
      x + 1 <= oldPos.x - player.w / 2 || x >= oldPos.x + player.w / 2 ||
      z + 1 <= oldPos.z - player.w / 2 || z >= oldPos.z + player.w / 2 ||
      y + 1 <= oldPos.y || y >= oldPos.y + player.h
    );
    player.pos.copy(oldPos);
    if (overlap) return;
    world.set(key(x, y, z), HOTBAR[selected]);
    buildWorldMesh();
    saveWorld();
  }

  // ---------- 存档（localStorage） ----------
  const SAVE_KEY = 'craftvoxel_world_v1';
  function saveWorld() {
    try {
      const data = {};
      world.forEach((v, k) => { data[k] = v; });
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) { /* 存储不可用时忽略 */ }
  }
  function loadWorld() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      Object.keys(data).forEach(k => world.set(k, data[k]));
      return true;
    } catch (e) { return false; }
  }
  function resetWorld() {
    localStorage.removeItem(SAVE_KEY);
    generateWorld();
    buildWorldMesh();
    spawnPlayer();
  }

  function spawnPlayer() {
    const h = heightAt(0, 0);
    player.pos.set(0.5, h + 1.01, 0.5);
    player.vel.set(0, 0, 0);
  }

  // ---------- 输入 ----------
  function bindInput() {
    document.addEventListener('keydown', e => {
      keys[e.code] = true;
      if (e.code >= 'Digit1' && e.code <= 'Digit7') {
        selected = Number(e.code.slice(5)) - 1;
        refreshHotbar();
      }
      if (e.code === 'KeyR' && e.shiftKey) resetWorld();
    });
    document.addEventListener('keyup', e => { keys[e.code] = false; });

    const canvas = renderer.domElement;
    const intro = document.getElementById('intro');
    canvas.addEventListener('click', () => { if (!locked) canvas.requestPointerLock(); });
    intro.addEventListener('click', () => canvas.requestPointerLock());

    document.addEventListener('pointerlockchange', () => {
      locked = document.pointerLockElement === canvas;
      intro.style.display = locked ? 'none' : 'flex';
    });
    document.addEventListener('mousemove', e => {
      if (!locked) return;
      player.yaw -= e.movementX * 0.0022;
      player.pitch -= e.movementY * 0.0022;
      player.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, player.pitch));
    });
    document.addEventListener('mousedown', e => {
      if (!locked) return;
      if (e.button === 0) breakBlock();
      else if (e.button === 2) placeBlock();
    });
    document.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- 快捷栏 UI ----------
  function refreshHotbar() {
    const bar = document.getElementById('hotbar');
    bar.innerHTML = '';
    HOTBAR.forEach((id, i) => {
      const d = document.createElement('div');
      d.className = 'slot' + (i === selected ? ' active' : '');
      d.style.background = '#' + BLOCKS[id].color.toString(16).padStart(6, '0');
      d.title = BLOCKS[id].name + '（' + (i + 1) + '）';
      d.addEventListener('click', () => { selected = i; refreshHotbar(); });
      bar.appendChild(d);
    });
    document.getElementById('curblock').textContent = BLOCKS[HOTBAR[selected]].name;
  }

  // ---------- 主循环 ----------
  function update(dt) {
    const speed = keys['ShiftLeft'] ? 7.5 : 4.6;
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const move = new THREE.Vector3();
    if (keys['KeyW']) move.add(fwd);
    if (keys['KeyS']) move.sub(fwd);
    if (keys['KeyD']) move.add(right);
    if (keys['KeyA']) move.sub(right);
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed);

    player.vel.x = move.x;
    player.vel.z = move.z;
    player.vel.y -= 24 * dt;
    if (player.vel.y < -30) player.vel.y = -30;
    if (keys['Space'] && player.onGround) { player.vel.y = 8.2; player.onGround = false; }

    // 分轴碰撞
    const p = player.pos;
    p.x += player.vel.x * dt;
    if (aabbHits(p.x, p.y, p.z)) { p.x -= player.vel.x * dt; player.vel.x = 0; }
    p.z += player.vel.z * dt;
    if (aabbHits(p.x, p.y, p.z)) { p.z -= player.vel.z * dt; player.vel.z = 0; }
    p.y += player.vel.y * dt;
    player.onGround = false;
    if (aabbHits(p.x, p.y, p.z)) {
      if (player.vel.y < 0) player.onGround = true;
      p.y -= player.vel.y * dt;
      player.vel.y = 0;
    }
    if (p.y < -10) spawnPlayer();

    camera.position.set(p.x, p.y + 1.62, p.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  }

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (locked) update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  // ---------- 启动 ----------
  function boot() {
    initThree();
    if (!loadWorld()) generateWorld();
    buildWorldMesh();
    spawnPlayer();
    bindInput();
    refreshHotbar();
    loop(performance.now());
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
