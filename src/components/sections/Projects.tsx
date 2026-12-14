'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

const DigitLab = dynamic(() => import('../demos/DigitLab'), {
  loading: () => <p role="status">Loading the neural network…</p>,
});

const fortGamma = 'https://fortgamma.com/';
const canvasDemo = 'https://youtu.be/DJJkvD2E_jo';
const views = [
  { title: 'Overview', file: 'overview', alt: 'NVIDIA sample stock dashboard in Fort Gamma' },
  { title: 'Financials', file: 'financials', alt: 'NVIDIA sample income statement and cash flows' },
];

function FortGamma() {
  const [view, setView] = useState(views[0]);
  return (
    <article className="feature">
      <div className="feature-head">
        <div>
          <small>Founding engineer</small>
          <h3 className="book">Fort Gamma</h3>
        </div>
        <div>
          <p>
            How much of a stock forecast comes down to one assumption? At Fort Gamma, I build tools that
            let you read the financials, compare companies and try the numbers yourself.
          </p>
          <a className="textlink" href={fortGamma} target="_blank" rel="noopener noreferrer">
            Visit Fort Gamma ↗
          </a>
        </div>
      </div>
      <div className="switcher">
        {views.map((item) => (
          <button key={item.file} aria-pressed={item === view} onClick={() => setView(item)}>
            {item.title}
          </button>
        ))}
      </div>
      <a
        className="stage"
        href={fortGamma}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit Fort Gamma"
      >
        <Image
          src={`/journal/${view.file}.webp`}
          width={2312}
          height={1236}
          alt={view.alt}
          unoptimized
        />
      </a>
    </article>
  );
}

function DigitPreview() {
  return (
    <Image
      src="/journal/digits.webp"
      width={800}
      height={600}
      alt="Handwritten digits and their labels"
      unoptimized
    />
  );
}

function DigitDialog({ dismiss }: { dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      className="project-dialog"
      ref={ref}
      aria-labelledby="project-title"
      onClose={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <header className="bar">
        <small>Computer vision</small>
        <button onClick={() => ref.current?.close()}>Close ×</button>
      </header>
      <article>
        <h2 className="book" id="project-title">
          MNIST Classifier
        </h2>
        <p>
          My original PyTorch CNN reached 99.25% on MNIST. This smaller browser CNN scored 96.09% on the
          10,000 test images.
        </p>
        <a
          className="textlink"
          href="https://github.com/esinocchi/MNIST-Classification"
          target="_blank"
          rel="noopener noreferrer"
        >
          Original project ↗
        </a>
        <div className="demo">
          <DigitLab />
        </div>
        <details>
          <summary>Sample digits</summary>
          <DigitPreview />
        </details>
      </article>
    </dialog>
  );
}

export function Projects() {
  const [showDigits, setShowDigits] = useState(false);
  return (
    <section id="work">
      <h2 id="projects">Selected work</h2>
      <FortGamma />
      <article className="secondary mnist">
        <button
          className="stage"
          aria-label="Try demo for MNIST Classifier"
          onClick={() => setShowDigits(true)}
        >
          <DigitPreview />
          <span>Try demo</span>
        </button>
        <div>
          <small>Computer vision</small>
          <h3 className="book">MNIST Classifier</h3>
          <p>
            How does a line of pixels become a seven? Draw a digit, follow it through the network and
            inspect the math behind any cell.
          </p>
          <button className="textlink" onClick={() => setShowDigits(true)}>
            Explore the network ↗
          </button>
        </div>
      </article>
      <article className="secondary">
        <a
          className="stage"
          href={canvasDemo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch Canvas Classmate on YouTube"
        >
          <Image
            src="/journal/canvas.webp"
            width={1800}
            height={1014}
            alt="Canvas Classmate course assistant"
            unoptimized
          />
          <span>▶ Watch demo</span>
        </a>
        <div>
          <small>Education</small>
          <h3 className="book">Canvas Classmate</h3>
          <p>
            Was that deadline in the syllabus or the assignment? We built a way to search across Canvas
            course materials and cut search time from 23 seconds to 9.
          </p>
          <a className="textlink" href={canvasDemo} target="_blank" rel="noopener noreferrer">
            Watch demo on YouTube ↗
          </a>
        </div>
      </article>
      {showDigits && <DigitDialog dismiss={() => setShowDigits(false)} />}
    </section>
  );
}
