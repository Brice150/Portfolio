import { SOURCE_LABELS } from '../core/analytics/sources';
import { projectBySlug } from '../shared/data/projects';

const PAGE_LABELS: Record<string, string> = {
  accueil: 'Accueil',
  competences: 'Compétences',
  parcours: 'Parcours',
  ia: 'IA',
  projets: 'Projets',
  contact: 'Contact',
  'not-found': 'Page introuvable',
};

const CLICK_LABELS: Record<string, string> = {
  cv: 'Téléchargement du CV',
  linkedin: 'Profil LinkedIn',
  github: 'Profil GitHub',
  email: 'Email copié',
  contact_sent: 'Message envoyé',
  palette: 'Palette de commandes',
};

const projectName = (slug: string): string =>
  projectBySlug(slug)?.name.fr ?? slug;

export const pageLabel = (key: string): string => {
  if (key.startsWith('projets_')) {
    return `Projet · ${projectName(key.slice('projets_'.length))}`;
  }

  return PAGE_LABELS[key] ?? key;
};

export const clickLabel = (key: string): string => {
  if (key.startsWith('demo_')) {
    return `Site en ligne · ${projectName(key.slice('demo_'.length))}`;
  }
  if (key.startsWith('npm_')) {
    return `Paquet npm · ${projectName(key.slice('npm_'.length))}`;
  }
  if (key.startsWith('code_')) {
    return `Code source · ${projectName(key.slice('code_'.length))}`;
  }

  return CLICK_LABELS[key] ?? key;
};

/** Une campagne `utm_source` inconnue s'affiche telle quelle. */
export const sourceLabel = (key: string): string => SOURCE_LABELS[key] ?? key;

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Mobile',
  tablet: 'Tablette',
  desktop: 'Ordinateur',
};

const LANG_LABELS: Record<string, string> = {
  fr: 'Français',
  en: 'Anglais',
};

export const deviceLabel = (key: string): string => DEVICE_LABELS[key] ?? key;
export const langLabel = (key: string): string => LANG_LABELS[key] ?? key;
