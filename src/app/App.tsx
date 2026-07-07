import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ChunkMesh } from '../game/render/ChunkMesh';
import { createVoxelMaterial } from '../game/render/materials';
import { useGameStore } from '../game/state/useGameStore';
import { clearWorld, saveChunk } from '../game/world/persistence/worldDb';
import { HUD } from '../ui/HUD';
import { PlayerController } from './PlayerController';
import { type ChunkMeshController, useChunkMeshes } from './useChunkMeshes';

interface SceneProps {
  chunks: ChunkMeshController;
}

function Scene({ chunks }: SceneProps) {
  const survival = useGameStore((state) => state.survival);
  const material = useMemo(() => createVoxelMaterial(), []);
  const sunAngle = survival.dayTime * Math.PI * 2;
  const sunY = Math.sin(sunAngle) * 24 + 16;
  const skyColor = new THREE.Color().setHSL(0.58, 0.48, 0.35 + Math.max(0, sunY) / 90);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 36, 112]} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[18, sunY, 12]} intensity={1.35} castShadow />
      <hemisphereLight args={['#b9d8ff', '#415332', 0.6]} />
      {chunks.meshes.map((meshData) => (
        <ChunkMesh key={meshData.key} meshData={meshData} material={material} />
      ))}
      <PlayerController
        world={chunks.world}
        rebuildChunk={chunks.rebuildChunk}
        saveDirtyChunk={chunks.saveDirtyChunk}
      />
    </>
  );
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const setPointerLocked = useGameStore((state) => state.setPointerLocked);
  const resetRun = useGameStore((state) => state.resetRun);
  const seed = useGameStore((state) => state.seed);
  const worldName = useGameStore((state) => state.worldName);
  const setDebug = useGameStore((state) => state.setDebug);
  const handleStats = useCallback(
    (chunkCount: number, meshFaces: number) => setDebug({ chunkCount, meshFaces }),
    [setDebug],
  );
  const chunks = useChunkMeshes({
    seed,
    worldName,
    onStats: handleStats,
  });

  const enterWorld = useCallback(() => {
    void rootRef.current?.requestPointerLock();
  }, []);

  const saveWorld = useCallback(async () => {
    const loadedChunks = chunks.world.getLoadedChunks();
    await Promise.all(loadedChunks.map((chunk) => saveChunk(worldName, chunk)));
    useGameStore.getState().setNotice(`Saved ${loadedChunks.length}`);
  }, [chunks.world, worldName]);

  const resetWorld = useCallback(async () => {
    await clearWorld(worldName);
    resetRun();
    window.location.reload();
  }, [resetRun, worldName]);

  useEffect(() => {
    const onPointerLockChange = () => setPointerLocked(document.pointerLockElement === rootRef.current);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    return () => document.removeEventListener('pointerlockchange', onPointerLockChange);
  }, [setPointerLocked]);

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state) => {
      document.body.dataset.loadedChunks = String(state.debug.chunkCount);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const state = useGameStore.getState();
      state.setNotice(state.notice === 'Saved' ? '' : state.notice);
    }, 1800);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        const state = useGameStore.getState();
        state.setNotice('Saved');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <main className="game-root" data-testid="game-root" ref={rootRef} onClick={enterWorld}>
      <Canvas
        className="game-canvas"
        camera={{ fov: 72, near: 0.05, far: 420, position: [8, 44, 8] }}
        gl={{ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      >
        <Scene chunks={chunks} />
      </Canvas>
      <HUD onEnter={enterWorld} onSave={saveWorld} onReset={resetWorld} />
    </main>
  );
}
