/**
 * What ViVia offers, in two groups. Feeds the homepage Services section and /services/.
 */
import { merge, type Locale } from '../i18n/index';
import { getProject, projectUrl } from '../lib/projects';
import { PRESENCE_PT, TECH_PT } from './services-pt';

export interface TechService {
  name: string;
  problem: string;
  examples: { label: string; href: string }[];
}

export interface PresenceService {
  id: 'websites' | 'video' | 'google-profile';
  name: string;
  short: string;
  promise: string;
  includes: string[];
  what: string[];
  steps: string[];
  note: string;
}

const atom = getProject('atom');
const gv = getProject('git-visualizer');

export const TECH = {
  title: 'Technology',
  status: 'Available now',
  line: 'For founders, teams, and companies building software or hardware.',
  services: [
    {
      name: 'Software development',
      problem: 'Desktop apps, developer tools, web applications, and extensions built from scratch or extended.',
      examples: [
        { label: `${atom.name} · v${atom.version}`, href: projectUrl(atom) },
        { label: `${gv.name} · ${gv.version ? `v${gv.version}` : gv.statusLabel}`, href: projectUrl(gv) },
      ],
    },
    {
      name: 'Hardware development and prototyping',
      problem: 'Early prototypes and feasibility builds to test whether a hardware idea works and what it takes to produce affordably.',
      examples: [],
    },
    {
      name: 'Technology consultancy',
      problem: 'Second opinions on architecture, tooling, and long-term maintenance costs before you commit to a stack.',
      examples: [],
    },
    {
      name: 'Custom tools and systems',
      problem: 'Internal software and workflow tools shaped around how your team works when off-the-shelf products fall short.',
      examples: [],
    },
    {
      name: 'Technical research and proof of concept',
      problem: 'Focused prototypes to verify an approach early and map out constraints before investing in a full build.',
      examples: [{ label: 'How our homepage routes its own circuit', href: '/journal/how-our-homepage-routes-its-own-circuit/' }],
    },
  ] satisfies TechService[],
};

export const PRESENCE = {
  title: 'Online presence',
  status: 'Taking projects',
  line: 'Websites, short video, and Google Business Profile setup for local businesses.',
  together: 'Available individually or combined into a single setup for your business.',
  principles: [
    'Every project starts with a short call and written scope covering deliverables, timelines, and boundaries.',
    'You keep full ownership of your domain, Google profile, accounts, and final files. We use manager access, never your passwords.',
    'Every phone link, WhatsApp button, quote form, and map embed is tested on mobile and desktop before launch.',
    'We focus on clarity, speed, and accurate information rather than guaranteeing search rankings, views, or follower counts.',
  ],
  services: [
    {
      id: 'websites',
      name: 'Websites',
      short: 'Websites',
      promise: 'Fast, mobile-first websites designed around calls, WhatsApp messages, and quote requests.',
      includes: [
        'Services explained clearly',
        'Click-to-call and WhatsApp buttons',
        'Custom quote or contact form',
        'Map, directions, and opening hours',
        'Built for phones first, with clean SEO metadata',
        'Optional ongoing updates and maintenance',
      ],
      what: [
        'A focused site built from scratch for your trade or local business: what you do, examples of your work, and direct ways to contact you.',
        'Optimized for mobile screens and fast load times, with clean page titles, descriptions, and image sizing so search engines index it properly.',
      ],
      steps: [
        'Short call and written scope: pages, forms, and deliverables.',
        'You share your logo, services, photos, hours, and service area.',
        'We build a preview version and run one consolidated round of revisions.',
        'Full mobile/desktop link testing, launch, and full account handover.',
      ],
      note: 'Forms collect only what you need with proper privacy notices. You own the domain and accounts outright, with optional ongoing care if you want updates handled later.',
    },
    {
      id: 'video',
      name: 'Short-form video',
      short: 'Video',
      promise: 'Vertical videos for Instagram Reels, TikTok, and YouTube Shorts, delivered captioned and ready to post.',
      includes: [
        'Concept ideas and shot list',
        'On-site filming or editing of your own footage',
        'Editing, sound mixing, and color grading',
        'Captions and clean end cards',
        'Platform-ready 9:16 exports',
      ],
      what: [
        'Short vertical clips focused on your space, products, team, behind-the-scenes work, or practical tips.',
        'We plan the shots, film on location or edit footage you already have, and deliver finished files ready to publish.',
      ],
      steps: [
        'Briefing on goals, audience, and tone, followed by a shot list.',
        'On-site filming (with clear on-camera consent) or review of your footage.',
        'Editing, captions, licensed audio, and color pass.',
        'One consolidated feedback round and final delivery.',
      ],
      note: 'Covers video production only (not social account management, comment replies, or paid ad buying). All music, fonts, and assets are commercially licensed, and ownership of final and raw files is agreed in writing.',
    },
    {
      id: 'google-profile',
      name: 'Google Business Profile',
      short: 'Google profile',
      promise: 'A complete, accurate Google listing so nearby customers see the right hours, services, and one-tap directions.',
      includes: [
        'Claiming or recovering your listing',
        'Categories, services, and business description',
        'Regular hours, holiday hours, and direct links',
        'Approved photos and logo',
        'Practical guide for requesting and answering reviews',
        'Optional ongoing updates',
      ],
      what: [
        'We audit your existing public listing, fix missing or outdated details, and configure categories, services, photos, and links.',
        'Every edit is reviewed with you before it goes live.',
      ],
      steps: [
        'Review of your current public listing and eligibility check.',
        'You grant manager access while staying the sole profile owner.',
        'Updates to categories, services, hours, photos, and verification guidance if Google requires it.',
        'Handover with a summary of changes and a short guide for future updates.',
      ],
      note: 'Google Business Profiles apply to businesses that meet customers in person (at your address or theirs). We do not use fake locations, keyword-stuffed names, or paid reviews.',
    },
  ] satisfies PresenceService[],
};

const MERGED_TECH_PT = merge(TECH, TECH_PT);
const MERGED_PRESENCE_PT = merge(PRESENCE, PRESENCE_PT);

export const getServices = (locale: Locale = 'en') =>
  locale === 'pt' ? { tech: MERGED_TECH_PT, presence: MERGED_PRESENCE_PT } : { tech: TECH, presence: PRESENCE };
