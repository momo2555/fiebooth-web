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

	function toggleDrawer() {
		drawerOpen = !drawerOpen;
	}

	function handleLogout() {
		dialogUtils.showConfirm('Déconnexion', 'Se déconnecter ?', () => {
			api.logout();
			goto('/login');
		});
	}

	// Titres dynamiques
	$: titles = ['Photos', 'Config', 'Action'];
	$: bgColors = ['var(--color-primary)', 'var(--color-primary)', 'var(--color-primary)'];
	$: currentTitle = titles[$homeIndex];
	$: currentBg = bgColors[$homeIndex];
</script>

{#if $user}
	<div class="scaffold">
		<!-- Drawer (Menu) -->
		{#if drawerOpen}
			<div class="drawer-overlay" on:click={() => (drawerOpen = false)}></div>
			<div class="drawer">
				<PhotosMenu on:close={() => (drawerOpen = false)} />
			</div>
		{/if}

		<!-- AppBar -->
		<header class="app-bar" style:background-color={currentBg}>
			<div class="leading">
				{#if $isUserAdmin}
					<button class="icon-btn" on:click={() => (drawerOpen = true)}>
						<Icon data={icons.menu} size={30} color="white" />
					</button>
				{:else if $user.userIsGuest}
					<button
						class="icon-btn"
						on:click={() => {
							dialogUtils.showConfirm('Déconnexion', 'Se déconnecter ?', () => {
								api.logout();
								goto('/login');
							});
						}}
					>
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

			<!-- Spacer invisible pour que le dernier élément ne soit pas caché par la barre flottante -->
			<div class="bottom-spacer"></div>
		</main>

		<!-- Navigation Flottante -->
		{#if !$user.userIsGuest}
			<nav class="bottom-nav">
				<button class:active={$homeIndex === 0} on:click={() => homeIndex.set(0)}>
					<Icon data={icons.photo} size={26} />
					<span class="label">Photos</span>
				</button>
				<button class:active={$homeIndex === 1} on:click={() => homeIndex.set(1)}>
					<Icon data={icons.settings} size={26} />
					<span class="label">Config</span>
				</button>
				<button class:active={$homeIndex === 2} on:click={() => homeIndex.set(2)}>
					<Icon data={icons.shield} size={26} />
					<span class="label">Action</span>
				</button>
			</nav>
		{/if}
	</div>
{/if}

<style>
	.scaffold {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background-color: var(--color-background);
	}

	.app-bar {
		height: 70px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 15px;
		color: white;
		transition: background-color 0.3s;
		flex-shrink: 0;
	}

	.body-content {
		flex: 1;
		overflow-y: auto;
		position: relative;
		padding-top: 10px;
	}

	.bottom-spacer {
		height: 100px; /* Espace pour scroller jusqu'au bout sans que la barre ne gêne */
	}

	/* --- STYLE DE LA NAVIGATION --- */

	.bottom-nav {
		background-color: var(--color-secondary);
		display: flex;
		justify-content: space-around;
		align-items: center;
		z-index: 50; /* Au dessus du contenu */
		transition: all 0.3s ease;
	}

	.bottom-nav button {
		background: none;
		border: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: var(--color-primary-light);
		font-family: 'Smoothie Shoppe', sans-serif;
		font-size: 14px;
		cursor: pointer;
		opacity: 0.7;
		transition:
			opacity 0.2s,
			transform 0.2s;
	}

	.bottom-nav button:hover {
		opacity: 1;
		transform: scale(1.05);
	}
	.bottom-nav button.active {
		opacity: 1;
		color: var(--color-on-secondary);
		font-weight: bold;
	}
	.bottom-nav .label {
		margin-top: 4px;
	}

	/* --- RESPONSIVE RULES --- */

	/* 1. MOBILE (Par défaut) : Barre collée en bas */
	@media (max-width: 767px) {
		.bottom-nav {
			width: 100%;
			height: 70px;
			padding-bottom: env(safe-area-inset-bottom); /* Pour les iPhone récents */
		}
	}

	/* 2. DESKTOP / TABLETTE : Barre Flottante (Island) */
	@media (min-width: 768px) {
		.bottom-nav {
			position: fixed; /* Flotte par dessus le contenu */
			bottom: 30px; /* Décollé du bas */
			left: 50%;
			transform: translateX(-50%); /* Centré parfaitement */

			/* Taille modeste */
			width: auto;
			min-width: 400px; /* Largeur min pour que ça respire */
			height: 70px;

			/* Look "Moderne" */
			border-radius: 35px; /* Bords très arrondis (Pill shape) */
			box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3); /* Belle ombre portée */
			padding: 0 40px; /* Espace interne sur les côtés */
			gap: 40px; /* Espace entre les boutons */
		}

		/* Sur desktop on peut mettre icones et texte côte à côte si on veut, 
         mais l'empilement reste joli si les icones sont assez grosses */
	}

	/* --- DRAWER --- */
	.drawer-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 100;
	}
	.drawer {
		position: fixed;
		top: 0;
		left: 0;
		bottom: 0;
		width: 300px;
		z-index: 101;
		background: white;
		box-shadow: 2px 0 5px rgba(0, 0, 0, 0.5);
		animation: slideIn 0.3s forwards;
	}
	@keyframes slideIn {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(0);
		}
	}
	.icon-btn {
		background: none;
		border: none;
		font-size: 30px;
		color: white;
		cursor: pointer;
	}
</style>
