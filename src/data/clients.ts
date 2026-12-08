/**
 * Clients we can name. One entry feeds the homepage (Why ViVia: a case card for `featured` clients,
 * then the logo wall), the service the work belongs to on /services/, and the tests.
 *
 * Rules (the site shows rather than claims; tests/content.test.ts checks what it can):
 * - Only people and companies who hired the team and agreed to be shown here.
 * - `work` says what we actually did, on what, in plain words: no outcomes we can't show.
 * - `logo` is a light (white or pale) version that reads on the dark site, with a transparent background.
 * - Captures are of the live site, taken by us (desktop 1440×900 and phone 390×844, fold only).
 */
import type { ImageMetadata } from 'astro';
import type { PresenceService } from './services';
import pbxDesktop from '../assets/clients/pbx/desktop.jpg';
import pbxLogo from '../assets/clients/pbx/logo.png';
import pbxPhone from '../assets/clients/pbx/phone.jpg';

type Words = { en: string; pt: string };

export interface Client {
  id: string;
  name: string;
  /** Their site (https). Every mention links here. */
  href: string;
  logo: ImageMetadata;
  /** The service the work belongs to: it's listed under that service on /services/. */
  service: PresenceService['id'];
  /** What they do. */
  who: Words;
  /** What we did for them. */
  work: Words;
  shots: { desktop: ImageMetadata; phone?: ImageMetadata; alt: Words; phoneAlt?: Words };
  /** Their brand colours (#rrggbb): the hover accent and the homepage logo's light. */
  accent: [string, string];
  /** Gets a case card on the homepage. */
  featured?: boolean;
}

export const CLIENTS: Client[] = [
  {
    id: 'pbx',
    name: 'Pedro Brito Xavier',
    href: 'https://www.pedrobritoxavier.pt/',
    logo: pbxLogo,
    service: 'websites',
    who: { en: 'Sales and leadership training and consulting', pt: 'Formação e consultoria em vendas e liderança' },
    work: {
      en: 'Our team designed the whole site on Shopkit: online courses, live and team training, consulting and articles.',
      pt: 'A nossa equipa desenhou o site completo no Shopkit: cursos online, formação ao vivo e para equipas, consultoria e artigos.',
    },
    shots: {
      desktop: pbxDesktop,
      phone: pbxPhone,
      alt: {
        en: 'The homepage of pedrobritoxavier.pt on a computer: the PBX logo, the menu and a black-and-white portrait of Pedro Brito Xavier.',
        pt: 'A página inicial de pedrobritoxavier.pt num computador: o logótipo PBX, o menu e um retrato a preto e branco de Pedro Brito Xavier.',
      },
      phoneAlt: {
        en: 'The same homepage on a phone, with the tagline Knowledge. Performance. Impact.',
        pt: 'A mesma página inicial num telemóvel, com o lema Knowledge. Performance. Impact.',
      },
    },
    accent: ['#c9a227', '#efe3bf'],
    featured: true,
  },
];

/** The logo wall appears once there are this many clients: fewer logos read thinner than none. */
export const WALL_MIN = 4;

/** 'https://www.example.pt/' → 'example.pt', for link text. */
export const hostOf = (href: string) => new URL(href).hostname.replace(/^www\./, '');

export const clientsFor = (service: Client['service']) => CLIENTS.filter((c) => c.service === service);
