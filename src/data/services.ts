/**
 * What ViVia offers, in two groups. One file feeds the homepage's Services section and /services/.
 *
 * Online presence is written from the owner's internal planning docs, rewritten as public copy.
 * Never add prices, packages, client names, areas, timelines or anything else from those docs that
 * isn't a public description of the service (see REDESIGN_PLAN.md §4).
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
  forWho: string;
  what: string[];
  isnt?: string;
  steps: string[];
  needs?: string;
  rules: { title: string; text: string }[];
  /** Caption under the card's illustration: what the drawing is, honestly. */
  visual: string;
}

const atom = getProject('atomplasma');
const gv = getProject('git-visualizer');

export const TECH = {
  title: 'Technology',
  status: 'Available now',
  line: 'For founders, teams and companies building something technical.',
  services: [
    {
      name: 'Software development',
      problem: 'You need an application, a tool or an extension built, or an existing one taken further.',
      examples: [
        { label: `${atom.name} · v${atom.version}`, href: projectUrl(atom) },
        { label: `${gv.name} · ${gv.version ? `v${gv.version}` : gv.statusLabel}`, href: projectUrl(gv) },
      ],
    },
    {
      name: 'Hardware development and prototyping',
      problem: 'You have an idea for a device and need to know whether it can work, and what it would take to build it affordably.',
      examples: [],
    },
    {
      name: 'Technology consultancy',
      problem: 'You face a technical decision and want a clear second opinion: which approach, which tools, and what it will cost to keep running.',
      examples: [],
    },
    {
      name: 'Custom technology solutions',
      problem: 'Off-the-shelf products don’t fit the way you work, and you need something shaped around your requirements.',
      examples: [],
    },
    {
      name: 'Technical research and proof of concept',
      problem: 'Before committing to a full build, you want evidence that an idea works, and an honest account of its limits.',
      examples: [{ label: 'How our homepage routes its own circuit', href: '/journal/how-our-homepage-routes-its-own-circuit/' }],
    },
  ] satisfies TechService[],
};

export const PRESENCE = {
  title: 'Online presence',
  status: 'Taking projects',
  line: 'For local businesses that want customers to find them, trust them and get in touch without hunting for a phone number.',
  together:
    'One business, one presence: a website, a Google profile that points to it, and videos that give people a reason to visit. Take one, or all three.',
  promises: <{ kind: 'will' | 'wont'; text: string }[]>[
    { kind: 'wont', text: 'We won’t promise rankings, views, followers or a number of new customers. Nobody honest can.' },
    { kind: 'will', text: 'We agree the scope in writing before we start, and test every phone link, form and map before anything goes live.' },
    { kind: 'will', text: 'You stay the owner: your domain, your Google profile, your accounts and your files. We work with manager access, never your password.' },
    { kind: 'wont', text: 'No fake reviews, no paid reviews, no invented details. Everything is checked with you first.' },
  ],
  services: [
    {
      id: 'websites',
      name: 'Websites that bring contact',
      short: 'Websites',
      promise: 'A clear, fast website that turns a visit into a call, a WhatsApp message or a quote request.',
      includes: ['Your services, explained plainly', 'Click-to-call and WhatsApp', 'A quote or request form', 'Map, directions and opening hours', 'Made for phones first', 'Optional ongoing care'],
      forWho:
        'Trades and home services, salons and barbers, restaurants and cafés, gyms and trainers, tutors and independent professionals, local tourism: anyone whose customers mostly want to know what you do, where you are and how to reach you.',
      what: [
        'A site of a few focused pages: what you offer, why people can trust you, and every way to get in touch, with a request form that asks the right questions for your trade.',
        'It’s made for phones first and loads fast, with proper page titles, descriptions and image sizes so search engines understand it.',
        'If you want, we keep it up to date afterwards: small text and photo changes, updates, backups and checks that it stays online.',
      ],
      isnt: 'An open-ended custom build, or a promise of first-page rankings.',
      steps: [
        'A short call, then the scope in writing: the pages, the form, what’s included and what isn’t.',
        'You send your content: logo, services, photos, hours and the area you cover.',
        'We build a first version and send you a preview.',
        'One round of consolidated feedback.',
        'We test every link, form, map and phone number on phones and computers.',
        'Launch and handover. The domain and accounts are yours.',
        'Optional ongoing care.',
      ],
      needs: 'Your business name and logo, the services you offer, a few good photos, your opening hours and service area, and the domain you’d like (or help choosing one).',
      rules: [
        { title: 'Privacy built in', text: 'Forms collect only what you need, with the notices and consent your visitors are owed.' },
        { title: 'No lock-in', text: 'You own the domain and the accounts; nothing depends on us to keep running.' },
      ],
      visual: 'Demonstration, not a client.',
    },
    {
      id: 'video',
      name: 'Short-form video',
      short: 'Video',
      promise: 'Vertical videos for Instagram, TikTok and YouTube Shorts: planned, filmed or edited, captioned and ready to post.',
      includes: ['Ideas and a shot list', 'A filming visit, or your own footage', 'Editing, sound and colour', 'Captions and branded end cards', 'Files ready for each platform'],
      forWho: 'Restaurants and cafés, salons and studios, gyms and trainers, shops and makers, tourism and activities, and trades that can show their work.',
      what: [
        'Short vertical videos with a clear idea behind each one: your products, your space, your people, behind the scenes, a quick tip.',
        'We plan the shots, film at your place or edit what you already have, and deliver captioned files ready to post.',
      ],
      isnt: 'Account management, replying to comments, paid ads, influencer bookings, or a promise of views and followers. Those are different jobs.',
      steps: [
        'A brief: what you want people to see, who for, and in what tone.',
        'A content plan: hooks, a shot list and the call to action.',
        'Permissions sorted first: people on camera, the premises, music and brand assets.',
        'Filming, or your own footage.',
        'Editing: cuts, captions, sound, colour and branding.',
        'One consolidated round of feedback.',
        'Delivery, ready to post.',
      ],
      rules: [
        { title: 'Licensed, always', text: 'Only music, fonts and footage licensed for commercial use on the platforms you post to.' },
        { title: 'Consent on camera', text: 'Everyone identifiable agrees before we film, and we keep customers out of shot unless they say yes.' },
        { title: 'Clear ownership', text: 'Who owns the final files and the raw footage is agreed in writing.' },
      ],
      visual: 'Illustration.',
    },
    {
      id: 'google-profile',
      name: 'Google Business Profile',
      short: 'Google profile',
      promise: 'A complete, accurate Google listing, so people nearby see the right hours, services and photos, and can call, get directions or visit your site in one tap.',
      includes: ['Claiming or recovering your profile', 'Categories, services and description', 'Hours, special hours and links', 'Approved photos and logo', 'How to ask for and answer reviews', 'Optional ongoing care'],
      forWho: 'Businesses that meet customers in person, at your premises or theirs: restaurants, salons, gyms, trades and repair shops, local retail, clinics and practices, tourism.',
      what: [
        'A profile that’s complete and correct: the right categories, services, description, hours (and holiday hours), photos, logo, website and booking links, and a clear way to handle reviews.',
        'We start with a check of what’s there now and a short list of what to fix first.',
      ],
      isnt: 'A shortcut to the top of the map. The value is accuracy, completeness and keeping it up to date.',
      steps: [
        'We check the profile that exists today, using only public information.',
        'You confirm you’re eligible and give us manager access. You stay the owner.',
        'We go through every detail with you and change nothing without your approval.',
        'If Google asks for verification, we guide you through it. Google decides how and when.',
        'Handover: a record of what changed, and how to update hours and answer reviews yourself.',
        'Optional ongoing care: updates, posts, photo refreshes and suggested review replies for your approval.',
      ],
      rules: [
        { title: 'Eligibility first', text: 'Profiles are for businesses that meet customers in person. Online-only businesses and virtual offices aren’t eligible, and we’ll say so up front.' },
        { title: 'Never', text: 'Fake locations, duplicate listings, keyword-stuffed names, bought or incentivised reviews, or promises about rankings and calls.' },
      ],
      visual: 'Illustration.',
    },
  ] satisfies PresenceService[],
};

const MERGED_TECH_PT = merge(TECH, TECH_PT);
const MERGED_PRESENCE_PT = merge(PRESENCE, PRESENCE_PT);

export const getServices = (locale: Locale = 'en') =>
  locale === 'pt' ? { tech: MERGED_TECH_PT, presence: MERGED_PRESENCE_PT } : { tech: TECH, presence: PRESENCE };
