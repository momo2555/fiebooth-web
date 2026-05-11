<script lang="ts">
  import { page } from '$app/stores';
  import { api } from '$lib/api';
  import { user, dialogUtils } from '$lib/stores';
  import SimpleText from '$lib/components/SimpleText.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import { icons } from '$lib/icons';
  import AuthImage from '$lib/components/AuthImage.svelte';

  // Sécurisation de l'ID (évite undefined)
  $: photoId = $page.params.id || "";
  $: isGuest = $user?.userIsGuest;

  function goBack() { window.history.back(); }
  
  function deletePhoto() {
      dialogUtils.showConfirm("Suppression", "Supprimer cette photo ?", async () => {
          if (photoId) {
            await api.deleteImage(photoId);
            goBack();
          }
      });
  }

  // Extraction propre du nom pour le footer
  $: imageName = photoId.includes('@') ? photoId.split('@')[1] : photoId;
</script>

<div class="photo-view">
  <!-- Header (Fixe) -->
  <header class="app-bar">
      <button class="icon-btn" on:click={goBack}>
        <Icon data={icons.arrow_back} size={28} color="white" />
    </button>
    
    <div class="actions">
        <button class="icon-btn" on:click={() => api.downloadPhoto(photoId)}>
            <Icon data={icons.download} size={24} color="white" />
        </button>
        {#if !isGuest}
          <button class="icon-btn" on:click={() => api.printImage(photoId)}>
             <Icon data={icons.print} size={24} color="white" />
          </button>
          <button class="icon-btn" on:click={deletePhoto}>
             <Icon data={icons.delete} size={24} color="white" />
          </button>
        {/if}
    </div>
  </header>

  <!-- Content (Flexible avec marge) -->
  <div class="content">
    <div class="image-wrapper">
        <!-- L'image s'adaptera à cet espace -->
        <AuthImage photoId={photoId} type="full" />
    </div>
  </div>

  <!-- Footer (Fixe) -->
  <div class="footer">
      <SimpleText type="label" text={imageName} />
  </div>
</div>

<style>
  /* Structure globale de la page : Colonne qui prend 100% de l'écran */
  .photo-view { 
      height: 100vh; 
      width: 100vw;
      display: flex; 
      flex-direction: column; 
      background-color: var(--color-primary-dark);
      overflow: hidden; /* Empêche le scroll global */
  }

  /* Header et Footer fixes (ne rétrécissent pas) */
  .app-bar, .footer { 
      flex-shrink: 0; 
      z-index: 10; /* Reste au dessus de l'image si besoin */
  }

  .app-bar { 
      height: 60px; 
      display: flex; 
      justify-content: space-between; 
      padding: 0 10px; 
      align-items: center;
  }
  
  .footer { 
      height: 90px; 
      background: rgba(0,0,0,0.4); 
      display: flex; 
      justify-content: center; 
      align-items: center; 
  }

  /* Zone centrale : Prend toute la place restante */
  .content { 
      flex: 1; 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      overflow: hidden; /* Cache ce qui dépasse */
      padding: 20px; /* La marge demandée autour de l'image */
      min-height: 0; /* Astuce Flexbox cruciale pour permettre au contenu de rétrécir */
  }

  .image-wrapper {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
  }

  /* --- Styles Profonds (:global) pour toucher le composant AuthImage --- */
  
  /* Force l'image à ne pas dépasser et à garder ses proportions (CONTAIN) */
  .image-wrapper :global(img) { 
      width: 100%; 
      height: 100%; 
      object-fit: contain; /* C'est LA propriété qui centre et adapte sans couper */
      display: block;
      /* Ombre portée directement sur l'image */
      filter: drop-shadow(0 0 15px rgba(0,0,0,0.6));
  }

  /* Boutons */
  .icon-btn { 
      font-size: 24px; 
      color: var(--color-on-surface); 
      background: none; 
      border: none; 
      cursor: pointer; 
      margin-left: 10px; 
  }
</style>