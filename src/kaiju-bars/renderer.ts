import type {
	ICustomSeriesPaneRenderer,
	PaneRendererCustomData,
	PriceToCoordinateConverter,
	Time,
} from 'lightweight-charts';
import type { KaijuBarData, KaijuBarsOptions } from './options';
import type { Sprite } from './sprites';

type CanvasRenderingTarget2D = Parameters<ICustomSeriesPaneRenderer['draw']>[0];
type BitmapCoordinatesRenderingScope = Parameters<Parameters<CanvasRenderingTarget2D['useBitmapCoordinateSpace']>[0]>[0];

export interface SpriteSet {
	up: Sprite | null;
	down: Sprite | null;
}

export class KaijuBarsRenderer implements ICustomSeriesPaneRenderer {
	private _data: PaneRendererCustomData<Time, KaijuBarData> | null = null;
	private _options: KaijuBarsOptions | null = null;

	constructor(private readonly _sprites: SpriteSet) {}

	update(data: PaneRendererCustomData<Time, KaijuBarData>, options: KaijuBarsOptions): void {
		this._data = data;
		this._options = options;
	}

	draw(target: CanvasRenderingTarget2D, priceToCoordinate: PriceToCoordinateConverter): void {
		target.useBitmapCoordinateSpace(scope => this._drawImpl(scope, priceToCoordinate));
	}

	private _drawImpl(scope: BitmapCoordinatesRenderingScope, toY: PriceToCoordinateConverter): void {
		const data = this._data;
		const opts = this._options;
		if (!data || !opts || data.visibleRange === null || data.bars.length === 0) return;

		const { context: ctx, horizontalPixelRatio: hpr, verticalPixelRatio: vpr } = scope;
		const spacing = data.barSpacing * Math.max(1, data.conflationFactor ?? 1);
		const boxW = Math.max(1, spacing * Math.min(1, Math.max(0.05, opts.widthRatio)) * hpr);
		const minH = opts.minHeight * vpr;
		const glowBlur = Math.min(14, Math.max(2, boxW * 0.35));

		ctx.save();
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';

		for (let i = data.visibleRange.from; i < data.visibleRange.to; i++) {
			const bar = data.bars[i];
			const d = bar.originalData;
			if (d === undefined || d.open === undefined) continue;

			const isUp = d.close >= d.open;
			const sprite = isUp ? this._sprites.up : this._sprites.down;

			const topPrice = opts.span === 'body' ? Math.max(d.open, d.close) : d.high;
			const botPrice = opts.span === 'body' ? Math.min(d.open, d.close) : d.low;
			const yTop = toY(topPrice);
			const yBot = toY(botPrice);
			if (yTop === null || yBot === null) continue;

			const cx = bar.x * hpr;
			let top = Math.min(yTop, yBot) * vpr;
			let bottom = Math.max(yTop, yBot) * vpr;
			if (bottom - top < minH) {
				const mid = (top + bottom) / 2;
				top = mid - minH / 2;
				bottom = mid + minH / 2;
			}

			if (opts.span === 'body') {
				const yh = toY(d.high);
				const yl = toY(d.low);
				if (yh !== null && yl !== null) {
					ctx.fillStyle = isUp ? opts.upWickColor : opts.downWickColor;
					const ww = Math.max(1, Math.round(hpr));
					ctx.fillRect(Math.round(cx - ww / 2), yh * vpr, ww, (yl - yh) * vpr);
				}
			}

			let w = boxW;
			let h = bottom - top;
			if (sprite && opts.fit === 'contain') {
				// Keep proportions; never wider than the slot. Stand on the bottom edge.
				const scale = Math.min(boxW / sprite.aspect, h);
				h = scale;
				w = scale * sprite.aspect;
				top = bottom - h;
			}
			const left = cx - w / 2;

			if (!sprite) {
				// Images still loading: draw a plain body so the chart is never empty.
				ctx.fillStyle = isUp ? opts.upWickColor : opts.downWickColor;
				ctx.fillRect(left, top, w, h);
				continue;
			}

			if (opts.glow) {
				ctx.shadowColor = isUp ? opts.upGlowColor : opts.downGlowColor;
				ctx.shadowBlur = glowBlur;
			}
			ctx.drawImage(sprite.pick(w, h), left, top, w, h);
			if (opts.glow) ctx.shadowBlur = 0;
		}

		ctx.restore();
	}
}
