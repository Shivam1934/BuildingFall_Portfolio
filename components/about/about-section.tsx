import { Icon } from "../shared/icon";
import { SectionTitle } from "../shared/section-title";
import { skillGroups } from "../../content/portfolio";
import { AboutStatement } from "./about-statement";
import { CodeSketches } from "./code-sketches";

export function AboutSection() {
  return (
    <section className="about wrap" id="about" aria-labelledby="about-title">
      <div className="about-copy">
        <p className="section-label" data-text-reveal="copy">About me</p>
        <SectionTitle id="about-title" lines={[{ text: "A life behind" }, { text: "the ", accent: "keyboard." }]} />
        <div className="about-story">
          <AboutStatement text="I build full-stack web and desktop applications with a focus on secure authentication, thoughtful database design, and dependable user workflows." />
          <CodeSketches />
        </div>
        <div className="about-toolkit" aria-label="Technical skills">
          <p className="section-label">Technical toolkit</p>
          <ul className="about-skill-groups">
            {skillGroups.map(({ category, skills }) => (
              <li className="about-skill-group" key={category}>
                <p className="about-skill-category">{category}</p>
                <p className="about-skill-values">{skills.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
        <a className="inline-link" href="#work">See what I&apos;ve built <Icon name="down" /></a>
      </div>
    </section>
  );
}
