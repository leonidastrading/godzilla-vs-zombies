# Godzilla vs Zombies 🦖🧟

A custom series for [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts) v5 that draws each OHLC bar as a picture:

- **Up bar** (close ≥ open): a kaiju with glowing dorsal spines
- **Down bar** (close < open): a shambling zombie

The demo plots a daily snapshot of **QQQ**.

![QQQ chart](docs/screenshot.png)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Use in your own chart

```ts
import { createChart } from 'lightweight-charts';
import { addKaijuBarsSeries } from './src/kaiju-bars';

const chart = createChart(el, { autoSize: true });
const series = addKaijuBarsSeries(chart, { span: 'range', fit: 'stretch' });
series.setData([{ time: '2026-12-15', open: 637.43, high: 639.23, low: 629.68, close: 630.10 }, /* ... */]);
```

### Options

| option | default | description |
| --- | --- | --- |
| `upImage` / `downImage` | bundled SVGs | Any image URL, data URL, or raw SVG markup |
| `span` | `'range'` | `'range'`: picture spans high→low (feet on the low, head at the high). `'body'`: spans open→close, with thin wicks |
| `fit` | `'stretch'` | `'stretch'` fills the bar box; `'contain'` keeps proportions |
| `widthRatio` | `0.9` | Picture width as a fraction of bar spacing |
| `minHeight` | `14` | Minimum picture height (px) so flat days stay visible |
| `glow` | `true` | Colored glow (blue for kaiju, red for zombies) |

### Image quality

Each image is rasterised once into several sizes (1200px tall down to about 12px). Every bar is painted from the smallest size that is still at least as large as the bar on screen. This gives sharp detail when zoomed in and no shimmer when zoomed out, at full device-pixel-ratio resolution.

## Files

- `src/kaiju-bars/`: the plugin (view, renderer, sprite cache, options)
- `src/art/`: original vector art (`kaiju.svg`, `zombie.svg`)
- `src/demo/`: QQQ demo page
- `public/data/qqq-daily.json`: QQQ daily OHLC (Yahoo Finance snapshot, 2026-06-15 → 2026-12-15)
