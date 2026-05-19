<script lang="ts">
  import { onMount } from 'svelte';
  import { config, isUserAdmin, dialogUtils } from '$lib/stores';
  import { api } from '$lib/api';
  import SimpleText from '$lib/components/SimpleText.svelte';
  import SimpleInput from '$lib/components/SimpleInput.svelte';
  import ActionButton from '$lib/components/ActionButton.svelte';

  let localConfig = { ...$config };
  let loading = true;

  onMount(async () => {
    try {
      await api.getSettings();
      localConfig = { ...$config }; 
    } finally {
      loading = false;
    }
  });

  async function save() {
    loading = true;
    try {
      await api.saveAllSettings(localConfig);
      dialogUtils.showInfo("Succès", "Paramètres enregistrés avec succès");
    } catch (e) {
      dialogUtils.showInfo("Erreur", "Problème lors de la sauvegarde");
    } finally {
      loading = false;
    }
  }

  // Helpers pour conversion Slider (0..1) <-> API (-6..6)
  const toSlider = (val: number | null) => ((val ?? 0) + 6) / 12; 
  const fromSlider = (val: number) => Math.round(val * 12 - 6);   
</script>

<div class="settings-page">
  
  <div class="settings-grid">

    <!-- CARTE 1 : PERSONNALISATION -->
    <div class="card">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Général" />
        </div>
        <div class="card-body">
            <div class="input-group">
                <SimpleText type="label" text="Texte personnalisé" size={14} />
                <div class="spacer-sm"></div>
                <SimpleInput 
                    styleType="filled" 
                    placeholder="Ex: Mariage de Léa & Tom" 
                    bind:value={localConfig.userText!} 
                />
            </div>
        </div>
    </div>

    <!-- CARTE 2 : IMAGE (CAMERA & ECRAN) -->
    <div class="card">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Image (Écran)" />
        </div>
        <div class="card-body">
            <div class="slider-group">
                <div class="slider-label">
                    <SimpleText type="label" text="Contraste" size={14} />
                    <span class="value-badge">{localConfig.contrast ?? 0}</span>
                </div>
                <input 
                    type="range" min="0" max="1" step="0.01" class="custom-slider"
                    value={toSlider(localConfig.contrast)}
                    on:input={(e) => localConfig.contrast = fromSlider(e.currentTarget.valueAsNumber)}
                />
            </div>

            <div class="spacer"></div>

            <div class="slider-group">
                <div class="slider-label">
                    <SimpleText type="label" text="Luminosité" size={14} />
                    <span class="value-badge">{localConfig.brightness ?? 0}</span>
                </div>
                <input 
                    type="range" min="0" max="1" step="0.01" class="custom-slider"
                    value={toSlider(localConfig.brightness)}
                    on:input={(e) => localConfig.brightness = fromSlider(e.currentTarget.valueAsNumber)}
                />
            </div>
        </div>
    </div>

    <!-- CARTE 3 : IMPRIMANTE (Admin Only) -->
    {#if $isUserAdmin}
    <div class="card">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Imprimante" />
        </div>
        <div class="card-body">
            <div class="slider-group">
                <div class="slider-label">
                    <SimpleText type="label" text="Contraste impression" size={14} />
                    <span class="value-badge">{localConfig.defaultContrast ?? 0}</span>
                </div>
                <input 
                    type="range" min="0" max="1" step="0.01" class="custom-slider"
                    value={toSlider(localConfig.defaultContrast)} 
                    on:input={(e) => localConfig.defaultContrast = fromSlider(e.currentTarget.valueAsNumber)}
                />
            </div>

            <div class="spacer"></div>
            
            <div class="slider-group">
                <div class="slider-label">
                    <SimpleText type="label" text="Luminosité impression" size={14} />
                    <span class="value-badge">{localConfig.defaultBrightness ?? 0}</span>
                </div>
                <input 
                    type="range" min="0" max="1" step="0.01" class="custom-slider"
                    value={toSlider(localConfig.defaultBrightness)}
                    on:input={(e) => localConfig.defaultBrightness = fromSlider(e.currentTarget.valueAsNumber)}
                />
            </div>
        </div>
    </div>

    <!-- CARTE 4 : HARDWARE / DIVERS -->
    <div class="card">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Hardware" />
        </div>
        <div class="card-body">
            <label class="switch-row">
                <SimpleText type="label" text="Utiliser le clavier virtuel" />
                <input type="checkbox" bind:checked={localConfig.useKeyboard} />
                <span class="slider round"></span>
            </label>
        </div>
    </div>

    <!-- CARTE 5 : BOUTONS PHYSIQUES (Admin Only) -->
    <div class="card card-full">
        <div class="card-header">
            <SimpleText type="labelTitle" text="Boutons physiques — Réglages fins" />
        </div>
        <div class="card-body">
            <div class="btn-settings-grid">

                <!-- LUMINOSITÉ -->
                <div class="btn-settings-col">
                    <SimpleText type="label" text="🌟 Luminosité" size={14} />
                    <div class="spacer-sm"></div>
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Pas (+/-)" size={14} />
                            <span class="value-badge">{localConfig.brightnessStep ?? 0.5}</span>
                        </div>
                        <input type="range" min="0.1" max="1" step="0.1" class="custom-slider"
                            bind:value={localConfig.brightnessStep} />
                    </div>
                    <div class="spacer-sm"></div>
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Minimum" size={14} />
                            <span class="value-badge">{localConfig.brightnessMin ?? -6}</span>
                        </div>
                        <input type="range" min="-20" max="-1" step="1" class="custom-slider"
                            bind:value={localConfig.brightnessMin} />
                    </div>
                    <div class="spacer-sm"></div>
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Maximum" size={14} />
                            <span class="value-badge">{localConfig.brightnessMax ?? 6}</span>
                        </div>
                        <input type="range" min="1" max="20" step="1" class="custom-slider"
                            bind:value={localConfig.brightnessMax} />
                    </div>
                </div>

                <div class="btn-settings-divider"></div>

                <!-- CONTRASTE -->
                <div class="btn-settings-col">
                    <SimpleText type="label" text="🎨 Contraste" size={14} />
                    <div class="spacer-sm"></div>
                    
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Pas (+/-)" size={14} />
                            <span class="value-badge">{localConfig.contrastStep ?? 0.5}</span>
                        </div>
                        <input type="range" min="0.1" max="1" step="0.1" class="custom-slider"
                            bind:value={localConfig.contrastStep} />
                    </div>
                    <div class="spacer-sm"></div>
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Minimum" size={14} />
                            <span class="value-badge">{localConfig.contrastMin ?? -6}</span>
                        </div>
                        <input type="range" min="-20" max="-1" step="1" class="custom-slider"
                            bind:value={localConfig.contrastMin} />
                    </div>
                    <div class="spacer-sm"></div>
                    <div class="slider-group">
                        <div class="slider-label">
                            <SimpleText type="label" text="Maximum" size={14} />
                            <span class="value-badge">{localConfig.contrastMax ?? 6}</span>
                        </div>
                        <input type="range" min="1" max="20" step="1" class="custom-slider"
                            bind:value={localConfig.contrastMax} />
                    </div>
                </div>

            </div>
        </div>
    </div>
    {/if}

  </div>

  <!-- ZONE D'ACTION FLOTTANTE OU FIXE EN BAS DE PAGE -->
  <div class="save-area">
      <div class="save-btn-wrapper">
        <ActionButton type="primary" text="Enregistrer les modifications" action={save} wait={loading} />
      </div>
  </div>

  <!-- Espace pour le menu flottant -->
  <div style="height: 120px;"></div>
</div>

<style>
  .settings-page { padding: 15px; }

  /* --- GRID SYSTEM (Identique à ActionPage) --- */
  .settings-grid {
    display: grid;
    gap: 20px;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    align-items: start;
  }

  /* Carte pleine largeur pour les boutons physiques */
  .card-full {
    grid-column: 1 / -1;
  }

  /* --- CARDS --- */
  .card {
    background-color: var(--color-surface);
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    transition: transform 0.2s;
  }
  @media (min-width: 768px) {
      .card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.15); }
  }

  .card-header {
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(0,0,0,0.1);
  }

  .spacer { height: 15px; }
  .spacer-sm { height: 5px; }

  /* --- SAVE BUTTON AREA --- */
  .save-area {
      margin-top: 30px;
      display: flex;
      justify-content: center;
  }
  .save-btn-wrapper {
      width: 100%;
      max-width: 400px;
  }

  /* --- CUSTOM SLIDERS --- */
  .slider-group { display: flex; flex-direction: column; gap: 8px; }
  
  .slider-label { display: flex; justify-content: space-between; align-items: center; }
  
  .value-badge {
      background-color: var(--color-primary-dark);
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: bold;
      min-width: 30px;
      text-align: center;
  }

  /* Le Slider CSS Reset & Style */
  .custom-slider {
      -webkit-appearance: none;
      width: 100%;
      height: 6px;
      background: rgba(0,0,0,0.2);
      border-radius: 5px;
      outline: none;
      opacity: 0.8;
      transition: opacity .2s;
  }
  .custom-slider:hover { opacity: 1; }

  /* Le curseur (Thumb) */
  .custom-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--color-secondary);
      cursor: pointer;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      border: 2px solid white;
  }

  .custom-slider::-moz-range-thumb {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--color-secondary);
      cursor: pointer;
      border: 2px solid white;
  }

  /* --- SWITCH (CHECKBOX) STYLE --- */
  .switch-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      padding: 5px 0;
  }
  
  .switch-row input { display: none; }

  .slider.round {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 26px;
      background-color: #ccc;
      border-radius: 34px;
      transition: .4s;
  }

  .slider.round:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      border-radius: 50%;
      transition: .4s;
  }

  input:checked + .slider.round {
      background-color: var(--color-secondary);
  }

  input:checked + .slider.round:before {
      transform: translateX(24px);
  }

  /* --- PHYSICAL BUTTONS SETTINGS --- */
  .btn-settings-grid {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
  }

  .btn-settings-col {
      flex: 1;
      min-width: 200px;
      display: flex;
      flex-direction: column;
      gap: 12px;
  }

  .btn-settings-divider {
      width: 1px;
      background: rgba(0,0,0,0.1);
      align-self: stretch;
  }

  .number-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
  }

  .number-label {
      flex: 1;
      font-size: 13px;
      color: var(--color-text, #333);
      display: flex;
      flex-direction: column;
  }

  .hint {
      font-size: 10px;
      color: rgba(0,0,0,0.4);
      font-weight: normal;
  }

  .number-input {
      width: 80px;
      padding: 6px 10px;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,0.2);
      background: var(--color-background, #f5f5f5);
      font-size: 14px;
      font-weight: bold;
      text-align: center;
      color: var(--color-text, #333);
      outline: none;
      transition: border-color 0.2s;
  }
  .number-input:focus {
      border-color: var(--color-secondary);
  }
</style>