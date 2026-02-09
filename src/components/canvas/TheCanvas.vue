<script setup lang='ts'>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useDrawingStore } from '@/stores/drawing'
import { storeToRefs } from 'pinia'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const cursorRef = ref<HTMLDivElement | null>(null)
const ctx = ref<CanvasRenderingContext2D | null>(null)

const isDrawing = ref<boolean>(false)
const isHovering = ref(false)

const store = useDrawingStore()
const { activeTool, brushSize, eraserSize, brushColor, clearIndex, zoomLevel } = storeToRefs(store)

// Размеры инструмента
const currentToolSize = computed(() => {
	return activeTool.value === 'brush' ? brushSize.value : eraserSize.value
})

// Настройка контекста рисования
const updateContextSettings = () => {
	if (!ctx.value) return
	
	ctx.value.lineCap = 'round'
	ctx.value.lineJoin = 'round'
	
	const size = activeTool.value === 'brush' ? brushSize.value : eraserSize.value
	ctx.value.lineWidth = size
	
	ctx.value.globalCompositeOperation = 'source-over'
	
	if (activeTool.value === 'eraser') {
		ctx.value.strokeStyle = '#ffffff'
	} else {
		ctx.value.strokeStyle = brushColor.value
	}
}

// Очистка
const clearCanvas = () => {
	const canvas = canvasRef.value
	if (!canvas || !ctx.value) return
	
	ctx.value.setTransform(1, 0, 0, 1, 0, 0)
	
	ctx.value.clearRect(0, 0, canvas.width, canvas.height)
	ctx.value.fillStyle = '#ffffff'
	ctx.value.fillRect(0, 0, canvas.width, canvas.height)
	
	updateContextSettings()
	ctx.value.beginPath()
}

// Предотвращаем залипание кисти
const handleGlobalMouseUp = () => {
	if (isDrawing.value) stopDrawing()
}

onMounted(() => {
	const canvas = canvasRef.value
	if (!canvas) return
	
	canvas.width = 800
	canvas.height = 600
	
	ctx.value = canvas.getContext('2d', { alpha: false })
	if (ctx.value) clearCanvas()
	
	window.addEventListener('mouseup', handleGlobalMouseUp)
})

onUnmounted(() => {
	window.removeEventListener('mouseup', handleGlobalMouseUp)
})

watch(() => store.clearIndex, clearCanvas)

watch([activeTool, brushSize, eraserSize, brushColor], () => {
	if (ctx.value) {
		ctx.value.beginPath()
		updateContextSettings()
	}
})

// Получение координат с учетом масштабирования CSS
const getCoords = (e: MouseEvent) => {
	const canvas = canvasRef.value
	if (!canvas) return { x: 0, y: 0 }
	
	const rect = canvas.getBoundingClientRect()
	
	const scaleX = canvas.width / rect.width
	const scaleY = canvas.height / rect.height
	
	return {
		x: (e.clientX - rect.left) * scaleX,
		y: (e.clientY - rect.top) * scaleY
	}
}

const handleMouseMove = (e: MouseEvent) => {
	if (cursorRef.value) {
		cursorRef.value.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
	}
	
	if (isDrawing.value && ctx.value) {
		const { x, y } = getCoords(e)
		ctx.value.lineTo(x, y)
		ctx.value.stroke()
	}
}

const startDrawing = (e: MouseEvent) => {
	if (e.button !== 0 || !ctx.value || !canvasRef.value) return
	
	isDrawing.value = true
	updateContextSettings()
	
	const { x, y } = getCoords(e)
	
	ctx.value.beginPath()
	ctx.value.moveTo(x, y)
	
	ctx.value.lineTo(x, y)
	ctx.value.stroke()
}

const stopDrawing = () => {
	if (!isDrawing.value || !ctx.value) return
	isDrawing.value = false
	ctx.value.beginPath()
}
</script>

<template>
	<div class="canvas__wrapper">
		<canvas
			ref="canvasRef"
			class="canvas__element"
			:class="{ 'canvas__element--hidden-cursor': isHovering }"
			:style="{ transform: `scale(${zoomLevel})` }"
			@mousedown="startDrawing"
			@mousemove="handleMouseMove"
			@mouseenter="isHovering = true"
			@mouseleave="isHovering = false"
		>
		</canvas>
		
		<div
			v-show="isHovering"
			ref="cursorRef"
			class="canvas__cursor"
			:style="{
        width: (currentToolSize * zoomLevel) + 'px',
        height: (currentToolSize * zoomLevel) + 'px',
        border: activeTool === 'eraser' ? '1px solid #333' : '1px solid rgba(0,0,0,0.5)',
        backgroundColor: activeTool === 'brush' ? brushColor : 'rgba(255,255,255, 0.5)'
      }"
		>
		</div>
	</div>
</template>

<style scoped>
.canvas__wrapper {
	display: flex;
	justify-content: center;
	align-items: center;
	background-color: #333;
	padding: 2rem;
	height: calc(100vh - 77px);
	overflow: hidden;
	position: relative;
}

.canvas__element {
	background-color: white;
	box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
	transition: transform 0.1s linear;
	transform-origin: center center;
}

.canvas__element--hidden-cursor {
	cursor: none;
}

.canvas__cursor {
	position: fixed;
	top: 0;
	left: 0;
	pointer-events: none;
	border-radius: 50%;
	z-index: 9999;
	box-sizing: border-box;
	box-shadow: 0 0 2px rgba(255, 255, 255, 0.8);
	will-change: transform;
}
</style>