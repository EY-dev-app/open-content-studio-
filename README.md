# Open Content Studio

Early open-source extraction of an existing content production project. Currently includes scene planning and comparable-age video analytics, not the full rendering dashboard.

## Quick start
Requires Node.js 22+. Run `node --test src/*.test.mjs`.

```js
import {direct} from './src/director.mjs';
console.log(direct({topic:'Space',script:'A satellite orbits Earth.',format:'short'}));
```

The research module exports `outliers` and `performance` for supplied metrics. No API keys are required. Contributions and reproducible bug reports are welcome.
