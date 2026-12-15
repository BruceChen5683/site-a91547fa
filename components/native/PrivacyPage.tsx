import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Section} from '../Layout';
import {CopySection,Inline} from './Reading';
import {uiStringsFor} from '../../lib/ui-strings';
export default function PrivacyPage({config,content}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={chromeConfig(config)}/><main id="main-content" className="inner policy [&_p]:max-w-content [&_.ss-head]:max-w-content [&_.inner-head>h1]:max-w-content"><header className="inner-head"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p></header><div className="ss-container policy-layout"><nav className="policy-index" aria-label={t.contents}><strong>{t.contents}</strong>{content.sections.map(s=><a href={'#'+s.id} key={s.id}>{s.title}</a>)}</nav><div>{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><CopySection section={s}/></Section>)}</div></div></main><SiteFooter config={chromeConfig(config)}/></>}
