<script lang="ts">
    import NavHost from '../../components/molecules/NavHost.svelte';
    import Bookshelf from '../../components/organisms/Bookshelf.svelte';
</script>

<svelte:head>
    <title>Library | 9cr</title>
    <meta name="description" content="Browse and read your book collection on 9cr." />
</svelte:head>

<NavHost />
<main>
    <Bookshelf view="library" />
</main>
