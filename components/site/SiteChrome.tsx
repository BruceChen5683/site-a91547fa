'use client';
import {usePathname} from 'next/navigation';
import type {SiteConfig} from '../../lib/site-config';
import {Header,Footer} from '../Layout';
import {uiStringsFor} from '../../lib/ui-strings';
type Props={config:Pick<SiteConfig,'language'|'brandLogo'|'brandName'|'nav'|'footerNote'|'footerGroups'>;currentPath?:string};
export function SiteHeader({config}:Props){const currentPath=(usePathname()||'/').replace(/\/?$/, '/');const t=uiStringsFor(config.language);return <><a className="skip-link" href="#main-content">{t.skipMain}</a><Header menuLabel={t.menuLabel} brand={<a className="brand" href="/"><img src={config.brandLogo ?? undefined} alt="" width="36" height="36"/>{config.brandName}</a>} links={config.nav.map(n=><a key={n.href} href={n.href} aria-current={currentPath===n.href.replace(/\/?$/, '/')?'page':undefined}>{n.label}</a>)}/></>}
export function SiteFooter({config}:Props){const t=uiStringsFor(config.language);return <Footer smallprint={<><p>{config.footerNote}</p><p>© 2026 {config.brandName}　<a href="https://shipsite.ai">{t.credit}</a></p></>}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a href={l.href} key={l.href}>{l.label}</a>)}</div>)}</Footer>}
