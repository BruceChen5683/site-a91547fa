import type {NativeRouteProps} from './registry';
import {HeroTool,Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {BookingFinder} from './BookingFinder';
import {uiStringsFor} from '../../lib/ui-strings';
import {CopySection} from './Reading';
export default function HomePage({config,content,route}:NativeRouteProps){const t=uiStringsFor(config.language);return <><SiteHeader config={config} currentPath={route.path}/><main id="main-content"><HeroTool title={content.h1} lead={content.heroText}><BookingFinder t={t}/></HeroTool>{content.sections?.map((s,i)=><div key={s.id}>{i===content.sections.length-1&&!!content.faq?.length&&<Section title={t.faqTitle}>{content.faq.map(q=><details key={q.question}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</Section>}<Section id={s.id==='booking-finder'?'hospital-directory':s.id} title={s.title}><CopySection section={s}/>{i===content.sections.length-1&&<a className="return-link" href="#booking-finder">{content.ctas?.[0]?.label}</a>}</Section></div>)}</main><SiteFooter config={config}/></>}
