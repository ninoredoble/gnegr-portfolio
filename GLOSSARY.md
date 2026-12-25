# Portfolio & Resume

This site is Niño Redoble's public portfolio and the single source for his resume. These terms keep the site, case studies, and resume aligned.

## Language

**Selected Work**:
The few pieces featured on the home page: **Products** and **Internship Work**, plus at most one **Flagship Study**.
_Avoid_: Featured projects, showcase, portfolio items

**Study**:
A small, self-contained interactive page built to explore a concept, explicitly labelled for what is real and what is sample data. Lives in **The Lab**.
_Avoid_: Side project, toy, production system

**Flagship Study**:
The one **Study** strong enough to stand beside real products in **Selected Work** and on the resume. It earns the place only once it is rebuilt and live.

**The Lab**:
The index page listing every **Study**.
_Avoid_: Sandbox, experiments, archive

**Product**:
Software built to be used directly by customers or students, such as Kivora or BuyNaBay.

**Internship Work**:
Software built for an organization during an internship, such as the CEPALCO systems. Described by what was built, never by who uses it, unless it is confirmed **In Use**.
_Avoid_: Production system, deployed system

**Installed**:
Set up on the organization's own server. Says nothing about whether anyone uses it.
_Avoid_: Deployed, in production, live

**In Use**:
Confirmed by someone at the organization that customers or staff rely on it. Only then may the site or resume say so.

**Process Page**:
A supporting page explaining how Niño works (`How I ship`), linked from **Selected Work** case studies rather than occupying a **Selected Work** slot.

**Case Study**:
A dedicated page explaining what a piece of work does, what decisions shaped it, and what is still missing or would be done differently.

**Resume Source**:
The single structured file (`src/data/resume.ts`) from which the HTML resume page, downloadable A4 PDF, and footer hover preview are all generated.

**Fact Gate**:
The automated pre-deploy check that blocks publishing while any unverified claim marker remains in site source files.
