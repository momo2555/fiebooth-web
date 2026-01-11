<!-- src/lib/components/PhotosMenu.svelte -->
<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { api } from '$lib/api';

	import SimpleText from './SimpleText.svelte';
	import ActionButton from './ActionButton.svelte';
	import SimpleCloseButton from './SimpleCloseButton.svelte';
	import { selectedUser } from '$lib/stores';

	const dispatch = createEventDispatcher();

	// Chargement asynchrone des utilisateurs
	let usersPromise = api.getUsersList();

	function selectUser(userName: string) {
		// Dans l'API on a créé une fonction pour ça qui met à jour le store
		// Mais ici tu faisais Globals.selectedUser = user, puis updateImageList
		// Pour simplifier, on appelle une méthode de l'api si elle existe, sinon on met à jour le store manuellement.
		// Ajoutons updateSelectedUser à l'api.ts plus tard ou faisons le à la main:

		selectedUser.set(userName);
		api.updateImageList(); // Recalcule la liste

		dispatch('close');
	}
</script>

<div class="menu-container">
	<div class="header">
		<div class="close-wrapper">
			<SimpleCloseButton on:close />
		</div>

		<div class="avatar">
			<SimpleText type="bigText" text="AD" center />
		</div>

		<div class="title-wrapper">
			<SimpleText type="titleText" text="Admin" />
		</div>
	</div>

	<div class="content">
		<ActionButton type="sideMenu" text="Toutes les photos" action={() => selectUser('all')} />

		<div class="spacer"></div>
		<SimpleText type="labelTitle" text="Photos par utilisateurs" />
		<div class="spacer"></div>

		{#await usersPromise}
			<div class="loading">Chargement...</div>
		{:then users}
			{#each users as user}
				<div class="user-item">
					<ActionButton type="sideMenu" text={user} action={() => selectUser(user)} />
				</div>
			{/each}
		{:catch error}
			<SimpleText type="label" text="Erreur chargement utilisateurs" color="red" />
		{/await}
	</div>
</div>

<style>
	.menu-container {
		background-color: var(--color-background);
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.header {
		background-color: var(--color-primary);
		padding-bottom: 20px;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.close-wrapper {
		width: 100%;
		padding: 15px 0 0 15px;
		display: flex;
		justify-content: flex-start;
	}
	.avatar {
		background-color: var(--color-secondary);
		width: 100px;
		height: 100px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 10px;
	}
	.title-wrapper {
		margin-top: 10px;
	}

	.content {
		padding: 8px;
	}
	.spacer {
		height: 20px;
	}
	.user-item {
		margin-bottom: 10px;
	}
	.loading {
		color: white;
		text-align: center;
		margin-top: 20px;
	}
</style>
