const roles = [
  ['IBM', 'https://www.ibm.com', 'AI Engineer Co-Op', 'May 2026 – Present'],
  ['Fort Gamma', 'https://fortgamma.com', 'Founding Engineer', 'Jan 2026 – Present'],
  ['Truvo Insurance', 'https://www.truvo.com', 'Software Engineer', 'Oct 2025 – Nov 2025'],
  ['Tredence', 'https://www.tredence.com', 'Machine Learning Engineer Intern', 'Jun 2025 – Aug 2025'],
];

export function Experience() {
  return (
    <section id="experience">
      <h2>Experience</h2>
      {roles.map(([name, url, title, period]) => (
        <div className="job" key={name}>
          <h3 className="book">
            <a href={url} target="_blank" rel="noopener noreferrer">
              {name} ↗
            </a>
          </h3>
          <p>{title}</p>
          <small className="text-left sm:text-right">{period}</small>
        </div>
      ))}
    </section>
  );
}
