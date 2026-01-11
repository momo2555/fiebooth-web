<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { user, homeIndex, isUserAdmin, dialogUtils } from '$lib/stores';
  import { api } from '$lib/api';

  // Composants UI
  import PhotosMenu from '$lib/components/PhotosMenu.svelte';
  import PhotosLengthIndicator from '$lib/components/PhotosLengthIndicator.svelte';
  import SimpleText from '$lib/components/SimpleText.svelte';
  
  // Vues (Tabs)
  import PhotosPage from '$lib/views/PhotosPage.svelte';
  import SettingsPage from '$lib/views/SettingsPage.svelte';
  import ActionPage from '$lib/views/ActionPage.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { icons } from '$lib/icons';

  let drawerOpen = false;

  onMount(async () => {
    // Vérif auto-login
    if (!$user) {
        await api.tryAutoLogin();
    }
    if (!$user) {
        goto('/login');
    }
  });

  function toggleDrawer() { drawerOpen = !drawerOpen; }
  
  function handleLogout() {
     dialogUtils.showConfirm("Déconnexion", "Se déconnecter ?", () => {
         api.logout();
         goto('/login');
     });
  }

  // Titres dynamiques
  $: titles = ["Photos", "Config", "Action"];
  $: bgColors = ["var(--color-primary)", "var(--color-primary)", "var(--color-primary)"];
  $: currentTitle = titles[$homeIndex];
  $: currentBg = bgColors[$homeIndex];

</script>

{#if $user}
<div class="scaffold">
  <!-- Drawer (Menu) -->
  {#if drawerOpen}
    <div class="drawer-overlay" on:click={toggleDrawer}></div>
    <div class="drawer">
        <PhotosMenu on:close={toggleDrawer} />
    </div>
  {/if}

  <!-- AppBar -->
  <header class="app-bar" style:background-color={currentBg}>
    <div class="leading">
        {#if $isUserAdmin}
              <button class="icon-btn" on:click={toggleDrawer}>
                <Icon data={icons.menu} size={30} color="white" />
            </button>
        {:else if $user.userIsGuest}
            <button class="icon-btn" on:click={handleLogout}>
                <Icon data={icons.logout} size={30} color="white" />
             </button>
        {/if}
    </div>
    
    <div class="title">
        <SimpleText type="bigTitle" text={currentTitle} />
    </div>
    
    <div class="actions">
        {#if $homeIndex === 0}
            <PhotosLengthIndicator />
        {/if}
    </div>
  </header>

  <!-- Body -->
  <main class="body-content">
      {#if $homeIndex === 0}
        <PhotosPage />
      {:else if $homeIndex === 1}
        <SettingsPage />
      {:else}
        <ActionPage />
      {/if}
  </main>

  <!-- Bottom Navigation -->
  {#if !$user.userIsGuest}
  <nav class="bottom-nav">
      <button class:active={$homeIndex===0} on:click={() => homeIndex.set(0)}>
        <Icon data={icons.photo} size={28} />
        <span>Photos</span>
      </button>
      <button class:active={$homeIndex===1} on:click={() => homeIndex.set(1)}>
        <Icon data={icons.settings} size={28} />
        <span>Config</span>
      </button>
      <button class:active={$homeIndex===2} on:click={() => homeIndex.set(2)}>
        <Icon data={icons.shield} size={28} />
        <span>Action</span>
      </button>
  </nav>
  {/if}
</div>
{/if}

<style>
  .scaffold { display: flex; flex-direction: column; height: 100vh; background-color: var(--color-background); }
  
  .app-bar {
      height: 80px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px;
      color: white;
      transition: background-color 0.3s;
  }
  .icon-btn { background: none; border: none; font-size: 30px; color: white; cursor: pointer; }
  
  .body-content { flex: 1; overflow-y: auto; }
  
  .bottom-nav {
      height: 70px;
      background-color: var(--color-secondary);
      display: flex;
      justify-content: space-around;
      align-items: center;
  }
  .bottom-nav button {
      background: none; border: none;
      display: flex; flex-direction: column; align-items: center;
      color: var(--color-primary-light);
      font-family: 'Smoothie Shoppe';
      font-size: 18px;
  }
  .bottom-nav button.active { color: var(--color-on-secondary); }
  .bottom-nav .icon { font-size: 24px; margin-bottom: 2px; }
  .bottom-nav button :global(.icon) { margin-bottom: 4px; }

  /* Drawer styles */
  .drawer-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100; }
  .drawer {
      position: fixed; top: 0; left: 0; bottom: 0; width: 300px;
      z-index: 101; background: white;
      box-shadow: 2px 0 5px rgba(0,0,0,0.5);
      /* Animation slide in */
      animation: slideIn 0.3s forwards;
  }
  @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
</style>