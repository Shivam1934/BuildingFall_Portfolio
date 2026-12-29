import { profile } from "../../content/portfolio";

export function HeroTitle() {
  return (
    <div className="hero-title-layers">
      <h1 className="hero-heading" id="hero-title" data-text-reveal="replay">
        <span className="hero-name" aria-hidden="true">
          {[..."SHIVAM"].map((letter, i) => <span className="hero-letter" key={i}>{letter}</span>)}
        </span>
        <span className="sr-only">{profile.fullName} — MERN Stack Developer</span>
      </h1>
    </div>
  );
}
