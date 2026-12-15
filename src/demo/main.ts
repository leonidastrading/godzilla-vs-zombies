import { createChart, ColorType, CrosshairMode, type MouseEventParams, type Time } from 'lightweight-charts';
import { addKaijuBarsSeries, type KaijuBarData, type KaijuBarsOptions } from '../kaiju-bars';

const container = document.getElementById('chart')!;
const chart = createChart(container, {
	autoSize: true,
	layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#8a93a6', fontSize: 12 },
	grid: { vertLines: { color: 'rgba(42, 50, 69, 0.45)' }, horzLines: { color: 'rgba(42, 50, 69, 0.45)' } },
	crosshair: { mode: CrosshairMode.Normal },
	rightPriceScale: { borderColor: '#2a3245', scaleMargins: { top: 0.08, bottom: 0.06 } },
	timeScale: { borderColor: '#2a3245', barSpacing: 14, rightOffset: 3 },
});

const series = addKaijuBarsSeries(chart, { priceLineColor: '#8a93a6' });

const legend = document.getElementById('legend')!;
const fmt = (n: number) => n.toFixed(2);
let bars: KaijuBarData[] = [];

function showLegend(d: KaijuBarData | undefined) {
	if (!d) return;
	const i = bars.indexOf(d);
	const prev = i > 0 ? bars[i - 1].close : d.open;
	const chg = d.close - prev;
	const cls = d.close >= d.open ? 'up' : 'down';
	legend.innerHTML =
		`<b>${d.time}</b> O <b>${fmt(d.open)}</b> H <b>${fmt(d.high)}</b> L <b>${fmt(d.low)}</b> C <b class="${cls}">${fmt(d.close)}</b>` +
		`<span class="${chg >= 0 ? 'up' : 'down'}">${chg >= 0 ? '+' : ''}${fmt(chg)} (${((chg / prev) * 100).toFixed(2)}%)</span>`;
}

chart.subscribeCrosshairMove((p: MouseEventParams<Time>) => {
	showLegend((p.seriesData.get(series) as KaijuBarData | undefined) ?? bars[bars.length - 1]);
});

fetch(`${import.meta.env.BASE_URL}data/qqq-daily.json`)
	.then(r => r.json())
	.then((data: KaijuBarData[]) => {
		bars = data;
		series.setData(data);
		chart.timeScale().setVisibleLogicalRange({ from: data.length - 40, to: data.length + 2 });
		showLegend(data[data.length - 1]);
	});

const bind = <K extends keyof KaijuBarsOptions>(id: string, key: K, read: (el: HTMLInputElement) => KaijuBarsOptions[K]) => {
	const el = document.getElementById(id) as HTMLInputElement;
	el.addEventListener('change', () => series.applyOptions({ [key]: read(el) } as Partial<KaijuBarsOptions>));
};
bind('span', 'span', el => el.value as KaijuBarsOptions['span']);
bind('fit', 'fit', el => el.value as KaijuBarsOptions['fit']);
bind('glow', 'glow', el => el.checked);
