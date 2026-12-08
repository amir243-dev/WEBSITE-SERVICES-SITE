/**

 * This file holds your email, the enquiry defaults, optional screenshots,
 * and one switch per animation.
 */
window.SITE_CONFIG = {
  email: "amir@amirabdulsalam.xyz",

  whatsapp: "2349046048471",
  whatsappGreeting: "Hello Amir — I'd like to talk about a website.",

  // Optional project screenshots for later.
  projects: {
    ngo: { screenshot: "", alt: "" },
    tallman: { screenshot: "", alt: "" },
    devnotes: { screenshot: "", alt: "" },
  },

  motion: {
    blueprint: true, // .fx-blueprint  — faint ruled grid drifting behind the hero
    lines: true, // .fx-lines      — headline lines rise out of a mask
    scramble: true, // .fx-scramble   — kicker decodes from random glyphs
    diff: true, // .fx-diff       — hero website.diff applies + strikes old lines
    caret: true, // .fx-caret      — blinking terminal caret
    progress: true, // .fx-progress   — scroll hairline under the header
    reveal: true, // .fx-reveal     — sections and list children fade up
    rolls: true, // .fx-rolls      — section numbers flicker before settling
    milestones: true, // .fx-milestones — 30/40/30 bar grows into place
    rail: true, // .fx-rail       — lifecycle dots pop, connectors draw
    magnetic: true, // .fx-magnetic   — primary buttons lean toward the cursor
    toast: true, // .fx-toast      — copy feedback with a drawn tick
    mark: true, // .fx-mark       — AA underline draws in
    dialog: true, // .fx-dialog     — enquiry panel entrance
  },
};
