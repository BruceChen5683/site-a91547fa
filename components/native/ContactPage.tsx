import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {ContactForm} from './ContactForm';
import {CopySection,Inline} from './Reading';
import {uiStringsFor} from '../../lib/ui-strings';
export default function ContactPage({config,content}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={chromeConfig(config)}/><main id="main-content" className="inner contact"><header className="inner-head"><h1>{content.h1}</h1><p><Inline text={content.heroText}/></p></header><div className="contact-layout ss-container"><ContactForm t={t}/><div className="contact-guide">{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><CopySection section={s}/></Section>)}<a href="/#booking-finder">{t.finderLink}</a></div></div></main><SiteFooter config={chromeConfig(config)}/></>}
