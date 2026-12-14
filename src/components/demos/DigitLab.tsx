import { useCallback, useRef, useEffect, useState, type PointerEvent } from 'react';
import { cnn, normalize, explain, names, widths, channels, help } from './mnist';

function Drawing({ onInput }: { onInput: (layers: number[][] | null) => void }) {
  const pad = useRef<HTMLCanvasElement>(null);
  const replace = useRef(true);
  const frame = useRef(0);
  const example = useCallback(() => {
    const ctx = pad.current!.getContext('2d')!;
    ctx.clearRect(0, 0, 224, 224);
    ctx.beginPath();
    ctx.moveTo(50, 40);
    ctx.lineTo(170, 40);
    ctx.lineTo(90, 188);
    ctx.stroke();
    replace.current = true;
    onInput(cnn(normalize(ctx.getImageData(0, 0, 224, 224).data)!));
  }, [onInput]);
  useEffect(() => {
    const canvas = pad.current!;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.lineWidth = 19;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = 'white';
    function predict() {
      frame.current = 0;
      const input = normalize(ctx.getImageData(0, 0, 224, 224).data);
      onInput(input ? cnn(input) : null);
    }
    function point(e: globalThis.PointerEvent): [number, number] {
      const box = canvas.getBoundingClientRect();
      return [((e.clientX - box.left) * 224) / box.width, ((e.clientY - box.top) * 224) / box.height];
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      if (replace.current) {
        ctx.clearRect(0, 0, 224, 224);
        replace.current = false;
      }
      canvas.setPointerCapture(e.pointerId);
      ctx.beginPath();
      ctx.moveTo(...point(e));
    };
    canvas.onpointermove = canvas.onpointerup = (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      ctx.lineTo(...point(e));
      ctx.stroke();
      if (!frame.current) frame.current = requestAnimationFrame(predict);
    };
    example();
    return () => {
      canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = null;
      cancelAnimationFrame(frame.current);
    };
  }, [onInput, example]);

  function clear() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pad.current!.getContext('2d')!.clearRect(0, 0, 224, 224);
    replace.current = false;
    onInput(null);
  }
  return (
    <div>
      <small>Draw a digit</small>
      <canvas ref={pad} id="pad" width={224} height={224} aria-label="Draw a digit" />
      <div className="chips">
        <button onClick={clear}>Clear</button>
        <button onClick={example}>Example</button>
      </div>
    </div>
  );
}

function Maps({
  layer,
  values,
  cell,
  inspect,
}: {
  layer: number;
  values: number[];
  cell: number;
  inspect: (n: number) => void;
}) {
  const maps = useRef<HTMLDivElement>(null);
  const w = widths[layer],
    h = layer === 7 ? 10 : layer > 7 ? 1 : w,
    size = w * h;
  useEffect(() => {
    const max = Math.max(0.000001, ...values.map(Math.abs));
    maps.current!.querySelectorAll('canvas').forEach((el, k) => {
      const g = el.getContext('2d')!;
      g.fillStyle = '#181817';
      g.fillRect(0, 0, el.width, el.height);
      for (let p = 0; p < size; p++) {
        const v = values[k * size + p] / max;
        g.fillStyle = v < 0 ? '#60bbff' : '#ff783b';
        g.globalAlpha = Math.sqrt(Math.abs(v));
        g.fillRect((p % w) * 10, Math.floor(p / w) * 10, 10, 10);
      }
      g.globalAlpha = 1;
      if (k === Math.floor(cell / size)) {
        g.strokeStyle = 'white';
        g.lineWidth = 1.5;
        g.strokeRect((cell % w) * 10 + 1, Math.floor((cell % size) / w) * 10 + 1, 8, 8);
      }
    });
  }, [cell, values, w, size]);
  function pick(e: PointerEvent<HTMLCanvasElement>, c: number) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(w - 1, Math.floor(((e.clientX - box.left) * w) / box.width));
    const y = Math.min(h - 1, Math.floor(((e.clientY - box.top) * h) / box.height));
    inspect(c * size + y * w + x);
  }
  return (
    <div id="maps" ref={maps} data-count={channels[layer]}>
      {Array.from({ length: channels[layer] }, (_, c) => (
        <canvas
          key={c}
          width={w * 10}
          height={h * 10}
          tabIndex={0}
          aria-label={`${names[layer]} map ${c + 1}. Use arrow keys to inspect cells.`}
          onPointerDown={(e) => pick(e, c)}
          onKeyDown={(e) => {
            const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -w, ArrowDown: w }[e.key];
            if (d) {
              e.preventDefault();
              inspect(c * size + Math.max(0, Math.min(size - 1, (cell % size) + d)));
            }
          }}
        />
      ))}
    </div>
  );
}

export default function DigitLab() {
  const [layers, setLayers] = useState<number[][] | null>(null);
  const [layer, select] = useState(1);
  const [index, focus] = useState<number | null>(null);
  const [playing, play] = useState(false);
  const odds = layers?.[9],
    best = odds ? odds.indexOf(Math.max(...odds)) : -1;
  const values = layers?.[layer];
  const cell = index ?? (values ? values.indexOf(Math.max(...values)) : 0);
  const info = layers && explain(layers, layer, cell);
  const dims =
    layer < 7
      ? [channels[layer], widths[layer], widths[layer]].join(' × ')
      : layer === 7
        ? '250 values'
        : '10 values';
  function jump(i: number) {
    focus(null);
    select(i);
    play(false);
  }
  function inspect(j: number | null) {
    focus(j);
    play(false);
  }
  const ready = !!layers;
  useEffect(() => {
    if (!ready || layer === 9) {
      play(false);
      return;
    }
    if (!playing) return;
    const timer = setTimeout(() => select(layer + 1), 1200);
    return () => clearTimeout(timer);
  }, [playing, layer, ready]);
  return (
    <div className="lab">
      <div className="bench">
        <Drawing onInput={setLayers} />
        <div className="result">
          <small>Prediction</small>
          <strong id="guess" aria-live="polite">
            {best < 0 ? '—' : best}
          </strong>
          <div id="confidence">{odds && `${(100 * odds[best]).toFixed(1)}%`}</div>
        </div>
        <div id="odds">
          {Array.from({ length: 10 }, (_, i) => {
            const pct = odds ? 100 * odds[i] : 0;
            return (
              <div key={i} className={best === i ? 'best' : ''}>
                <b>{i}</b>
                <span>
                  <i style={{ width: pct + '%' }} />
                </span>
                <output>{odds ? pct.toFixed(1) + '%' : '—'}</output>
              </div>
            );
          })}
        </div>
      </div>
      <div className="bar">
        <small>Inside the network</small>
        <button
          disabled={!ready}
          onClick={() => {
            if (!playing) jump(0);
            play(!playing);
          }}
        >
          {playing ? 'Ⅱ Pause' : '▶ Replay'}
        </button>
      </div>
      <div id="steps">
        {names.map((n, i) => (
          <button key={n} onClick={() => jump(i)} aria-pressed={layer === i}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {n}
          </button>
        ))}
      </div>
      <div className="bar">
        <b id="dims">
          {names[layer]} / {dims}
        </b>
        <span className="key">Blue − &nbsp; / &nbsp; Orange +</span>
      </div>
      <p id="help">{help[layer]}</p>
      {info && values && (
        <>
          <Maps layer={layer} values={values} cell={cell} inspect={inspect} />
          <div id="numbers">
            <div className="bar">
              <small>{info.position}</small>
              <button disabled={index === null} onClick={() => inspect(null)}>
                Follow peak
              </button>
            </div>
            <div id="math">{info.text}</div>
            {info.terms.length > 0 && (
              <details>
                <summary>All terms</summary>
                <pre id="terms">{info.terms.join('\n')}</pre>
              </details>
            )}
          </div>
        </>
      )}
      <p className="fine">
        Select any cell to inspect it. Colors scale to each layer’s largest absolute value. Calculations
        use full precision and the display rounds values.
      </p>
      <p className="fine">
        This smaller CNN was trained separately on MNIST for the browser. Draw over the example to start
        a new digit.
      </p>
    </div>
  );
}
