import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./styles/globals.css";
import "./styles/projects.css";
import "./styles/sky.css";
import "./styles/experience.css";
import "./styles/fall.css";
import "./styles/crowd-footer.css";
import "./styles/building.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Shivam Patel — MERN Stack Developer",
  description: "Portfolio of Shivam Shashikantbhai Patel, a final-semester M.Sc. IT student and MERN Stack Developer Intern at Kombee Technologies.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
