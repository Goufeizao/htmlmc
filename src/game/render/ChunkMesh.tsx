import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ChunkMeshData } from '../world/chunks/types';

interface ChunkMeshProps {
  meshData: ChunkMeshData;
  material: THREE.Material;
}

export function ChunkMesh({ meshData, material }: ChunkMeshProps) {
  const geometry = useMemo(() => {
    const next = new THREE.BufferGeometry();
    next.setAttribute('position', new THREE.BufferAttribute(meshData.positions, 3));
    next.setAttribute('normal', new THREE.BufferAttribute(meshData.normals, 3));
    next.setAttribute('uv', new THREE.BufferAttribute(meshData.uvs, 2));
    next.setAttribute('color', new THREE.BufferAttribute(meshData.colors, 3));
    next.setIndex(new THREE.BufferAttribute(meshData.indices, 1));
    next.computeBoundingSphere();
    return next;
  }, [meshData]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return <mesh geometry={geometry} material={material} frustumCulled />;
}
