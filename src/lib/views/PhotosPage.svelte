<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import SimpleText from '$lib/components/SimpleText.svelte';

  // Import direct des stores si besoin
  import { photosList as list, selectedUser as user } from '$lib/stores';
  import { api } from '$lib/api';
	import AuthImage from '$lib/components/AuthImage.svelte';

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
        <AuthImage photoId={photoId} type="thumbnail" />
    </div>
  {/each}
</div>

<style>
  .grid-container {
    display: grid;
    gap: 10px;
    padding: 15px;
    
    /* --- MOBILE (Par défaut) --- */
    /* On garde tes 3 colonnes habituelles */
    grid-template-columns: repeat(3, 1fr);
  }

  .grid-item {
    aspect-ratio: 1;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2); 
    cursor: pointer;
    transition: transform 0.1s;
    border-radius: 4px; /* Petit bonus esthétique */
  }

  .grid-item:active { transform: scale(0.98); }

  .user-tile {
    background-color: var(--color-primary);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* --- DESKTOP (Écrans plus larges que 768px) --- */
  @media (min-width: 768px) {
    .grid-container {
      /* On passe à 5 colonnes sur tablette/petit PC */
      grid-template-columns: repeat(5, 1fr);
      gap: 15px;
      padding: 30px; /* Plus de marge autour */
    }
  }

  /* --- GRANDS ECRANS (Plus larges que 1200px) --- */
  @media (min-width: 1200px) {
    .grid-container {
      /* On passe à 6 colonnes sur grand écran */
      grid-template-columns: repeat(6, 1fr);
    }
  }
</style>