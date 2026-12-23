import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { LocalAiBackend } from '../types/chat';
import {
  localAiEngineManager,
  type LocalAiEngineStatus,
  type LocalAiGenerateParams,
  type LocalAiProgress,
} from '../utils/localAiEngineManager';
import { localAiCpuManager } from '../utils/localAiCpuManager';

export type { LocalAiEngineStatus, LocalAiGenerateParams, LocalAiProgress };

/**
 * Unified React hook subscribing to both module-level Local AI singletons:
 * - WebGPU backend (`@mlc-ai/web-llm`)
 * - CPU/WASM backend (`@huggingface/transformers` + Gemma 3 270M ONNX)
 *
 * Neither backend is disposed on React unmount, re-render, or navigation.
 */
export function useLocalAi(
  backend: LocalAiBackend,
  selectedWebGpuModelId: string,
  selectedCpuModelId: string
) {
  const webgpu = useSyncExternalStore(
    localAiEngineManager.subscribe,
    localAiEngineManager.getSnapshot,
    localAiEngineManager.getSnapshot
  );
  const cpu = useSyncExternalStore(
    localAiCpuManager.subscribe,
    localAiCpuManager.getSnapshot,
    localAiCpuManager.getSnapshot
  );

  // Lightweight capability probes only (zero model download, zero runtime load).
  useEffect(() => {
    void localAiEngineManager.refreshProbe();
    void localAiCpuManager.refreshProbe();
  }, []);

  const refreshWebGpuProbe = useCallback(() => localAiEngineManager.refreshProbe(), []);
  const refreshWebGpuCache = useCallback(
    () => localAiEngineManager.refreshCacheStatus(),
    []
  );
  const loadWebGpuModel = useCallback(
    (modelId?: string) =>
      localAiEngineManager.loadModel(modelId || selectedWebGpuModelId),
    [selectedWebGpuModelId]
  );
  const unloadWebGpuModel = useCallback(() => localAiEngineManager.unloadModel(), []);
  const deleteWebGpuCachedModel = useCallback(
    (modelId: string) => localAiEngineManager.deleteCachedModel(modelId),
    []
  );
  const generateWebGpuStream = useCallback(
    (params: LocalAiGenerateParams) => localAiEngineManager.generateStream(params),
    []
  );

  const refreshCpuProbe = useCallback(() => localAiCpuManager.refreshProbe(), []);
  const refreshCpuCache = useCallback(() => localAiCpuManager.refreshCacheStatus(), []);
  const loadCpuModel = useCallback(
    (modelId?: string) => localAiCpuManager.loadModel(modelId || selectedCpuModelId),
    [selectedCpuModelId]
  );
  const unloadCpuModel = useCallback(() => localAiCpuManager.unloadModel(), []);
  const deleteCpuCachedModel = useCallback(
    (modelId: string) => localAiCpuManager.deleteCachedModel(modelId),
    []
  );
  const generateCpuStream = useCallback(
    (params: LocalAiGenerateParams) => localAiCpuManager.generateStream(params),
    []
  );

  const active = backend === 'cpu' ? cpu : webgpu;
  const activeReady = active.isReady;
  const generateStream = backend === 'cpu' ? generateCpuStream : generateWebGpuStream;

  return {
    backend,
    activeBackend: backend,
    isReady: activeReady,
    status: active.status,
    progress: active.progress,
    loadedModelId: active.loadedModelId,
    cachedModelIds: active.cachedModelIds,
    error: active.error,
    webGpuFailed: webgpu.webGpuFailed,
    cpuFallbackRecommended: webgpu.cpuFallbackRecommended,
    generateStream,
    webgpu: {
      ...webgpu,
      refreshProbe: refreshWebGpuProbe,
      refreshCacheStatus: refreshWebGpuCache,
      loadModel: loadWebGpuModel,
      unloadModel: unloadWebGpuModel,
      deleteCachedModel: deleteWebGpuCachedModel,
      generateStream: generateWebGpuStream,
    },
    cpu: {
      ...cpu,
      refreshProbe: refreshCpuProbe,
      refreshCacheStatus: refreshCpuCache,
      loadModel: loadCpuModel,
      unloadModel: unloadCpuModel,
      deleteCachedModel: deleteCpuCachedModel,
      generateStream: generateCpuStream,
    },
  };
}
