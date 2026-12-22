import {chromeConfig} from './chromeConfig';
import type {NativeRouteProps} from './registry';
import {HeroTool,Section} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {BookingFinder,HospitalShortcut} from './BookingFinder';
import {uiStringsFor} from '../../lib/ui-strings';
import {CopySection} from './Reading';
import {EmailReplyRequest,ReferralMessage} from './ReferralMessage';
export default function HomePage({config,content,route}:NativeRouteProps){const t=uiStringsFor('en');return <><SiteHeader config={chromeConfig(config)} currentPath={route.path}/><main id="main-content"><HeroTool id="hospital-contacts" title={content.h1} lead={content.heroText}><BookingFinder t={t}/></HeroTool>{content.sections?.map((s,i)=><div key={s.id}>{i===content.sections.length-1&&!!content.faq?.length&&<Section title={t.faqTitle}>{content.faq.map(q=><details key={q.question}><summary>{q.question}</summary><p className="max-w-prose">{q.answer}</p></details>)}</Section>}<Section id={s.id==='booking-finder'?'hospital-directory':s.id} title={s.title} aside={s.id==='shanghai-united-family-visit' ? <><h3>{t.finderTitle}</h3><HospitalShortcut channel="shanghai-ufh" label="Show Shanghai United Family appointments"/></> : undefined}>
{s.id==='jiahui-department' ? <dl className="ss-flow">
  <dt><HospitalShortcut channel="shanghai-jiahui" label="Find Jiahui’s international patient contact"/></dt>
  <dd className="ss-flow"><CopySection section={s} grouped/><EmailReplyRequest/></dd>
</dl> : <CopySection section={s} grouped/>}
{s.id==='examples-and-limits'&&<ReferralMessage/>}</Section></div>)}</main><SiteFooter config={chromeConfig(config)}/></>}
