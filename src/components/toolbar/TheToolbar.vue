<script setup lang='ts'>
import { computed, ref } from 'vue'
import { useDrawingStore } from '@/stores/drawing'
import { storeToRefs } from 'pinia'

const fileInput = ref<HTMLInputElement | null>(null)

const store = useDrawingStore()
const {
	activeTool,
	brushColor,
	brushSize,
	eraserSize,
	zoomLevel,
	canUndo,
	canRedo
} = storeToRefs(store)

const currentSize = computed({
	get: () => activeTool.value === 'brush' ? brushSize.value : eraserSize.value,
	set: (val: number) => {
		if (activeTool.value === 'brush') brushSize.value = val
		else eraserSize.value = val
	}
})

const zoomPercent = computed(() => Math.round(zoomLevel.value * 100))

const handleFileUpload = (e: Event) => {
	const target = e.target as HTMLInputElement;
	const file = target.files?.[0];
	if (!file) return;
	
	const reader = new FileReader();
	reader.onload = (event) => {
		const result = event.target?.result as string;
		store.uploadImage(result);
	}
	
	reader.readAsDataURL(file);
	target.value = '';
}
</script>

<template>
	<div class="toolbar">
		<div class="toolbar__section">
			<div class="toolbar__group">
				<button
					@click="store.setTool('brush')"
					class="toolbar__btn"
					:class="{ 'toolbar__btn--active': activeTool === 'brush' }"
				>
					Кисть
				</button>
				<button
					@click="store.setTool('eraser')"
					class="toolbar__btn"
					:class="{ 'toolbar__btn--active': activeTool === 'eraser' }"
				>
					Ластик
				</button>
			</div>
			
			<div class="toolbar__separator"></div>
			
			<div class="toolbar__settings">
				<div v-if="activeTool === 'brush'" class="toolbar__control">
					<label class="toolbar__label">Цвет:</label>
					<input type="color" v-model="brushColor" class="toolbar__input-color">
				</div>
				
				<div class="toolbar__control">
					<label class="toolbar__label">Размер:</label>
					<span class="toolbar__size-value">{{ currentSize }}px</span>
					<input
						type="range"
						v-model.number="currentSize"
						min="1"
						max="50"
						class="toolbar__range"
					>
				</div>
			</div>
			
			<div v-if="activeTool === 'eraser'" class="toolbar__group">
				<div class="toolbar__separator"></div>
				<button class="toolbar__btn toolbar__btn--clear" @click="store.triggerClear()">
					Очистить
				</button>
			</div>
		</div>
		
		<div class="toolbar__section">
			
			<div class='toolbar__group'>
				<button class="toolbar__btn" @click="store.triggerSave()">
					Скачать
				</button>
				
				<div class="toolbar__upload">
					<button class="toolbar__btn" @click="fileInput?.click()">Загрузить</button>
					<input
						ref='fileInput'
						type="file"
						accept="image/png, image/jpeg"
						style="display: none"
						@change="handleFileUpload"
					/>
				</div>
			</div>
			
			<div class="toolbar__separator"></div>
			
			<div class="toolbar__group">
				<button
					class="toolbar__btn"
					@click="store.triggerUndo()"
					:disabled='!canUndo'
				>
					↩
				</button>
				<button
					class="toolbar__btn"
					@click="store.triggerRedo()"
					:disabled='!canRedo'
				>
					↪
				</button>
			</div>
			
			<div class="toolbar__separator"></div>
			
			<div class="toolbar__zoom">
				<button
					class="toolbar__btn toolbar__btn--zoom"
					@click="store.zoomOut()"
					:disabled="zoomLevel <= 0.5"
				>
					−
				</button>
				
				<span
					class="toolbar__zoom-value"
					@click="store.resetZoom()"
					title="Сбросить масштаб"
				>
       {{ zoomPercent }}%
     </span>
				
				<button
					class="toolbar__btn toolbar__btn--zoom"
					@click="store.zoomIn()"
					:disabled="zoomLevel >= 3"
				>
					+
				</button>
			</div>
		</div>
	</div>
</template>

<style scoped>
.toolbar {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.5rem 1rem;
	background-color: #f8f9fa;
	border-bottom: 1px solid #dee2e6;
	height: 60px;
	user-select: none;
	box-sizing: border-box;
}

.toolbar__section {
	display: flex;
	gap: 1rem;
	align-items: center;
}

.toolbar__group,
.toolbar__settings,
.toolbar__zoom {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}

.toolbar__separator {
	width: 1px;
	height: 24px;
	background-color: #ccc;
	margin: 0 0.5rem;
}

.toolbar__zoom {
	min-width: 120px;
	justify-content: center;
}

.toolbar__zoom-value {
	font-family: monospace;
	font-size: 1rem;
	width: 3.5rem;
	text-align: center;
	cursor: pointer;
}

.toolbar__control {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-size: 0.9rem;
}

.toolbar__size-value {
	display: inline-block;
	width: 40px;
	text-align: right;
	font-variant-numeric: tabular-nums;
}

.toolbar__btn {
	padding: 0.5rem 0.8rem;
	cursor: pointer;
	border: 1px solid #ced4da;
	background: white;
	border-radius: 6px;
	font-size: 0.9rem;
	transition: background-color 0.2s, border-color 0.2s;
	color: #212529;
	
	display: inline-flex;
	align-items: center;
	justify-content: center;
}

.toolbar__btn--zoom {
	width: 36px;
	height: 34px;
	padding: 0;
	font-weight: bold;
	font-size: 1.1rem;
}

.toolbar__btn:hover:not(:disabled):not(.toolbar__btn--active):not(.toolbar__btn--clear) {
	background-color: #e9ecef;
}

.toolbar__btn--active {
	background-color: #0d6efd;
	color: white;
	border-color: #0d6efd;
}

.toolbar__btn--active:hover {
	background-color: #0b5ed7;
	border-color: #0a58ca;
}

.toolbar__btn--clear {
	background-color: #dc3545;
	color: white;
	border-color: #dc3545;
}

.toolbar__btn--clear:hover {
	background-color: #bb2d3b;
	border-color: #b02a37;
}

.toolbar__btn:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.toolbar__range,
.toolbar__input-color {
	cursor: pointer;
}
</style>