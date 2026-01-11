<script lang="ts">
  import { onMount } from 'svelte';
  import { config, isUserAdmin } from '$lib/stores';
  import { api } from '$lib/api';
  import SimpleText from '$lib/components/SimpleText.svelte';
  import SimpleInput from '$lib/components/SimpleInput.svelte';
  import ActionButton from '$lib/components/ActionButton.svelte';
  import { dialogUtils } from '$lib/stores';

  let localConfig = { ...$config };
  let loading = true;

  onMount(async () => {
    try {
      await api.getSettings();
      // On copie le store dans une variable locale pour l'édition
      localConfig = { ...$config }; 
    } finally {
      loading = false;
    }
  });

  async function save() {
    loading = true;
    try {
      await api.saveAllSettings(localConfig);
      dialogUtils.showInfo("Succès", "Enregistrement des nouveaux paramètres effectué avec succès");
    } catch (e) {
      dialogUtils.showInfo("Erreur", "Problème lors de la sauvegarde");
    } finally {
      loading = false;
    }
  }

  // Fonctions helpers pour convertir slider (0..1) vers API (-6..6)
  const toSlider = (val: number | null) => ((val ?? 0) + 6) / 12; // 0..1
  const fromSlider = (val: number) => Math.round(val * 12 - 6);   // -6..6
</script>

<div class="settings-container">
  
  <!-- Bloc Texte -->
  <div class="bloc">
    <SimpleText type="labelTitle" text="Texte personnalisé" />
    <div class="spacer"></div>
    <SimpleInput 
      styleType="filled" 
      placeholder="Texte personnalisé" 
      bind:value={localConfig.userText} 
    />
  </div>:

  <div class="spacer-big"></div>

  <!-- Bloc Image -->
  <div class="bloc">
    <SimpleText type="labelTitle" text="Paramètres image" />
    
    {#if $isUserAdmin}
      <div class="slider-group">
        <SimpleText type="label" text="Contraste imprimante :" />
        <input 
            type="range" min="0" max="1" step="0.01" 
            value={toSlider(localConfig.defaultContrast)} 
            on:input={(e) => localConfig.defaultContrast = fromSlider(e.currentTarget.valueAsNumber)}
        />
      </div>
      
      <div class="slider-group">
        <SimpleText type="label" text="Luminosité imprimante :" />
        <input 
            type="range" min="0" max="1" step="0.01" 
            value={toSlider(localConfig.defaultBrightness)}
            on:input={(e) => localConfig.defaultBrightness = fromSlider(e.currentTarget.valueAsNumber)}
        />
      </div>
    {/if}

    <div class="slider-group">
        <SimpleText type="label" text="Contraste :" />
        <input 
            type="range" min="0" max="1" step="0.01" 
            value={toSlider(localConfig.contrast)}
            on:input={(e) => localConfig.contrast = fromSlider(e.currentTarget.valueAsNumber)}
        />
    </div>

    <div class="slider-group">
        <SimpleText type="label" text="Luminosité :" />
        <input 
            type="range" min="0" max="1" step="0.01" 
            value={toSlider(localConfig.brightness)}
            on:input={(e) => localConfig.brightness = fromSlider(e.currentTarget.valueAsNumber)}
        />
    </div>
  </div>

  <div class="spacer-big"></div>

  <!-- Bloc Autres -->
  {#if $isUserAdmin}
    <div class="bloc">
      <SimpleText type="labelTitle" text="Autres" />
      <div class="row">
        <SimpleText type="label" text="Utiliser le clavier" />
        <input type="checkbox" bind:checked={localConfig.useKeyboard} class="switch" />
      </div>
    </div>
    <div class="spacer-big"></div>
  {/if}

  <ActionButton type="squaredLight" text="Sauvegarder" action={save} wait={loading} />
  
  <!-- Bottom spacer pour scroller au dessus du menu -->
  <div style="height: 100px;"></div>
</div>

<style>
  .settings-container { padding: 8px; }
  .bloc {
    background-color: var(--color-surface);
    padding: 12px;
    border-radius: 4px;
  }
  .spacer { height: 10px; }
  .spacer-big { height: 15px; }
  .slider-group { margin-top: 10px; }
  
  input[type="range"] { width: 100%; margin: 10px 0; }
  
  .row { display: flex; justify-content: space-between; align-items: center; margin-top: 10px;}
  .switch { width: 50px; height: 25px; } /* Style simple pour checkbox */
</style>