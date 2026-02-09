<script setup lang='ts'>
import TheToolbar from '@/components/toolbar/TheToolbar.vue'
import TheCanvas from '@/components/canvas/TheCanvas.vue'
</script>

<template>
	<div class="app__container">
		<TheToolbar />
		<TheCanvas />
	</div>
</template>

<style>
body {
	margin: 0;
	padding: 0;
	font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
	overflow: hidden;
}

.app__container {
	display: flex;
	flex-direction: column;
	height: 100vh;
}
</style>