<script lang="ts">
  import { goto } from '$app/navigation';
  import SimpleInput from '$lib/components/SimpleInput.svelte';
  import ActionButton from '$lib/components/ActionButton.svelte';
  import { api } from '$lib/api';
  import { dialogUtils } from '$lib/stores';

  let username = "";
  let password = "";
  let loading = false;

  async function login() {
    loading = true;
    try {
      await api.login(username, password);
      goto('/'); // Redirection vers Dashboard
    } catch (e: any) {
      dialogUtils.showInfo("Erreur de connexion", e.message || "Login failed");
    } finally {
      loading = false;
    }
  }
</script>

<div class="login-page">
  <div class="bg-overlay"></div>
  
  <div class="content">
    <img src="/images/logo.png" alt="Logo" class="logo" />
    
    <div class="form-container">
      <SimpleInput styleType="light" placeholder="User Name" bind:value={username} />
      <SimpleInput styleType="light" placeholder="Password" type="password" bind:value={password} />
      
      <div style="height: 20px;"></div>
      
      <ActionButton type="smallRounded" text="Connexion" action={login} wait={loading} />
    </div>
  </div>
</div>

<style>
  .login-page {
    height: 100vh;
    width: 100vw;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    background-image: url('/images/background.jpg');
    background-size: cover;
    background-position: center;
  }
  
  .content {
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 400px;
    padding: 20px;
  }
  
  .logo { width: 245px; margin-bottom: 120px; }
  .form-container { width: 100%; display: flex; flex-direction: column; align-items: center; }
</style>