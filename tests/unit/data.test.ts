import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { earlier, homeProjects, projects } from '../../src/data/projects';
import { projectsOf, stack } from '../../src/data/stack';
import { legacyRedirects } from '../../src/data/redirects.mjs';

describe('projects', () => {
  test('each has its own slug', () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('the home page shows six, in order', () => {
    expect(homeProjects().map((project) => project.home)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test('every picture named exists, with a description', () => {
    for (const project of projects)
      for (const image of project.images ?? []) {
        expect(existsSync(`src/assets/work/${image.file}`), `${project.slug}: ${image.file}`).toBe(true);
        expect(image.alt.length, `${project.slug}: ${image.file}`).toBeGreaterThan(20);
      }
  });

  test('a project without a picture has words for its preview', () => {
    for (const project of projects) if (!project.images) expect(project.fact, project.slug).toBeTruthy();
  });

  test('a description fits a search result', () => {
    for (const project of projects) expect(project.description.length, project.slug).toBeLessThanOrEqual(200);
  });

  // Not cleared for display: no agreement from the client, and not delivered
  test('nothing about the project that is not cleared', () => {
    expect(JSON.stringify([projects, earlier, stack])).not.toMatch(/\bMTP\b|traçabilité|traceability|Atlas Pay/i);
  });

  // Team sizes are the ones Adonai gave, never a count of git authors
  test('team sizes are the confirmed ones', () => {
    expect(projects.find((project) => project.slug === 'pacify')?.team).toMatch(/^Six developers/);
    expect(projects.find((project) => project.slug === 'tecafrik')?.team).toMatch(/^Five developers/);
  });
});

// The dates are those of his CV: he has worked since 2016, and Orange ran from 2019 to 2022
describe('career dates', () => {
  test('the earliest period starts in 2016', () => {
    expect(earlier.at(-1)?.years).toBe('2016 – 2018');
  });

  test('the periods of the missions are the CV\'s', () => {
    const period = (slug: string) => projects.find((project) => project.slug === slug)?.period;
    expect(period('orange')).toBe('July 2019 to November 2022');
    expect(period('tecafrik')).toBe('February to August 2026');
    expect(period('socium')).toBe('November 2022 to September 2024');
    expect(period('gebeya')).toBe('March 2023 to April 2025');
  });
});

describe('stack', () => {
  test('every technology has at least one project', () => {
    for (const tech of stack) expect(projectsOf(tech).length, tech.slug).toBeGreaterThan(0);
  });

  test('a note is written only for a project built with the technology', () => {
    for (const tech of stack) {
      const built = projectsOf(tech).map((project) => project.slug);
      for (const slug of Object.keys(tech.notes)) expect(built, `${tech.slug}: ${slug}`).toContain(slug);
    }
  });

  test('each page answers at least three questions', () => {
    for (const tech of stack) expect(tech.faq.length, tech.slug).toBeGreaterThanOrEqual(3);
  });
});

describe('addresses of the former site', () => {
  const known = new Set(['/', '/offer', '/lab', ...projects.map((project) => `/work/${project.slug}`)]);

  test('each one points to a page that exists', () => {
    for (const [from, to] of Object.entries(legacyRedirects)) expect(known, `${from} -> ${to}`).toContain(to);
  });

  test('both languages of every former page are covered', () => {
    for (const from of ['/fr', '/en', '/fr/offre', '/en/offer', '/fr/blog', '/fr/projects/gebeya', '/en/projects/duo'])
      expect(legacyRedirects[from], from).toBeTruthy();
  });
});
