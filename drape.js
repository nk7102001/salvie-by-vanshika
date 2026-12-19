import * as T from "three";

export function mountDrape(canvas, state) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  cam.position.z = 5;
  const silk = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    shininess: 25,
    specular: 0xd39e92,
  });
  const trim = new T.MeshPhongMaterial({
    color: 0xe2bb82,
    side: T.DoubleSide,
    shininess: 44,
  });
  const sheet = new T.PlaneGeometry(2, 1, 144, 28);
  const rim = new T.PlaneGeometry(2, 1, 144, 1);
  scene.add(
    new T.Mesh(sheet, silk),
    new T.Mesh(rim, trim),
    new T.AmbientLight(0xffe1d4, 0.5),
  );
  for (const [x, y, z, power] of [
    [-3, 5, 2, 2.2],
    [2, 1, 1, 1.25],
  ]) {
    const light = new T.DirectionalLight(0xfff2df, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const petal = new T.SphereGeometry(1, 16, 10);
  const pos = petal.attributes.position;
  for (let n = 0; n < pos.count; n++) {
    const x = pos.getX(n),
      y = pos.getY(n);
    pos.setXYZ(
      n,
      x * (0.69 + y * 0.24),
      y,
      pos.getZ(n) * 0.075 + 0.4 * x * x + 0.27 * y * y,
    );
  }
  petal.computeVertexNormals();
  const petals = new T.InstancedMesh(petal, silk, 19),
    obj = new T.Object3D();
  scene.add(petals);
  let aspect = 1,
    t = 0,
    last = 0,
    index = -1,
    travel = 0,
    tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    visible = true;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    aspect = w / h;
    cam.left = -aspect;
    cam.right = aspect;
    cam.updateProjectionMatrix();
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.setSize(w, h, false);
    index = -1;
  }
  function move(e) {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("resize", resize);
  resize();
  const target = new T.Color();
  function fold(geo, edge) {
    const p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const u = (j % 145) / 144,
        v = Math.floor(j / 145) / (edge ? 1 : 28);
      const a = u * 9 + t * 0.8 + x * 0.5;
      const crest =
        -0.91 +
        0.12 * Math.sin(a) +
        0.22 * Math.cos(5 * u + t * 0.6) +
        0.4 * Math.pow(u, 5) +
        travel * 0.29 * Math.sin(u * 5) +
        y * 0.08;
      const d = edge ? v * 0.004 : v * 0.81;
      const z =
        0.12 * Math.sin(a * 1.35 + d * 8) +
        0.045 * Math.cos(a * 2.15 - d * 13) +
        0.024 * Math.sin(24 * u + d * 30 + t);
      p.setXYZ(j, (u * 2 - 1) * aspect, crest - d, z + (edge ? 0.009 : 0));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  }
  r.setAnimationLoop((now) => {
    const { paused, i = 0, color } = state.current;
    if (
      !visible ||
      document.hidden ||
      now - last < 32 ||
      (paused && index === i)
    )
      return;
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    if (index !== i) {
      travel = index < 0 || paused ? 0 : 1;
      index = i;
      target.set(color).multiplyScalar(1.45);
    }
    if (!paused) {
      t += dt * 0.65;
      travel *= Math.exp(-dt * 3);
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
    }
    silk.color.lerp(target, paused ? 1 : 0.1);
    fold(sheet, false);
    fold(rim, true);
    for (let n = 0; n < 19; n++) {
      const a = n * 2.4,
        depth = (n % 5) / 5;
      const fx = (n * 0.618 + 0.06 * Math.sin(t + a) + travel * 0.2 + 1) % 1;
      const fy = 1.16 - ((n * 0.853 + t * (0.08 + depth * 0.15)) % 2.32);
      const avoid = fx > 0.5 && fx < 0.82 && fy > -0.3;
      obj.position.set(
        (fx * 2 - 1) * aspect + x * 0.12 * depth,
        fy + y * 0.1 * depth,
        0.5 + depth,
      );
      obj.rotation.set(a + t, t * 1.4 + a * 2, a + t * 0.65);
      obj.scale.setScalar((0.015 + 0.046 * depth) * (avoid ? 0.12 : 1));
      obj.updateMatrix();
      petals.setMatrixAt(n, obj.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
    r.render(scene, cam);
  });
  return () => {
    observer.disconnect();
    r.setAnimationLoop(null);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", resize);
    for (const resource of [sheet, rim, petal, petals, silk, trim, r])
      resource.dispose();
  };
}
