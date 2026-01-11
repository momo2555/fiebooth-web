<script lang="ts">
  import { page } from '$app/stores';
  import { api } from '$lib/api';
  import { user, dialogUtils } from '$lib/stores';
  import SimpleText from '$lib/components/SimpleText.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { icons } from '$lib/icons';

  const photoId = $page.params.id;
  const isGuest = $user?.userIsGuest;

  function goBack() { window.history.back(); }
  
  function deletePhoto() {
      dialogUtils.showConfirm("Suppression", "Supprimer cette photo ?", async () => {
          await api.deleteImage(photoId || "" || "");
          goBack();
      });
  }
</script>

<div class="photo-view">
  <header class="app-bar">
      <button class="icon-btn" on:click={goBack}>
        <Icon data={icons.arrow_back} size={28} color="white" />
    </button>
    
    <div class="actions">
        <button class="icon-btn" on:click={() => api.downloadPhoto(photoId || "")}>
            <Icon data={icons.download} size={24} color="white" />
        </button>
        {#if !isGuest}
          <button class="icon-btn" on:click={() => api.printImage(photoId || "")}>
             <Icon data={icons.print} size={24} color="white" />
          </button>
          <button class="icon-btn" on:click={deletePhoto}>
             <Icon data={icons.delete} size={24} color="white" />
          </button>
        {/if}
    </div>
  </header>

  <div class="content">
    <div class="image-wrapper">
        <img src={api.getThumbnailUrl(photoId || "")} alt={photoId || ""} /> <!-- Ou version HD si dispo -->
    </div>
  </div>

  <div class="footer">
      <SimpleText type="label" text={photoId || "".split('@')[1] || photoId || ""} />
  </div>
</div>

<style>
  .photo-view { height: 100vh; display: flex; flex-direction: column; background-color: var(--color-primary-dark); }
  .app-bar { height: 60px; display: flex; justify-content: space-between; padding: 0 10px; align-items: center;}
  .icon-btn { font-size: 24px; color: var(--color-on-surface); background: none; border: none; cursor: pointer; margin-left: 10px; }
  
  .content { flex: 1; display: flex; justify-content: center; align-items: center; }
  .image-wrapper {
      box-shadow: 0 0 40px 70px rgba(0,0,0,0.2); /* Effet shadow Flutter */
      max-width: 90%; max-height: 80%;
  }
  .image-wrapper img { max-width: 100%; max-height: 100%; display: block; }
  
  .footer { height: 90px; background: rgba(0,0,0,0.4); display: flex; justify-content: center; align-items: center; }
</style>