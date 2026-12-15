import type {
	CustomSeriesPricePlotValues,
	CustomSeriesWhitespaceData,
	DeepPartial,
	IChartApi,
	ICustomSeriesPaneRenderer,
	ICustomSeriesPaneView,
	ISeriesApi,
	PaneRendererCustomData,
	Time,
	WhitespaceData,
} from 'lightweight-charts';
import { kaijuBarsDefaultOptions, type KaijuBarData, type KaijuBarsOptions } from './options';
import { KaijuBarsRenderer, type SpriteSet } from './renderer';
import { loadSprite } from './sprites';

export { kaijuBarsDefaultOptions };
export type { KaijuBarData, KaijuBarsOptions };

/**
 * Custom series view for Lightweight Charts: OHLC bars drawn as pictures.
 * Up bars (close >= open) use `upImage` (a kaiju by default), down bars use
 * `downImage` (a zombie by default).
 */
export class KaijuBarsSeries implements ICustomSeriesPaneView<Time, KaijuBarData, KaijuBarsOptions> {
	private readonly _sprites: SpriteSet = { up: null, down: null };
	private readonly _renderer = new KaijuBarsRenderer(this._sprites);
	private _sources = { up: '', down: '' };
	private _destroyed = false;

	/** Called whenever a sprite finishes loading; set by `addKaijuBarsSeries`. */
	onSpritesChanged: (() => void) | null = null;

	renderer(): ICustomSeriesPaneRenderer {
		return this._renderer;
	}

	update(data: PaneRendererCustomData<Time, KaijuBarData>, options: KaijuBarsOptions): void {
		this._syncSprite('up', options.upImage);
		this._syncSprite('down', options.downImage);
		this._renderer.update(data, options);
	}

	priceValueBuilder(d: KaijuBarData): CustomSeriesPricePlotValues {
		return [d.low, d.high, d.close];
	}

	isWhitespace(d: KaijuBarData | CustomSeriesWhitespaceData<Time>): d is CustomSeriesWhitespaceData<Time> {
		return (d as Partial<KaijuBarData>).close === undefined;
	}

	defaultOptions(): KaijuBarsOptions {
		return kaijuBarsDefaultOptions;
	}

	destroy(): void {
		this._destroyed = true;
		this.onSpritesChanged = null;
	}

	private _syncSprite(kind: 'up' | 'down', source: string): void {
		if (this._sources[kind] === source) return;
		this._sources[kind] = source;
		loadSprite(source).then(
			sprite => {
				if (this._destroyed || this._sources[kind] !== source) return;
				this._sprites[kind] = sprite;
				this.onSpritesChanged?.();
			},
			err => console.error(err),
		);
	}
}

/**
 * Convenience helper: adds the series to a chart and repaints automatically once
 * the images have been decoded.
 */
export function addKaijuBarsSeries(
	chart: IChartApi,
	options: DeepPartial<KaijuBarsOptions> = {},
	paneIndex?: number,
): ISeriesApi<'Custom', Time, KaijuBarData | WhitespaceData<Time>, KaijuBarsOptions> {
	const view = new KaijuBarsSeries();
	const series = chart.addCustomSeries(view, options, paneIndex);
	// An empty applyOptions call invalidates the series and triggers a repaint.
	view.onSpritesChanged = () => series.applyOptions({});
	return series;
}
