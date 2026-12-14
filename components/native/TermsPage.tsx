import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {CopySection,Inline} from './Reading';
import {uiStringsFor} from '../../lib/ui-strings';
export default function TermsPage({config,content}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={chromeConfig(config)}/><main id="main-content" className="inner terms"><header className="inner-head"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p></header><div className="terms-reading"><details className="terms-nav"><summary>{t.contents}</summary><nav aria-label={t.contents}>{content.sections.map(s=><a href={'#'+s.id} key={s.id}>{s.title}</a>)}</nav></details>{content.sections.map(s=><Section id={s.id} title={s.title} key={s.id}><CopySection section={s}/></Section>)}</div></main><SiteFooter config={chromeConfig(config)}/></>}
