import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { API_ORIGIN } from "../../../shared/config/origin";

export function modelSource(value?: string) {
  if (!value) return undefined;
  return API_ORIGIN + "/media/" + value.split("/").map(encodeURIComponent).join("/");
}

function defaultModel() {
  const rack = new THREE.Group();
  const chassis = new THREE.MeshStandardMaterial({ color: 0x607687, metalness: 0.4 });
  const indicator = new THREE.MeshStandardMaterial({ color: 0x43e288, emissive: 0x13663a });
  for (let row = -1; row <= 1; row++) {
    const unit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.25), chassis);
    unit.position.y = row * 0.53;
    rack.add(unit);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.04), indicator);
    light.position.set(0.85, row * 0.53, 0.63);
    rack.add(light);
  }
  return rack;
}

function disposeModel(model: THREE.Object3D) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      for (const resource of Object.values(material)) {
        if (resource instanceof THREE.Texture) resource.dispose();
      }
      material.dispose();
    }
  });
}

interface ModelProps {
  src?: string;
  angleX?: number;
  angleY?: number;
  className?: string;
  height?: number;
}

export function ComponentModel({ src, angleX = 0, angleY = 0, className, height }: ModelProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const updateAngles = useRef<(x: number, y: number) => void>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    setError("");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, antialias: true });
    } catch {
      setError("Для просмотра 3D-модели нужен WebGL.");
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x17232c);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
    camera.position.set(2, 1.3, 5);
    camera.lookAt(0, 0, 0);
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(3, 4, 5);
    const pivot = new THREE.Group();
    scene.add(pivot, light, new THREE.HemisphereLight(0xffffff, 0x506270, 2));

    const draw = () => renderer.render(scene, camera);
    const resize = () => {
      const width = element.clientWidth || 1;
      const height = element.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    updateAngles.current = (x, y) => {
      pivot.rotation.set(THREE.MathUtils.degToRad(x), THREE.MathUtils.degToRad(y), 0);
      draw();
    };

    let disposed = false;
    function show(model: THREE.Object3D) {
      if (disposed) {
        disposeModel(model);
        return;
      }
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3()).length() || 1;
      const center = bounds.getCenter(new THREE.Vector3());
      const frame = new THREE.Group();
      frame.add(model);
      model.position.sub(center);
      frame.scale.setScalar(2.6 / size);
      pivot.add(frame);
      draw();
    }
    if (src) {
      new GLTFLoader().load(src, (gltf) => show(gltf.scene), undefined, () => {
        if (!disposed) setError("Не удалось загрузить 3D-модель.");
      });
    } else {
      show(defaultModel());
    }
    resize();

    return () => {
      disposed = true;
      observer.disconnect();
      updateAngles.current = null;
      disposeModel(pivot);
      renderer.dispose();
    };
  }, [src]);

  useEffect(() => updateAngles.current?.(angleX, angleY), [src, angleX, angleY]);

  return <>
    <canvas ref={canvas} className={className}
      style={height ? { width: "100%", height, display: "block" } : undefined}
      aria-label="3D-модель компонента" />
    {error && <p className="form-error" style={{ position: "relative" }}>{error}</p>}
  </>;
}
