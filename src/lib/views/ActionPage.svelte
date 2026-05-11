<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { isUserAdmin, dialogUtils } from '$lib/stores';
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
    } catch(e) { /* Géré par api */ } 
    finally { loading = false; }
  }

  function confirmDeleteAll() {
    dialogUtils.showConfirm("Suppression", "Voulez-vous vraiment supprimer toutes les photos ?", async () => {
      await api.deleteAllphotos();
    });
  }

  function confirmDeleteUser() {
    dialogUtils.showConfirm("Suppression", `Voulez-vous vraiment supprimer les photos de ${deleteTargetUser} ?`, async () => {
        loading = true;
        await api.deleteUserPhotos(deleteTargetUser);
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

<div class="action-page">
  {#if loading}
    <div class="loader-overlay"><div class="spinner"></div></div>
  {/if}

  <div class="dashboard-grid">
    
    {#if $isUserAdmin}
        <!-- BLOC 1 : UTILISATEURS -->
        <div class="card">
            <div class="card-header">
                <SimpleText type="labelTitle" text="Utilisateurs" />
            </div>
            <div class="card-body">
                <SimpleInput styleType="filled" placeholder="Nom d'utilisateur" bind:value={newUserName} />
                <SimpleInput styleType="filled" type="password" placeholder="Mot de passe" bind:value={newUserPass} />
                <div class="spacer"></div>
                <ActionButton type="sideMenu" text="Créer utilisateur" action={handleCreateUser} />
            </div>
        </div>

        <!-- BLOC 2 : CLOUD / DOWNLOAD -->
        <div class="card">
            <div class="card-header">
                <SimpleText type="labelTitle" text="Envoi / Téléchargement" />
            </div>
            <div class="card-body">
                <SimpleDropDown items={usersList} bind:value={uploadTargetUser} />
                <div class="spacer"></div>
                <div class="btn-group">
                    <!-- <ActionButton type="sideMenu" text="Envoyer" /> -->
                    <ActionButton type="sideMenu" text="Télécharger Zip" action={() => goto(`/download/${uploadTargetUser}`)} />
                </div>
            </div>
        </div>

        <!-- BLOC 3 : SUPPRESSION (Style Danger) -->
        <div class="card danger-zone">
            <div class="card-header">
                <SimpleText type="labelTitle" text="Zone de Suppression" color="var(--color-error)" />
            </div>
            <div class="card-body">
                <SimpleDropDown items={usersList} bind:value={deleteTargetUser} />
                <div class="spacer"></div>
                <ActionButton type="sideMenu" text="Supprimer photos user" action={confirmDeleteUser} />
                <div class="spacer"></div>
                <div class="divider"></div>
                <ActionButton type="squaredDark" text="TOUT SUPPRIMER" action={confirmDeleteAll} />
            </div>
        </div>
    {/if}

    <!-- BLOC 4 : AUTRES (Commun) -->
    <div class="card">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Système" />
        </div>
        <div class="card-body">
            <ActionButton type="sideMenu" text="Voir les logs" action={() => goto('/logs')} />
            <div class="spacer"></div>
            
            {#if $isUserAdmin}
                <ActionButton type="sideMenu" text="Imprimer QR Codes" action={() => api.printQrCodes()} />
                <div class="spacer"></div>
            {/if}
            
            <ActionButton type="sideMenu" text="Redémarrer le Fiebooth" action={confirmReboot} />
            <div class="spacer"></div>
            <ActionButton type="sideMenu" text="Se déconnecter" action={confirmLogout} />
        </div>
    </div>

  </div>
  
  <!-- Espace pour le menu flottant -->
  <div style="height: 100px;"></div>
</div>

<style>
  .action-page { padding: 15px; }

  /* --- LE GRID DASHBOARD --- */
  .dashboard-grid {
      display: grid;
      gap: 20px;
      /* C'est ici que la magie opère : */
      /* Crée autant de colonnes que possible de minimum 350px, sinon stack */
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      
      /* Alignement vers le haut pour éviter que les petites cartes s'étirent */
      align-items: start; 
  }

  /* --- STYLE DES CARTES --- */
  .card {
      background-color: var(--color-surface); /* Couleur de fond des blocs */
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
      transition: transform 0.2s;
  }

  /* Petit effet au survol sur Desktop */
  @media (min-width: 768px) {
      .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.15);
      }
  }

  .card-header {
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(0,0,0,0.1);
  }

  /* Zone de danger (Suppression) avec un bord rouge subtil */
  .danger-zone {
      border: 1px solid var(--color-error);
      background-color: rgba(252, 119, 89, 0.05); /* Légèrement teinté */
  }

  .spacer { height: 10px; }
  .divider { height: 1px; background-color: rgba(0,0,0,0.1); margin: 15px 0; }

  /* Overlay de chargement */
  .loader-overlay {
      position: absolute; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.5); z-index: 10;
      display: flex; justify-content: center; align-items: center;
      border-radius: 16px;
  }
  .spinner { width: 40px; height: 40px; border: 4px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>