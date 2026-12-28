import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '@/content/profile';
import { experience } from '@/content/experience';
import { education } from '@/content/education';
import { projects } from '@/content/projects';
import { writing } from '@/content/writing';
import { getAsset } from '@/content/assets';
import { MoreProjectTile, ProjectCard } from '@/components/portfolio/ProjectCard';
import { moreProjectGroups, moreProjects } from '@/content/more-projects';
import { ExternalLink, PageMeta, ResumeLink } from '@/components/portfolio/Shared';
import { assetUrl, sectionUrl } from '@/lib/urls';
const selectedWriting = ['autoencoders','fusion-energy','recommender-system'].map(term => writing.find(w=>w.url.includes(term))).filter(Boolean);
export default function Home() {
  const portrait=getAsset('portrait').outputs[0];
  return <>
    <PageMeta title={profile.name} description={profile.description}/>
    <section className="hero shell" id="home" tabIndex={-1}>
      <div className="hero-copy"><p className="eyebrow hero-eyebrow"><span className="status-dot"/>{profile.employer} <span className="separator">·</span> {profile.location}</p>
        <h1>AI Inference &amp; <br/><span>Accelerated Computing</span></h1>
        <p className="hero-description">{profile.description}</p>
        <div className="hero-actions"><Link className="button primary" to={sectionUrl('work')}>Explore selected work <ArrowDown size={17}/></Link><ResumeLink className="button secondary"/></div>
        <a className="hero-contact" href={`mailto:${profile.email}`}>Let’s talk about your next AI system <ArrowUpRight size={16}/></a>
      </div>
      <aside className="profile-note" aria-label="About Abhishek"><img className="portrait" src={assetUrl(portrait.path)} width={portrait.width} height={portrait.height} alt="Portrait of Abhishek Shah" fetchPriority="high"/><div className="profile-note-body"><p>From the physical process to the intelligent system.</p><span>{profile.title}</span></div></aside>
    </section>
    <div className="credentials"><div className="shell"><dl>
      <div><dt>Since 2012</dt><dd>Process engineering to AI infrastructure</dd></div>
      <div><dt>Intel · SSOE · BMW</dt><dd>AI infrastructure and enterprise AI platforms</dd></div>
      <div><dt>Two master’s degrees</dt><dd>AI &amp; ML · Engineering management</dd></div>
      <div><dt>PMP</dt><dd>Project Management Professional</dd></div>
    </dl></div></div>
    <section className="section shell work-section" id="work" tabIndex={-1}><div className="section-heading"><div><p className="eyebrow">01 / Selected work</p><h2>Built. Measured.<br/><span className="serif">Open to inspection.</span></h2></div><p>Nine independent systems with full case studies.<br/>Each one shows the architecture, the recorded<br/>results, and what those results do not prove.</p></div>
      <div className="projects-grid">{projects.map((project,index)=><ProjectCard key={project.slug} project={project} index={index}/>)}</div>
      <div className="more-work" id="more-work"><div className="more-heading"><h3>More from the workshop</h3><p>More public repositories, from decision systems to industrial ML. Each one links to its source.</p></div>
        {moreProjectGroups.map(group=><section key={group} className="more-group" aria-label={group}><p className="eyebrow">{group}</p><div className="more-grid">{moreProjects.filter(p=>p.group===group).map(p=><MoreProjectTile key={p.slug} project={p}/>)}</div></section>)}
        <ExternalLink className="text-link more-all" href={profile.github}>All repositories on GitHub</ExternalLink>
      </div>
    </section>
    <section className="delivery-section" id="delivery" tabIndex={-1}><div className="shell delivery-grid"><div><p className="eyebrow">02 / Enterprise delivery</p><h2>Architecture is only useful<br/>when teams can use it.</h2><p className="section-intro">I have run AI platforms for a large workforce. That work taught me how demand grows once real users arrive.</p><p className="delivery-note">Employment work is separate from the independent projects above. Internal systems and customer material remain confidential; public code is not presented as an employer deployment.</p></div><div className="delivery-list">
      <article><span>01</span><div><h3>Platforms at enterprise scale</h3><p>I led the rollout and governance of an AI platform for a 1,400 person engineering organization. Within 30 days, 80 percent of employees had adopted it, and they went on to build about 900 applications.</p></div></article>
      <article><span>02</span><div><h3>Agents as inference load</h3><p>I architected a multi-agent system that serves more than 200 executives. One question can trigger many model calls, which changes how much compute an enterprise has to plan for.</p></div></article>
      <article><span>03</span><div><h3>An engineering foundation</h3><p>I started as a chemical process engineer. I still set the target before the test, state the limits of a measurement, and explain the tradeoff in plain terms.</p></div></article>
    </div></div></section>
    <section className="section shell career-section" id="career" tabIndex={-1}><div className="section-heading"><div><p className="eyebrow">03 / Career</p><h2>A progression into AI.</h2></div><p>From chemical process engineering<br/>to enterprise AI infrastructure.</p></div>
      <div className="career-list">{experience.map(role=><article key={role.period}><p className="career-period">{role.period}</p><div><h3>{role.company}</h3><p className="role-title">{role.title}</p><p>{role.description}</p></div></article>)}</div>
      <div className="education" id="education" tabIndex={-1}><div><p className="eyebrow">Education & certification</p><h3>Learning across disciplines.</h3><p>Project Management Professional (PMP)</p></div><ul>{education.map(item=><li key={item.institution}><strong>{item.qualification}</strong><span>{item.institution} · {item.period}</span></li>)}</ul></div>
    </section>
    <section className="section shell writing-section" id="writing" tabIndex={-1}><div className="section-heading"><div><p className="eyebrow">04 / Selected writing</p><h2>Thinking in public.</h2></div><Link className="text-link" to="/writing">Writing & podcast archive <ArrowRight size={16}/></Link></div>
      <div className="writing-grid">{selectedWriting.map((article,index)=><article key={article!.url}><span className="eyebrow">Essay / {String(index+1).padStart(2,'0')}</span><h3><ExternalLink href={article!.url}>{article!.title}</ExternalLink></h3><p>Self-published technical writing on Medium.</p></article>)}</div>
    </section>
    <section className="contact-section" id="contact" tabIndex={-1}><div className="shell contact-grid"><div><p className="eyebrow">05 / Let’s connect</p><h2>Bring a hard problem.<br/><span className="serif">Let’s make it tractable.</span></h2><p>Inference sizing, private deployment,<br/>and enterprise AI platforms.</p><a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}<ArrowUpRight size={23}/></a><div className="contact-links"><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink><ExternalLink href={profile.github}>GitHub</ExternalLink><ResumeLink/></div></div>
      <div className="faq"><p className="eyebrow">Portfolio FAQ</p><details><summary>What is your current role?</summary><p>I work in {profile.title} at {profile.employer}. I started in {profile.since}.</p></details><details><summary>Where should I start?</summary><p>For inference, start with Heterogeneous LLM Inference and Private Inference on Xeon. For enterprise platforms, read Enterprise AI Control Plane and Enterprise RAG. For industrial ML, read YieldLoop.</p></details><details><summary>Are these production systems?</summary><p>No. The selected work consists of independent research, prototypes, and demonstrators. Each case study states its deployment status, evaluation scope, and remaining production requirements.</p></details><details><summary>How can I get your résumé?</summary><p>Use the download link on this page, or <a href={`mailto:${profile.email}?subject=Current%20r%C3%A9sum%C3%A9%20request`}>email me for a current copy</a>.</p></details></div>
    </div></section>
  </>;
}
