import { defineStore } from 'pinia'
import { ref } from 'vue'

export type DrawingTool = 'brush' | 'eraser'

export const useDrawingStore = defineStore('drawing', () => {
	const activeTool = ref<DrawingTool>('brush')
	const brushSize = ref<number>(5)
	const eraserSize = ref<number>(20)
	const brushColor = ref<string>('#000000')
	const clearIndex = ref<number>(0)
	
	const zoomLevel = ref<number>(.9) // 1 = 100%
	
	const undoTrigger = ref<number>(0);
	const redoTrigger = ref<number>(0);
	const saveTrigger = ref<number>(0);
	
	const canUndo = ref<boolean>(false);
	const canRedo = ref<boolean>(false);
	
	const triggerUndo = () => undoTrigger.value++;
	const triggerRedo = () => redoTrigger.value++;
	const triggerSave = () => saveTrigger.value++;
	
	const uploadedImage = ref<string | null>(null);
	const uploadImage = (url: string | null) => {
		uploadedImage.value = url
	};
	
	const setTool = (tool: DrawingTool) => {
		activeTool.value = tool
	}
	
	const triggerClear = () => {
		clearIndex.value++
	}
	
	const zoomIn = () => {
		if (zoomLevel.value < 3) zoomLevel.value = Number((zoomLevel.value + 0.1).toFixed(1))
	}
	
	const zoomOut = () => {
		if (zoomLevel.value > 0.5) zoomLevel.value = Number((zoomLevel.value - 0.1).toFixed(1))
	}
	
	const resetZoom = () => {
		zoomLevel.value = 1
	}
	
	return {
		activeTool,
		brushSize,
		eraserSize,
		brushColor,
		clearIndex,
		zoomLevel,
		setTool,
		triggerClear,
		zoomIn,
		zoomOut,
		resetZoom,
		undoTrigger,
		redoTrigger,
		saveTrigger,
		canUndo,
		canRedo,
		triggerUndo,
		triggerRedo,
		triggerSave,
		uploadedImage,
		uploadImage,
	}
})