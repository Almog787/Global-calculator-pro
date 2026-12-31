import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('SEO & AI Knowledge Discovery Suite', () => {
  const rootDir = process.cwd();
  const validLanguages = ['en', 'he', 'es', 'fr', 'ar', 'ru'];

  describe('robots.txt AI Crawlers Configuration', () => {
    const robotsPath = path.join(rootDir, 'public/robots.txt');
    const robotsContent = fs.readFileSync(robotsPath, 'utf8');

    it('should explicitly allow major AI search engines and answer bots', () => {
      const expectedBots = [
        'OAI-SearchBot',
        'GPTBot',
        'PerplexityBot',
        'Claude-Web',
        'ClaudeBot',
        'Google-Extended',
        'Applebot-Extended',
        'Bingbot',
        'Googlebot'
      ];

      for (const bot of expectedBots) {
        expect(robotsContent).toContain(`User-agent: ${bot}`);
      }
    });

    it('should reference sitemap and direct AI specification files in robots.txt', () => {
      expect(robotsContent).toContain('Sitemap: https://globalcalcpro.com/sitemap.xml');
      expect(robotsContent).toContain('https://globalcalcpro.com/llms.txt');
      expect(robotsContent).toContain('https://globalcalcpro.com/llms-full.txt');
      expect(robotsContent).toContain('https://globalcalcpro.com/widgets');
    });
  });

  describe('llms.txt & llms-full.txt Specifications', () => {
    const llmsPath = path.join(rootDir, 'public/llms.txt');
    const llmsContent = fs.readFileSync(llmsPath, 'utf8');

    const llmsFullPath = path.join(rootDir, 'public/llms-full.txt');
    const llmsFullContent = fs.readFileSync(llmsFullPath, 'utf8');

    it('should document the Embeddable Widgets Hub in llms.txt', () => {
      expect(llmsContent).toContain('https://globalcalcpro.com/widgets');
      expect(llmsContent).toContain('Embeddable Widgets Hub');
    });

    it('should document side-by-side scenario comparisons in llms.txt and llms-full.txt', () => {
      expect(llmsContent).toContain('scenario comparison');
      expect(llmsFullContent).toContain('Side-by-Side Scenario Comparison Engine');
      expect(llmsFullContent).toContain('compareMortgages');
      expect(llmsFullContent).toContain('compareCompoundInterest');
    });

    it('should document Excel export and Decimal.js precision engine in llms.txt and llms-full.txt', () => {
      expect(llmsContent).toContain('Excel (.xlsx)');
      expect(llmsContent).toContain('Decimal.js');
      expect(llmsFullContent).toContain('exportMortgageToExcel');
      expect(llmsFullContent).toContain('exportCompoundToExcel');
      expect(llmsFullContent).toContain('High-Precision Decimal Arithmetic Engine');
    });

    it('should document iframe embed format and widget slugs in llms-full.txt', () => {
      expect(llmsFullContent).toContain('Embeddable Widgets & Calculators Hub');
      expect(llmsFullContent).toContain('?embed=true');
      expect(llmsFullContent).toContain('mortgage-calculator');
      expect(llmsFullContent).toContain('compound-interest');
      expect(llmsFullContent).toContain('salary-calculator');
      expect(llmsFullContent).toContain('bmi-calculator');
    });
  });

  describe('sitemap.xml Multilingual Coverage', () => {
    const sitemapPath = path.join(rootDir, 'public/sitemap.xml');
    const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
    const seoFocus = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/config/seoFocus.json'), 'utf8'));
    const sitemapMode = (process.env.SITEMAP_MODE || seoFocus.sitemap?.mode || 'focused').toLowerCase();
    const expectedLangs: string[] = sitemapMode === 'full' ? validLanguages : (seoFocus.sitemap?.focusedLangs || ['en', 'he']);

    it('should include active-mode language endpoints and 6-language hreflang alternates for /widgets in sitemap.xml', () => {
      for (const lang of expectedLangs) {
        const expected = lang === 'en'
          ? 'https://globalcalcpro.com/widgets'
          : `https://globalcalcpro.com/${lang}/widgets`;
        expect(sitemapContent).toContain(`<loc>${expected}</loc>`);
      }
      for (const lang of validLanguages) {
        const expectedAlt = lang === 'en'
          ? 'https://globalcalcpro.com/widgets'
          : `https://globalcalcpro.com/${lang}/widgets`;
        expect(sitemapContent).toContain(`<xhtml:link rel="alternate" hreflang="${lang}" href="${expectedAlt}"/>`);
      }
    });

    it('should include Tier-1 flagship calculators cleanly with zero /en/, /suggest, or thin /guides/ in focused mode', () => {
      if (sitemapMode === 'full') {
        const flagshipPaths = [
          '/calculators/retirement-planner',
          '/calculators/capital-gains-tax',
          '/calculators/car-finance-lease',
        ];
        for (const lang of validLanguages) {
          for (const fp of flagshipPaths) {
            const expected = lang === 'en' ? `https://globalcalcpro.com${fp}` : `https://globalcalcpro.com/${lang}${fp}`;
            expect(sitemapContent).toContain(`<loc>${expected}</loc>`);
          }
        }
      } else {
        expect(sitemapContent).toContain('<loc>https://globalcalcpro.com/</loc>');
        expect(sitemapContent).toContain('<loc>https://globalcalcpro.com/mortgage-calculator</loc>');
        expect(sitemapContent).toContain('<loc>https://globalcalcpro.com/he/calculators/retirement-planner</loc>');
        expect(sitemapContent).not.toContain('<loc>https://globalcalcpro.com/en/');
        expect(sitemapContent).not.toContain('/suggest</loc>');
        expect(sitemapContent).not.toContain('/guides/');
      }
    });

    it('should include x-default hreflang pointing to English for /widgets', () => {
      expect(sitemapContent).toContain(
        '<xhtml:link rel="alternate" hreflang="x-default" href="https://globalcalcpro.com/widgets"/>'
      );
    });
  });

  describe('metadata.json & index.html Synchronization', () => {
    const metadataPath = path.join(rootDir, 'metadata.json');
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));

    const indexPath = path.join(rootDir, 'index.html');
    const indexHtml = fs.readFileSync(indexPath, 'utf8');

    it('should keep metadata.json intact and unify GlobalCalc Pro brand across index.html SEO tags', () => {
      expect(metadata.name).toBe('Global Calculator Pro');
      expect(indexHtml).toContain('<title>GlobalCalc Pro – Free Financial, Mortgage & Math Suite</title>');
      expect(indexHtml).toContain('<meta property="og:title" content="GlobalCalc Pro – Free Financial, Mortgage & Math Suite" />');
      expect(indexHtml).toContain('<meta property="og:site_name" content="GlobalCalc Pro" />');
      expect(indexHtml).toContain('"url": "https://globalcalcpro.com/icon-512.jpg"');
      expect(indexHtml).not.toContain('name="keywords"');
      expect(indexHtml).not.toContain('"SearchAction"');
    });

    it('should synchronize meta description in metadata.json and index.html', () => {
      expect(metadata.description).toBeTruthy();
      expect(indexHtml).toContain(`<meta name="description" content="${metadata.description}" />`);
      expect(indexHtml).toContain(`<meta property="og:description" content="${metadata.description}" />`);
    });
  });

  describe('IndexNow (Bing, Yandex, Seznam) Configuration', () => {
    const key = '291ae546ee464af38e99c3e29a626ab7';
    const keyFilePath = path.join(rootDir, `public/${key}.txt`);

    it('should have the IndexNow API key verification file in public folder', () => {
      expect(fs.existsSync(keyFilePath)).toBe(true);
      const content = fs.readFileSync(keyFilePath, 'utf8').trim();
      expect(content).toBe(key);
    });

    it('scripts/indexnow.js should use the verified IndexNow key and streaming GET mode', () => {
      const scriptContent = fs.readFileSync(path.join(rootDir, 'scripts/indexnow.js'), 'utf8');
      expect(scriptContent).toContain(`const INDEXNOW_KEY = '${key}';`);
      expect(scriptContent).toContain('https://api.indexnow.org/indexnow');
      expect(scriptContent).toContain('detectChangedUrls');
      expect(scriptContent).toContain('streamUrlGet');
    });
  });

  describe('Bingbot & SEO Heading Architecture (H1 Verification)', () => {
    it('every calculator page component in src/pages/calculators must contain an <h1> tag', () => {
      const calcsDir = path.join(rootDir, 'src/pages/calculators');
      const files = fs.readdirSync(calcsDir).filter(f => f.endsWith('.tsx'));

      files.forEach((file) => {
        const content = fs.readFileSync(path.join(calcsDir, file), 'utf8');
        expect(
          content.includes('<h1') || content.includes('<motion.h1'),
          `SEO Warning: Calculator page "${file}" is missing an <h1> tag!`
        ).toBe(true);
      });
    });

    it('all major top-level pages contain an <h1> tag', () => {
      const pages = [
        'src/pages/AllCalculators.tsx',
        'src/pages/AboutUs.tsx',
        'src/pages/ContactUs.tsx',
        'src/pages/PrivacyPolicy.tsx',
        'src/pages/TermsOfService.tsx',
        'src/pages/SuggestFeature.tsx',
        'src/pages/WidgetsHub.tsx',
        'src/pages/NotFound.tsx',
      ];

      pages.forEach((pageRel) => {
        const content = fs.readFileSync(path.join(rootDir, pageRel), 'utf8');
        expect(
          content.includes('<h1') || content.includes('<motion.h1'),
          `SEO Warning: Page "${pageRel}" is missing an <h1> tag!`
        ).toBe(true);
      });
    });
  });
});
