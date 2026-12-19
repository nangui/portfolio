import type { APIRoute } from 'astro';
import { site as config } from '../config/site';
import { projects } from '../data/projects';
import { stack } from '../data/stack';

/** A plain-text summary of the site for language models: who, what, and where each page is */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.href ?? 'https://adonainangui.dev').replace(/\/$/, '');
  const body = `# ${config.name}

> Freelance fullstack developer and product engineer, working remotely from Dakar (GMT), in English and French. I design, build and ship digital products.${config.availability ? ` ${config.availability}.` : ''}

## Offer

- [SaaS MVP live in 21 days](${base}/offer): a scoping you approve, then a product in production on day 21. From $7,500.

## Technologies

${stack.map((tech) => `- [${tech.name}](${base}/stack/${tech.slug}): ${tech.summary}`).join('\n')}

## Work

${projects.map((project) => `- [${project.name}](${base}/work/${project.slug}): ${project.role}, ${project.period}. ${project.summary}`).join('\n')}

## Contact

- Book a call: ${config.bookingUrl ?? `mailto:${config.email}`}
- LinkedIn: ${config.linkedin}
- GitHub: ${config.github}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
