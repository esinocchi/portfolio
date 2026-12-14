import Image from 'next/image';

const interests = [
  ['pan', 'Dinner', 'My two favorites are penne alla vodka and spaghetti with meatballs.'],
  ['weights', 'Training', 'I lift weights, and lately I’ve been getting into cycling.'],
  ['book', 'Reading', 'I keep coming back to questions of faith.'],
];

export function Life() {
  return (
    <section id="life">
      <h2>Outside the computer</h2>
      <div className="objects">
        {interests.map(([image, title, text]) => (
          <figure key={image}>
            <Image src={`/journal/${image}.svg`} width={266} height={158} alt="" />
            <figcaption>
              <i className="book">{title}</i>
              {text}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
