import { Navigation } from '@/components/Navigation';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Projects } from '@/components/sections/Projects';
import { Contact } from '@/components/sections/Contact';
import { WritingPreview } from '@/components/sections/WritingPreview';
import { Life } from '@/components/sections/Life';

export default function Home() {
  return (
    <div id="about">
      <Navigation />
      <main className="journal">
        <About />
        <Projects />
        <Experience />
        <WritingPreview />
        <Life />
      </main>
      <Contact />
    </div>
  );
}
