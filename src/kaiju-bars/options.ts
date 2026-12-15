import { customSeriesDefaultOptions, type CustomData, type CustomSeriesOptions, type Time } from 'lightweight-charts';
import kaijuSvg from '../art/kaiju.svg?raw';
import zombieSvg from '../art/zombie.svg?raw';

export interface KaijuBarData extends CustomData<Time> {
	open: number;
	high: number;
	low: number;
	close: number;
}

export interface KaijuBarsOptions extends CustomSeriesOptions {
	/** Image for bars where close >= open. URL, data URL, or raw SVG markup. */
	upImage: string;
	/** Image for bars where close < open. URL, data URL, or raw SVG markup. */
	downImage: string;
	/**
	 * Vertical extent of each picture:
	 * - 'range': from high to low (the creature's head touches the high, its feet stand on the low)
	 * - 'body':  from open to close, with thin wicks for the rest of the range
	 */
	span: 'range' | 'body';
	/**
	 * - 'stretch': picture fills the whole bar box (it gets taller/squatter with the bar)
	 * - 'contain': picture keeps its proportions and stands on the bottom of the box
	 */
	fit: 'stretch' | 'contain';
	/** Picture width as a fraction of bar spacing (0..1). */
	widthRatio: number;
	/** Minimum picture height in CSS pixels, so flat bars stay visible. */
	minHeight: number;
	/** Soft colored glow behind each picture. */
	glow: boolean;
	upGlowColor: string;
	downGlowColor: string;
	/** Wick colors (only drawn with span: 'body'). */
	upWickColor: string;
	downWickColor: string;
}

export const kaijuBarsDefaultOptions: KaijuBarsOptions = {
	...customSeriesDefaultOptions,
	color: '#3fbf5a',
	upImage: kaijuSvg,
	downImage: zombieSvg,
	span: 'range',
	fit: 'stretch',
	widthRatio: 0.9,
	minHeight: 14,
	glow: true,
	upGlowColor: 'rgba(80, 220, 255, 0.55)',
	downGlowColor: 'rgba(255, 50, 40, 0.5)',
	upWickColor: '#7fdcff',
	downWickColor: '#ff6a5a',
};
