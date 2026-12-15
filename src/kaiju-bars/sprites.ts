/**
 * Sprite cache: turns an image source (URL, data URL or raw SVG markup) into a
 * set of pre-rasterised "mip" levels so every bar can be painted from a bitmap
 * that is close to its on-screen size. This keeps the art crisp when bars are
 * wide and avoids shimmering/aliasing when bars are tiny.
 */

export interface Sprite {
	readonly aspect: number; // width / height
	pick(width: number, height: number): CanvasImageSource;
}

type Level = { w: number; h: number; canvas: HTMLCanvasElement };

const MAX_HEIGHT = 1200;
const MIN_HEIGHT = 12;

function toUrl(source: string): { url: string; revoke?: () => void } {
	const trimmed = source.trimStart();
	if (trimmed.startsWith('<svg') || trimmed.startsWith('<?xml')) {
		const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
		return { url, revoke: () => URL.revokeObjectURL(url) };
	}
	return { url: source };
}

function loadImage(source: string): Promise<HTMLImageElement> {
	const { url, revoke } = toUrl(source);
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = 'anonymous';
		img.decoding = 'async';
		img.onload = () => {
			resolve(img);
			// Keep the blob URL alive until the image has been rasterised.
			setTimeout(() => revoke?.(), 0);
		};
		img.onerror = () => {
			revoke?.();
			reject(new Error(`kaiju-bars: failed to load image ${source.slice(0, 80)}`));
		};
		img.src = url;
	});
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('kaiju-bars: 2d context unavailable');
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	return [canvas, ctx];
}

export async function loadSprite(source: string): Promise<Sprite> {
	const img = await loadImage(source);
	const isVector = /\.svg($|\?)/i.test(source) || source.trimStart().startsWith('<');
	const nw = img.naturalWidth || 240;
	const nh = img.naturalHeight || 600;
	const aspect = nw / nh;

	const levels: Level[] = [];
	// Vector art is rasterised directly at each level (sharpest result); bitmaps are
	// halved step by step from the previous level (classic high-quality downscale).
	let h = isVector ? MAX_HEIGHT : Math.min(nh, MAX_HEIGHT);
	let prev: CanvasImageSource = img;
	while (h >= MIN_HEIGHT) {
		const w = Math.max(1, Math.round(h * aspect));
		const [canvas, ctx] = makeCanvas(w, h);
		ctx.drawImage(isVector ? img : prev, 0, 0, w, h);
		levels.push({ w, h, canvas });
		prev = canvas;
		h = Math.round(h / 2);
	}

	return {
		aspect,
		pick(width: number, height: number) {
			// Smallest level that is still at least as big as the target on both axes.
			for (let i = levels.length - 1; i >= 0; i--) {
				const l = levels[i];
				if (l.w >= width && l.h >= height) return l.canvas;
			}
			return levels[0].canvas;
		},
	};
}
