import Image from 'next/image';

const links = {
  minecraft: ['Minecraft', 'minecraft.png', 'https://www.minecraft.net/'],
  college: ['Penn State', 'penn-state.svg', 'https://www.psu.edu/'],
  ibm: ['IBM', 'ibm.png', 'https://www.ibm.com/'],
  fort: ['Fort Gamma', 'fort.png', 'https://fortgamma.com/'],
};

function Tag({ name }: { name: keyof typeof links }) {
  const [label, icon, href] = links[name];
  const wordmark = name === 'ibm';
  return (
    <a className={`chip ${name}`} href={href} target="_blank" rel="noopener noreferrer">
      <Image
        src={`/journal/${icon}`}
        width={wordmark ? 180 : 32}
        height={wordmark ? 67 : 32}
        unoptimized
        alt={wordmark ? label : ''}
      />
      {!wordmark && label}
    </a>
  );
}

export function About() {
  return (
    <section className="cover" aria-labelledby="name">
      <h1 id="name" className="book">
        Evan
        <br />
        <i>Sinocchi</i>
      </h1>
      <div className="intro">
        <p>
          I was eight when I started running a <Tag name="minecraft" /> server on my dad’s old PC. The
          fans were louder than our air conditioner.
        </p>
        <p>
          These days I study computer science at <Tag name="college" />, build AI tools at{' '}
          <Tag name="ibm" /> and work on financial software at <Tag name="fort" />.
        </p>
        <p className="text-muted">
          I still like figuring out how things work. Lately I’ve been asking how much of the complexity
          we actually need.
        </p>
      </div>
      <figure>
        <Image
          src="/journal/portrait.webp"
          alt="Evan Sinocchi smiling on a front porch"
          width={1024}
          height={1280}
          unoptimized
          priority
        />
        <figcaption className="book">Field notes on engineering and everyday life.</figcaption>
      </figure>
    </section>
  );
}
