/**
 * Git Visualizer, a Visual Studio Code extension in development. The code, screenshots and release
 * details aren't public yet, so nothing here claims a working feature: every feature is `planned`
 * and the page shows a release-readiness ledger instead of version, changelog and install sections.
 *
 * At release: set `status`, `version`, `released`, add `releases`, `install`, `requirements`,
 * `chapters` (screenshots) and Marketplace/GitHub `links`, mark shipped features `implemented`,
 * and delete `readiness`. The full sections switch on by themselves.
 */
import type { Project } from '../../lib/projects';
import { BOOK_HREF } from '../../lib/site';

const project: Project = {
  slug: 'git-visualizer',
  name: 'Git Visualizer',
  kind: 'Visual Studio Code extension',
  tagline: 'Less command-line navigation. More visual understanding.',
  question: 'What if understanding your Git history was as simple as looking at a timeline?',
  highlight: 'a timeline?',
  summary:
    'A Visual Studio Code extension we are building to put repository history on a timeline inside the editor, instead of a string of terminal commands.',
  description:
    'Git Visualizer is a Visual Studio Code extension in development by ViVia Technologies: repository history on a visual timeline inside the editor.',
  card: 'A Visual Studio Code extension designed to make it easier to explore repository history and understand how a project has evolved.',
  statement: [
    'Understanding a repository shouldn’t take a round of git log, git show and git blame.',
    'Git Visualizer aims to lay the history out as a timeline inside Visual Studio Code, so you can follow how a project evolved and inspect any commit without leaving the editor.',
  ],
  status: 'in-development',
  statusLabel: 'In development',
  compatibility: 'Visual Studio Code',
  spotlights: [],
  features: [
    {
      title: 'Visual commit timeline',
      text: 'The repository’s history laid out as a timeline of commits.',
      status: 'planned',
    },
    {
      title: 'Commit exploration',
      text: 'Select a commit to explore it and inspect the changes it made.',
      status: 'planned',
    },
    {
      title: 'Repository overview',
      text: 'An overview of the repository and how it has changed over time.',
      status: 'planned',
    },
    {
      title: 'Built into VS Code',
      text: 'Runs inside the editor, next to your code, with no separate app to install.',
      status: 'planned',
    },
    {
      title: 'Simpler history navigation',
      text: 'Move through the history visually instead of repeating command-line queries.',
      status: 'planned',
    },
  ],
  releases: [],
  install: [],
  requirements: [],
  tested: [],
  limitations: [],
  troubleshooting: [],
  links: [],
  readiness: [
    { item: 'Version and changelog', state: 'Start with the first release; no date announced' },
    { item: 'Installation', state: 'Planned through the Visual Studio Code Marketplace; a manual .vsix install is to be confirmed' },
    { item: 'Requirements', state: 'Supported VS Code versions are published with the release' },
    { item: 'Demo and screenshots', state: 'Published with the first release. The graph above is a concept illustration' },
  ],
  feedback: [
    {
      label: 'Tell us what you need',
      text: 'Which history questions slow you down? Your answer shapes what ships first.',
      href: '/contact/?type=project',
    },
    {
      label: 'Follow progress',
      text: 'Development updates are published in the ViVia Journal.',
      href: '/journal/',
    },
    {
      label: 'Talk to the team',
      text: 'Interested in the extension, or in building something similar? Book a call.',
      href: BOOK_HREF,
      track: 'book_click',
    },
  ],
  cta: {
    title: 'Understand Your Code. Visualize Your Progress.',
    text: 'Git Visualizer is on its way. Follow its progress in the Journal, share what you need from it, or talk to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Visual Studio Code',
  },
};

export default project;
