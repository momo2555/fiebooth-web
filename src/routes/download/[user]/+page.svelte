<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { api } from '$lib/api';
  import type { DownloadStatus } from '$lib/types';
  import SimpleText from '$lib/components/SimpleText.svelte';

  const userTarget = $page.params.user;
  let status: DownloadStatus = { status: "INIT", progress: 0, error: "" };

  onMount(() => {
    // Lance le processus via l'API
    api.startDownloadProcess(userTarget || "", (s) => {
        status = s;
    });
  });
</script>

<div class="download-page">
    <header>
      <button on:click={() => window.history.back()}>❮</button>
      <SimpleText type="bigTitle" text="Télécharger" />
      <div></div>
    </header>

    <div class="content center">
        {#if status.status === 'ZIPPING'}
            <SimpleText type="labelTitle" text="Compression des photos" />
            <progress value={status.progress} max="100"></progress>
            <SimpleText type="label" text="{status.progress}%" />
            
        {:else if status.status === 'READY' || status.status === 'DOWNLOADING'}
            <SimpleText type="labelTitle" text="Téléchargement des photos" />
             <progress value={status.progress} max="100"></progress>
             
        {:else if status.status === 'DONE'}
            <SimpleText type="labelTitle" text="Fin du téléchargement" />
            
        {:else}
            <SimpleText type="label" text="Préparation..." />
        {/if}
    </div>
</div>

<style>
    .download-page { background-color: var(--color-primary-dark); height: 100vh; display: flex; flex-direction: column; }
    header { height: 100px; display: flex; justify-content: space-between; align-items: center; padding: 20px; }
    button { background: none; border: none; color: white; font-size: 24px; }
    .content { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; }
    progress { width: 80%; height: 20px; }
</style>