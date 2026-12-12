/**
 * The websites on the Portuguese homepage's showcase (/pt/, components/sales/SiteShowcase.astro).
 * Portuguese only: the commercial homepage exists in Portuguese only.
 *
 * Each entry is one slide, in this order (clients first: real work for real businesses leads). To add a
 * website, add an entry (and replace a `soon` one). Every site here is designed from scratch for its
 * business, never a template, which is why no two look alike; the copy says "demo", never "template".
 * - A demo we built (a concept for a made-up business): put its build in public/demo/<id>/ (like scripts/climatizacao-demo/)
 *   and set `live` to its path. Visitors try it inside the slide (framed from this site).
 * - A client's site: set `href` (their site) and full-page captures in `pages` (desktop 1280 px wide,
 *   phone 390 px wide at 1.4x, so no side is over 16 383 px). Their site is never framed here: it would
 *   load another company's scripts and cookies, which the privacy page promises we don't. Visitors
 *   scroll the captures instead, and the "Visitar o site" button opens the real one.
 * - `shots` are the fold captures the slide shows before it's tried: desktop 1280×800 at 1.5x and phone
 *   390×844 at 2x (the capture tool's settings are in the README, "Website showcase").
 * - `accent`: two colours of the site (#rrggbb): the slide's hover light and the 3D logo's light.
 *
 * A `soon` entry is a placeholder slide ("Em breve"): no captures, no buttons.
 */
import type { ImageMetadata } from 'astro';
import climaDesktop from '../assets/showcase/climatizacao/desktop.jpg';
import climaPhone from '../assets/showcase/climatizacao/phone.jpg';
import restDesktop from '../assets/showcase/restaurante/desktop.jpg';
import restPhone from '../assets/showcase/restaurante/phone.jpg';
import dentDesktop from '../assets/showcase/clinica-dentaria/desktop.jpg';
import dentPhone from '../assets/showcase/clinica-dentaria/phone.jpg';
import pbxPageDesktop from '../assets/showcase/pbx/page-desktop.jpg';
import pbxPagePhone from '../assets/showcase/pbx/page-phone.jpg';
import pbxDesktop from '../assets/clients/pbx/desktop.jpg';
import pbxPhone from '../assets/clients/pbx/phone.jpg';

interface Shots {
  desktop: ImageMetadata;
  phone: ImageMetadata;
  /** What the captures show, for screen readers. */
  alt: string;
}

interface Base {
  id: string;
  name: string;
  /** The business's sector, shown above the name after the kind's label (Cliente, Demo or Em breve). */
  category: string;
  /** One line about it. */
  summary: string;
  accent: [string, string];
}

export interface DemoSite extends Base {
  kind: 'demo';
  /** Where its build is served (public/demo/<id>/). */
  live: string;
  shots: Shots;
}

export interface ClientSite extends Base {
  kind: 'client';
  /** Their site (https). */
  href: string;
  shots: Shots;
  /** Full-page captures, scrolled inside the slide. */
  pages: { desktop: ImageMetadata; phone: ImageMetadata };
}

export interface SoonSite extends Base {
  kind: 'soon';
}

export type ShowcaseSite = DemoSite | ClientSite | SoonSite;

export const SHOWCASE: ShowcaseSite[] = [
  {
    id: 'pbx',
    kind: 'client',
    name: 'Pedro Brito Xavier',
    category: 'Formação e consultoria',
    summary: 'A nossa equipa desenhou o site completo: cursos online, formação ao vivo e para equipas, consultoria e artigos.',
    href: 'https://www.pedrobritoxavier.pt/',
    shots: {
      desktop: pbxDesktop,
      phone: pbxPhone,
      alt: 'Página inicial de pedrobritoxavier.pt: o logótipo PBX, o menu e um retrato a preto e branco de Pedro Brito Xavier.',
    },
    pages: { desktop: pbxPageDesktop, phone: pbxPagePhone },
    accent: ['#c9a227', '#efe3bf'],
  },
  {
    id: 'clinica-dentaria',
    kind: 'demo',
    name: 'Clínica Dentária',
    category: 'Saúde',
    summary: 'Conceito para uma clínica dentária em Lisboa: tratamentos, equipa, o espaço da clínica e marcação de consultas.',
    live: '/demo/clinica-dentaria/',
    shots: {
      desktop: dentDesktop,
      phone: dentPhone,
      alt: 'Página inicial da demo de clínica dentária: título “Um sorriso saudável começa com tempo para si.” ao lado da foto de um médico dentista a conversar com uma paciente, com o botão Marcar Consulta.',
    },
    accent: ['#1ea49c', '#0e1a2c'],
  },
  {
    id: 'restaurante',
    kind: 'demo',
    name: 'Restaurante',
    category: 'Restauração',
    summary: 'Conceito para um restaurante de cozinha portuguesa em Lisboa: menu, galeria, a história da casa e reserva de mesa.',
    live: '/demo/restaurante/',
    shots: {
      desktop: restDesktop,
      phone: restPhone,
      alt: 'Página inicial da demo de restaurante: título “Sabores do Atlântico, servidos sem pressa.” sobre a foto de um prato numa mesa posta, com os botões Reservar Mesa e Descobrir Menu.',
    },
    accent: ['#d9b56c', '#a48cf6'],
  },
  {
    id: 'climatizacao',
    kind: 'demo',
    name: 'Climatização & AVAC',
    category: 'Serviços técnicos',
    summary: 'Conceito para uma empresa de climatização: serviços, projetos, processo e pedido de orçamento.',
    live: '/demo/climatizacao/',
    shots: {
      desktop: climaDesktop,
      phone: climaPhone,
      alt: 'Página inicial da demo de climatização: título “Engenharia térmica de precisão para espaços modernos”, botão Pedir Orçamento e a foto de uma sala com ar condicionado embutido no teto.',
    },
    accent: ['#3d8fc4', '#1e4d6b'],
  },
];

/** A site's address without the protocol, for the slide's address bar. */
export const addressOf = (site: ShowcaseSite) =>
  site.kind === 'client' ? new URL(site.href).host.replace(/^www\./, '') : site.kind === 'demo' ? `viviatechnologies.com${site.live}` : 'em-breve';
