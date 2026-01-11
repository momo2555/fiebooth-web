<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { isUserAdmin, dialogUtils, user } from '$lib/stores';
  import { api } from '$lib/api';
  import SimpleText from '$lib/components/SimpleText.svelte';
  import SimpleInput from '$lib/components/SimpleInput.svelte';
  import SimpleDropDown from '$lib/components/SimpleDropDown.svelte';
  import ActionButton from '$lib/components/ActionButton.svelte';

  let usersList: string[] = [];
  let loading = false;

  // Form values
  let newUserName = "";
  let newUserPass = "";
  let deleteTargetUser = "";
  let uploadTargetUser = "";

  onMount(async () => {
    if ($isUserAdmin) {
      await refreshUsers();
    }
  });

  async function refreshUsers() {
    loading = true;
    try {
      usersList = await api.getUsersList();
      if (usersList.length > 0) {
        deleteTargetUser = usersList[0];
        uploadTargetUser = usersList[0];
      }
    } finally { loading = false; }
  }

  async function handleCreateUser() {
    loading = true;
    try {
      await api.createNewUser(newUserName, newUserPass);
      newUserName = ""; newUserPass = "";
      dialogUtils.showInfo("Succès", "L'utilisateur a été créé avec succès");
      await refreshUsers();
    } catch(e) { /* Géré par api.ts */ } 
    finally { loading = false; }
  }

  function confirmDeleteAll() {
    dialogUtils.showConfirm("Suppression", "Voulez-vous vraiment supprimer toutes les photos ?", async () => {
      await api.deleteAllphotos(); // Méthode à ajouter dans api si manquante
    });
  }

  function confirmDeleteUser() {
    dialogUtils.showConfirm("Suppression", `Voulez-vous vraiment supprimer les photos de ${deleteTargetUser} ?`, async () => {
        loading = true;
        await api.deleteUserPhotos(deleteTargetUser); // Méthode à ajouter dans api
        loading = false;
    });
  }

  function confirmLogout() {
      dialogUtils.showConfirm("Déconnexion", "Vous êtes sur le point de vous déconnecter", () => {
          api.logout();
          goto('/login');
      });
  }

  function confirmReboot() {
      dialogUtils.showConfirm("Reboot", "Redémarrer le Fiebooth ?", async () => api.rebootFiebooth());
  }
</script>

<div class="action-container">
  {#if loading}
    <div class="loader-overlay"><div class="spinner"></div></div>
  {/if}

  {#if $isUserAdmin}
    <!-- Create User -->
    <SimpleText type="labelTitle" text="Utilisateurs" />
    <div class="spacer"></div>
    <SimpleInput styleType="filled" placeholder="Nom d'utilisateur" bind:value={newUserName} />
    <div class="spacer"></div>
    <SimpleInput styleType="filled" type="password" placeholder="Mot de passe" bind:value={newUserPass} />
    <div class="spacer"></div>
    <ActionButton type="sideMenu" text="Nouvel utilisateur" action={handleCreateUser} />
    
    <div class="divider"></div>

    <!-- Upload / Download -->
    <SimpleText type="labelTitle" text="Envoi / Téléchargement" />
    <div class="spacer"></div>
    <SimpleDropDown items={usersList} bind:value={uploadTargetUser} />
    <div class="spacer"></div>
    <!-- <ActionButton type="sideMenu" text="Envoyer" /> -->
    <div class="spacer"></div>
    <ActionButton type="sideMenu" text="Télécharger" action={() => goto(`/download/${uploadTargetUser}`)} />

    <div class="divider"></div>

    <!-- Deletion -->
    <SimpleText type="labelTitle" text="Suppression" />
    <div class="spacer"></div>
    <ActionButton type="sideMenu" text="Suppression de toutes les photos" action={confirmDeleteAll} />
    <div class="spacer"></div>
    <SimpleDropDown items={usersList} bind:value={deleteTargetUser} />
    <div class="spacer"></div>
    <ActionButton type="sideMenu" text="Supprimer les photos de l'utilisateur" action={confirmDeleteUser} />
    
    <div class="divider"></div>
  {/if}

  <!-- Autres (Commun) -->
  <SimpleText type="labelTitle" text="Autres" />
  <div class="spacer"></div>
  <ActionButton type="sideMenu" text="Voir les logs" action={() => goto('/logs')} />
  <div class="spacer"></div>
  {#if $isUserAdmin}
    <ActionButton type="sideMenu" text="Imprimer les QRcodes" action={() => api.printQrCodes()} />
    <div class="spacer"></div>
  {/if}
  <ActionButton type="sideMenu" text="Redémarrer le Fiebooth" action={confirmReboot} />
  <div class="spacer"></div>
  <ActionButton type="sideMenu" text="Se déconnecter" action={confirmLogout} />

  <div style="height: 100px;"></div>
</div>

<style>
  .action-container { padding: 8px; position: relative; }
  .spacer { height: 10px; }
  .divider { height: 20px; border-bottom: 1px solid var(--color-primary-light); margin-bottom: 20px; }
  
  .loader-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.5); z-index: 10;
      display: flex; justify-content: center; align-items: center;
  }
  .spinner { /* CSS spinner */ width: 40px; height: 40px; border: 4px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>