import { Icon } from "../shared/icon";
import { HeroCharacter } from "./hero-character";
import { HeroTitle } from "./hero-title";

export function HeroSection() {
  return (
    <div className="hero-shell" id="top" tabIndex={-1}>
      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-character-source" aria-hidden="true">
          <HeroCharacter />
        </div>
        <HeroTitle />
        <div className="hero-end">
          <p><Icon name="code" /> MERN Stack Developer</p>
        </div>
      </section>
    </div>
  );
}
