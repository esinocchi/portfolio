import Image from 'next/image';

export function Contact() {
  return (
    <footer className="journal" id="contact">
      <h2>Contact</h2>
      <div className="flex flex-wrap justify-between gap-5 items-center">
        <a className="book" href="mailto:evan.sinocchi@gmail.com">
          evan.sinocchi@gmail.com ↗
        </a>
        <div className="flex gap-6">
          <a href="https://github.com/esinocchi">GitHub ↗</a>
          <a href="https://linkedin.com/in/esinocchi">LinkedIn ↗</a>
        </div>
      </div>
      <Image className="w-full mt-12 mb-4" src="/journal/hills.svg" alt="" width={1200} height={147} />
      <div className="flex justify-between">
        <small>© Evan Sinocchi</small>
        <small>
          <a href="#about">Back to the top ↑</a>
        </small>
      </div>
    </footer>
  );
}
