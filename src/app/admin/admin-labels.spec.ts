import { describe, expect, it } from 'vitest';
import {
  clickLabel,
  deviceLabel,
  langLabel,
  pageLabel,
  sourceLabel,
} from './admin-labels';

describe('libellés admin', () => {
  it('nomme les pages, projets compris', () => {
    expect(pageLabel('accueil')).toBe('Accueil');
    expect(pageLabel('projets_life-rise')).toBe('Projet · Life Rise');
    expect(pageLabel('projets_inconnu')).toBe('Projet · inconnu');
    expect(pageLabel('autre')).toBe('autre');
  });

  it('nomme les clics', () => {
    expect(clickLabel('cv')).toBe('Téléchargement du CV');
    expect(clickLabel('demo_gametime')).toBe('Site en ligne · Game Time');
    expect(clickLabel('code_life-rise')).toBe('Code source · Life Rise');
    expect(clickLabel('npm_socle-ui')).toBe('Paquet npm · Socle UI');
    expect(clickLabel('inconnu')).toBe('inconnu');
  });

  it('nomme les origines et garde les campagnes inconnues', () => {
    expect(sourceLabel('google')).toBe('Google');
    expect(sourceLabel('salon-2027')).toBe('salon-2027');
  });

  it('nomme les appareils et les langues', () => {
    expect(deviceLabel('tablet')).toBe('Tablette');
    expect(deviceLabel('tv')).toBe('tv');
    expect(langLabel('en')).toBe('Anglais');
    expect(langLabel('de')).toBe('de');
  });
});
