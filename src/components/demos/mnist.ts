import params from './weights.json';
export const names = [
  'Input',
  'Conv 1',
  'ReLU 1',
  'Pool 1',
  'Conv 2',
  'ReLU 2',
  'Pool 2',
  'Flatten',
  'Dense',
  'Softmax',
];
export const widths = [28, 26, 26, 13, 11, 11, 5, 25, 10, 10];
export const channels = [1, 6, 6, 6, 10, 10, 10, 1, 1, 1];
export const help = [
  'The drawing is resized and centered on a 28 × 28 grid. Each pixel ranges from 0 to 1.',
  'Six learned filters scan the input. Each cell adds a bias to nine weighted pixels.',
  'ReLU keeps positive values and sets negative values to zero.',
  'Each 2 × 2 window passes its largest value to the next layer.',
  'Each filter looks at a 3 × 3 patch across all six channels, combining 54 values.',
  'ReLU removes negative responses from the second convolution.',
  'Max pooling keeps the strongest response per 2 × 2 window. The unmatched last row and column are dropped.',
  'The ten 5 × 5 maps become one 250-value vector, shown here in rows of 25.',
  'Each digit gets a score from 250 weighted inputs plus one bias.',
  'Softmax converts the ten scores into probabilities that add up to one.',
];
// Row-major feature maps, with channels first. PyTorch Conv2d stores weights
// in output channel, input channel, row, column order.
export function cnn(input: number[]) {
  const [w1, b1, w2, b2, w3, b3] = params;
  const layers = [input];
  function block(n: number, channels: number, w: number[], b: number[]) {
    const a = layers[layers.length - 1],
      m = n - 2,
      h = m >> 1;
    const conv: number[] = [],
      pool: number[] = [];
    for (let f = 0; f < b.length; f++) {
      for (let y = 0; y < m; y++)
        for (let x = 0; x < m; x++) {
          let total = b[f],
            k = f * channels * 9;
          for (let c = 0; c < channels; c++)
            for (let r = 0; r < 3; r++) {
              let j = (c * n + y + r) * n + x;
              for (let col = 0; col < 3; col++) total += w[k++] * a[j++];
            }
          conv.push(total);
        }
    }
    const relu = conv.map((v) => Math.max(v, 0));
    for (let f = 0; f < b.length; f++)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < h; x++) {
          const j = (f * m + 2 * y) * m + 2 * x;
          pool.push(Math.max(relu[j], relu[j + 1], relu[j + m], relu[j + m + 1]));
        }
    layers.push(conv, relu, pool);
  }
  block(28, 1, w1, b1);
  block(13, 6, w2, b2);
  const flat = layers[layers.length - 1];
  const scores = b3.map((bias, i) => flat.reduce((s, v, j) => s + v * w3[i * 250 + j], bias));
  const exp = scores.map((v) => Math.exp(v - Math.max(...scores)));
  layers.push(
    flat,
    scores,
    exp.map((v) => v / exp.reduce((s, a) => s + a)),
  );
  return layers;
}

// Fit the ink into a 20-pixel box and center its mass on the MNIST grid.
export function normalize(rgba: Uint8ClampedArray) {
  let l = 224,
    t = 224,
    r = 0,
    b = 0,
    sx = 0,
    sy = 0,
    sum = 0;
  for (let i = 0; i < 224 * 224; i++) {
    const a = rgba[i * 4 + 3] / 255;
    if (!a) continue;
    const x = i % 224,
      y = (i / 224) | 0;
    l = Math.min(l, x);
    r = Math.max(r, x);
    t = Math.min(t, y);
    b = Math.max(b, y);
    sx += a * x;
    sy += a * y;
    sum += a;
  }
  if (!sum) return null;
  const scale = 20 / Math.max(r - l + 1, b - t + 1);
  const pixels = new Float32Array(784);
  for (let y = t; y <= b; y++)
    for (let x = l; x <= r; x++) {
      const col = Math.round((x - sx / sum) * scale + 13.5),
        row = Math.round((y - sy / sum) * scale + 13.5);
      if (col >= 0 && col < 28 && row >= 0 && row < 28)
        pixels[row * 28 + col] += (rgba[(y * 224 + x) * 4 + 3] * scale * scale) / 255;
    }
  return Array.from(pixels, (v) => Math.min(1, v));
}

export function explain(layers: number[][], layer: number, j: number) {
  const fmt = (x: number) => x.toFixed(4);
  const w = widths[layer],
    size = w * w,
    a = layers[layer];
  const c = Math.floor(j / size),
    y = Math.floor((j % size) / w),
    x = j % w;
  const position =
    layer < 7
      ? 'Map ' + (c + 1) + ' · row ' + (y + 1) + ' · col ' + (x + 1)
      : layer === 7
        ? 'Value ' + (j + 1)
        : 'Digit ' + j;
  const prev = layers[layer - 1],
    n = widths[layer - 1],
    v = fmt(a[j]);
  let text = '';
  const terms: string[] = [];
  function weighted(i: number, k: number, weights: number[]) {
    terms.push(fmt(prev[i]) + ' × ' + fmt(weights[k]) + ' = ' + fmt(prev[i] * weights[k]));
  }
  if (!layer) text = 'Pixel intensity = ' + v;
  if (layer === 1 || layer === 4 || layer === 8) {
    const [weights, bias] = params.slice(layer === 1 ? 0 : layer === 4 ? 2 : 4);
    if (layer === 8) for (let i = 0; i < 250; i++) weighted(i, j * 250 + i, weights);
    else {
      const count = channels[layer - 1];
      for (let z = 0; z < count; z++)
        for (let r = 0; r < 3; r++)
          for (let q = 0; q < 3; q++)
            weighted((z * n + y + r) * n + x + q, ((c * count + z) * 3 + r) * 3 + q, weights);
    }
    const b = bias[layer === 8 ? j : c];
    text =
      'Sum of ' + terms.length + ' products + bias = ' + fmt(a[j] - b) + ' + (' + fmt(b) + ') = ' + v;
  }
  if (layer === 2 || layer === 5) text = 'max(0, ' + fmt(prev[j]) + ') = ' + v;
  if (layer === 3 || layer === 6) {
    const start = (c * n + 2 * y) * n + 2 * x;
    text = 'max(' + [0, 1, n, n + 1].map((o) => fmt(prev[start + o])).join(', ') + ') = ' + v;
  }
  if (layer === 7)
    text =
      'Map ' +
      (1 + Math.floor(j / 25)) +
      ', row ' +
      (1 + Math.floor((j % 25) / 5)) +
      ', col ' +
      ((j % 5) + 1) +
      ' → ' +
      v;
  if (layer === 9) {
    const m = Math.max(...prev),
      sum = prev.reduce((s, b) => s + Math.exp(b - m), 0);
    text =
      'exp(' +
      fmt(prev[j]) +
      ' − (' +
      fmt(m) +
      ')) / ' +
      fmt(sum) +
      ' = ' +
      (100 * a[j]).toFixed(3) +
      '%';
  }

  return { position, text, terms };
}
