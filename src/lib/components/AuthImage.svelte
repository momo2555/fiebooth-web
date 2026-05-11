<!-- src/lib/components/AuthImage.svelte -->
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { api } from '$lib/api';

  export let photoId: string;
  export let type: 'thumbnail' | 'full' = 'thumbnail';
  export let alt: string = "";

  let src: string = "";
  let loading = true;
  let error = false;

  // Fonction pour charger l'image
  async function loadImage() {
    loading = true;
    error = false;
    try {
      // On révoque l'ancienne URL pour libérer la mémoire si l'ID change
      if (src && src.startsWith('blob:')) URL.revokeObjectURL(src);
      
      src = await api.fetchImageBlobUrl(photoId, type === 'thumbnail');
      if (!src) error = true;
    } catch (e) {
      error = true;
    } finally {
      loading = false;
    }
  }

  // Recharge si l'ID change
  $: if (photoId) loadImage();

  // Nettoyage mémoire quand le composant est détruit
  onDestroy(() => {
    if (src && src.startsWith('blob:')) URL.revokeObjectURL(src);
  });
</script>

<div class="image-wrapper" class:loading>
  {#if loading}
    <div class="spinner"></div>
  {:else if error}
    <div class="error-placeholder">⚠️</div>
  {:else}
    <img {src} {alt} loading="lazy" />
  {/if}
</div>

<style>
  .image-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgba(0,0,0,0.1);
    overflow: hidden;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    animation: fadein 0.3s;
  }

  .spinner {
    width: 20px;
    height: 20px;
    border: 2px solid var(--color-secondary);
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .error-placeholder {
    font-size: 24px;
    color: var(--color-error);
  }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
</style>