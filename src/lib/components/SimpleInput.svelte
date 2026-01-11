<!-- src/lib/components/SimpleInput.svelte -->
<script lang="ts">
	import { icons } from "$lib/icons";
	import Icon from "./Icon.svelte";

  export let value: string | number = "";
  export let placeholder: string = "";
  export let type: 'text' | 'password' | 'email' | 'number' | 'phone' | 'multiline' = 'text';
  export let label: string | undefined = undefined;
  export let styleType: 'default' | 'filled' | 'light' = 'default';
  
  let showPassword = false;

  function togglePassword() {
    showPassword = !showPassword;
  }

  // Formatage téléphone simple (visuel uniquement)
  function formatPhone(val: string) {
      // Pour faire simple en JS, on laisse l'input faire, on pourrait ajouter une lib de mask
      return val;
  }
</script>

<div class="input-container {styleType}">
  {#if label}
    <label class="input-label" for="input-{placeholder}">{label.toUpperCase()}</label>
  {/if}

  <div class="field-wrapper">
    <!-- Icone prefix (exemple générique, à adapter) -->
    {#if type === 'phone'}
       <span class="prefix">+33</span>
    {/if}

    {#if type === 'multiline'}
      <textarea 
        class="input-field" 
        bind:value 
        {placeholder} 
        rows="4"
      ></textarea>
    {:else}
      <input
        id="input-{placeholder}"
        class="input-field"
        type={type === 'password' && !showPassword ? 'password' : (type === 'number' ? 'number' : 'text')}
        bind:value
        {placeholder}
      />
    {/if}

    {#if type === 'password'}
      <button class="icon-btn" on:click={togglePassword}>
        <!-- Utilise Icon avec color variable selon le thème si besoin -->
        <Icon data={showPassword ? icons.eye : icons.eye_off} size={20} color="var(--color-secondary)" />
      </button>
    {/if}
  </div>
</div>

<style>
  .input-container {
    margin-bottom: 15px;
    width: 100%;
  }

  .input-label {
    display: block;
    color: var(--color-primary-light);
    font-size: 12px;
    margin-bottom: 4px;
    font-weight: bold;
  }

  .field-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .input-field {
    width: 100%;
    padding: 12px;
    font-size: 16px;
    border: none;
    outline: none;
    font-family: 'Poppins', sans-serif;
    color: var(--color-primary-dark);
    background: transparent;
  }

  /* Styles spécifiques */
  .default .field-wrapper {
    border-bottom: 1px solid var(--color-primary-light);
  }
  .default .input-field {
    color: var(--color-primary-light);
  }
  .default .input-field::placeholder {
    color: var(--color-primary-light);
    font-style: italic;
    opacity: 0.7;
  }

  .filled .field-wrapper {
    background-color: #EBEBEB;
    border-radius: 10px;
  }

  .light .field-wrapper {
    background-color: rgba(255, 255, 255, 0.8); /* Theme onBackground alpha */
    border-radius: 10px;
  }

  .prefix {
    padding-left: 12px;
    font-weight: bold;
    color: green;
  }

  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 0 10px;
    font-size: 1.2rem;
  }
</style>