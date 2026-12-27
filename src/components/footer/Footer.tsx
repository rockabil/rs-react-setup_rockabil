export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__container">
        <div className="footer__developer">
          <a
            className="footer__github"
            href="https://github.com/rockabil"
            target="_blank"
            rel="noopener noreferrer"
          >
            Rockabil
            <img className="footer__github__img" src="github.svg" alt="GitHub" />
          </a>
        </div>
        <span className="footer__year title-text">2026</span>
        <a
          className="footer__school"
          href="https://rs.school/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="school.svg" alt="RS School" />
        </a>
      </div>
    </footer>
  );
}
