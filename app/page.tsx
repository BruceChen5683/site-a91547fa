import type { Metadata } from "next";
import { siteConfig, findRoute, isPreviewDeployment } from "@/lib/site-config";
import { loadPageContent } from "@/lib/content-loader";
import { PageRenderer } from "@/components/PageRenderer";

const homeRoute = findRoute("/") ?? siteConfig.routes[0];

export async function generateMetadata(): Promise<Metadata> {
  const content = await loadPageContent(homeRoute.contentKey, homeRoute);
  return {
    // The same chain PageRenderer uses for pageTitle/pageDescription.
    title: content.title || homeRoute.title || content.h1,
    description: (content.description || homeRoute.description || content.heroText || content.h1).slice(0, 300),
    robots: isPreviewDeployment()
      ? { index: false, follow: false }
      : { index: homeRoute.index, follow: true },
  };
}

export default async function HomePage() {
  const content = await loadPageContent(homeRoute.contentKey, homeRoute);
  const labels: Record<string, string> = {
    '/': 'Hospital finder', '/about/': 'Verification method', '/contact/': 'Contact the editors',
    '/privacy/': 'Privacy', '/terms/': 'Terms of use', '/cookies/': 'Cookie policy',
  };
  const config = {
    ...siteConfig, language: 'en', brandName: 'China Hospital Navigator', title: content.title ?? content.h1,
    footerNote: 'Independent directory. Contact the hospital directly to confirm an appointment.',
    fontLinks: [],
    nav: siteConfig.nav.map(link => ({...link, label: labels[link.href] ?? link.label})),
    footerGroups: siteConfig.footerGroups?.map((group, index) => ({
      ...group, title: index === 0 ? 'Hospital contacts' : 'Site policies',
      links: group.links.map(link => ({...link, label: labels[link.href] ?? link.label})),
    })),
  };
  return <PageRenderer route={homeRoute} content={content} config={config} />;
}
