export function AboutPage() {
  return (
    <section className="page-section">
      <h1>About</h1>
      <p>
        Character Catalog is a single-page application built with React, TypeScript, and React
        Router using the Rick and Morty API.
      </p>
      <p>
        Author:{' '}
        <a href="https://github.com/KrychVas" target="_blank" rel="noopener noreferrer">
          KrychVas
        </a>
      </p>
      <p>
        Built as part of the{' '}
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
          RS School React Course
        </a>
        .
      </p>
    </section>
  );
}
