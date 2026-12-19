import * as T from "three";
export function mount(canvas, state) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.z = 6;
  const geo = new T.PlaneGeometry(22, 8, 200, 50),
    p = geo.attributes.position;
  const mat = new T.MeshPhongMaterial({
    specular: 0xb47963,
    shininess: 28,
    side: T.DoubleSide,
  });
  scene.add(new T.Mesh(geo, mat), new T.AmbientLight(0xffffff, 0.38));
  const key = new T.DirectionalLight(0xffe2cf, 1.7);
  key.position.set(-3, 4, 3);
  scene.add(key);
  const gems = new T.InstancedMesh(
    new T.OctahedronGeometry(0.015),
    new T.MeshBasicMaterial({ color: 0xffdfa4 }),
    80,
  );
  scene.add(gems);
  const obj = new T.Object3D();
  let visible = true;
  const observer = new IntersectionObserver(
    ([e]) => (visible = e.isIntersecting),
  );
  observer.observe(canvas);
  let phase = 0,
    x = 0,
    y = 0,
    t = 0,
    last = 0,
    old;
  function move(e) {
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
  }
  function resize() {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    old = null;
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move);
  renderer.setAnimationLoop((now) => {
    const { paused, color } = state.current;
    if (
      !visible ||
      document.hidden ||
      (paused && old === color) ||
      now - last < 32
    )
      return;
    if (!paused) t += Math.min(now - last, 70) * 0.00045;
    last = now;
    old = color;
    mat.color.lerp(new T.Color(color), paused ? 1 : 0.105);
    phase += ((state.current.i || 0) * 2 - phase) * (paused ? 1 : 0.084);
    camera.position.x += (x * 0.45 - camera.position.x) * 0.06;
    camera.position.y += (y * 0.24 - camera.position.y) * 0.06;
    for (let n = 0; n < p.count; n++) {
      const a = p.getX(n),
        b = p.getY(n),
        u =
          a +
          phase +
          0.55 * Math.sin(b * 0.9 + a * 0.6 + t) +
          0.24 * Math.cos(b * 1.3 - t);
      p.setZ(
        n,
        0.32 * Math.sin(u * 3) +
          0.065 * Math.sin(u * 7 + t) +
          0.17 * Math.cos(b * 2 + a + t),
      );
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
    for (let n = 0; n < 80; n++) {
      obj.position.set(
        5 * Math.sin(n * 43) + 0.22 * Math.cos(n + t),
        ((n * 1.73 + t * 0.32) % 5) - 2.5,
        1 + (n % 4) * 0.39,
      );
      obj.scale.setScalar(0.5 + 0.42 * Math.sin(n + t * 3));
      obj.rotation.set(n, t, n + t);
      obj.updateMatrix();
      gems.setMatrixAt(n, obj.matrix);
    }
    gems.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  });
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
    renderer.setAnimationLoop(null);
    geo.dispose();
    mat.dispose();
    gems.geometry.dispose();
    gems.material.dispose();
    gems.dispose();
    renderer.dispose();
  };
}
