<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import SimpleText from '$lib/components/SimpleText.svelte';

  // Import direct des stores si besoin
  import { photosList as list, selectedUser as user } from '$lib/stores';
  import { api } from '$lib/api';

  onMount(() => {
    api.updateImageList();
  });

  function openPhoto(id: string) {
    goto(`/photo/${id}`);
  }
</script>

<div class="grid-container">
  <!-- Tuile Utilisateur courant -->
  <div class="grid-item user-tile">
    <SimpleText type="label" text={$user} center />
  </div>

  <!-- Liste des photos -->
  {#each $list as photoId (photoId)}
    <div 
      class="grid-item photo-tile" 
      on:click={() => openPhoto(photoId)}
      role="button"
      tabindex="0"
    >
        <img 
            src={api.getThumbnailUrl(photoId)} 
            alt={photoId} 
            loading="lazy" 
        />
    </div>
  {/each}
</div>

<style>
  .grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 15px;
  }

  .grid-item {
    aspect-ratio: 1;
    overflow: hidden;
    /* BoxShadow similaire à Flutter */
    box-shadow: 0 2px 4px rgba(0,0,0,0.2); 
    cursor: pointer;
    transition: transform 0.1s;
  }

  .grid-item:active { transform: scale(0.98); }

  .user-tile {
    background-color: var(--color-primary);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .photo-tile img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>