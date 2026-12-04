import { site, longDate } from '../site.mjs';
import { pend, conf } from '../components.mjs';
import { barraCv } from './cv.mjs';

const P = { lang: 'en' };

const body = `
<div class="wrap">
<h1 class="vh">Resume of ${site.nombre}</h1>
${barraCv('en')}
<div class="sheet-wrap">
<article class="sheet" aria-label="Resume in English">
  <header class="cv-head">
    <p class="cv-name">${site.nombre}</p>
    <p class="cv-role">${site.titular}, research-led · payments and financial services</p>
    <ul class="cv-contact">
      <li>Guadalajara, Mexico · remote or hybrid</li>
      <li><span data-pendiente="resume-email">Domain email: pending</span></li>
      <li><a href="${site.linkedin}">${site.linkedinTexto}</a></li>
      <li><a href="/">andrescabreraux.com</a></li>
    </ul>
  </header>

  <section class="cv-sec" aria-labelledby="r-sum">
    <h2 id="r-sum">Summary</h2>
    <p>UX research lead with ${conf('resume-years', '10+ years of qualitative and quantitative research')}. I lead research for a Mexican payment aggregator across card-present, card-not-present, BIN-sponsored card issuing and SPEI transfers. I take products end to end with AI: research, product requirements, user stories with acceptance criteria, test cases, code, deployment and security, with Mexican financial regulation in view.</p>
  </section>

  <section class="cv-sec" aria-labelledby="r-exp">
    <h2 id="r-exp">Experience</h2>
    <article class="job">
      <h3 class="job-co">Espiralapp<small>, payment aggregator · Zapopan, Mexico (hybrid)</small></h3>
      <ul class="job-titles">
        <li><b>Lead UX Researcher</b>, <span class="when">Jan 2025 – present</span></li>
        <li><b>UX Researcher</b>, <span class="when">Nov 2024 – Jan 2025</span></li>
      </ul>
      <ul class="bul">
        <li>Lead research and usability strategy across four payment verticals; 20+ initiatives across app, dashboard, MPOS, checkout and internal operations.</li>
        <li><b>Dashboard (web, desktop and mobile):</b> took chargebacks, merchant onboarding, and account, terminal and card management and checkout APIs from research to launch. ${conf('resume-asistente-ia', 'Also its AI Assistant module, which answers plain-language questions with tables, such as “approved Mastercard payments, last 30 days.”')}</li>
        <li><b>iOS and Android app:</b> the dashboard’s fastest tasks; took rotating savings groups (tandas), SPEI and QR transfers, bill payments, accounts and cards from research to launch.</li>
        <li><b>MPOS terminal:</b> led the full product process, from research to launch, for pre-authorizations, split payments, cash and QR payments, and table-service zones with server PINs; improved the payment flow, card-decline messages, and roles and permissions.</li>
        <li><b>E-commerce checkout and payment links:</b> defined the payment flow, visual design and developer documentation.</li>
        <li><b>Consumer cooperative app:</b> members fund their account and spend with an assigned card or in the marketplace; took QR or code invitations, biometric account opening, cash and card funding, and the marketplace from research to launch.</li>
        <li>Evaluated conversational and data-analysis AI assistants for intent, accuracy, clarity and edge cases.</li>
      </ul>
      <p class="fig">70+ interviews, 100+ usability tests, 30+ card sorts and 10+ tree tests.</p>
    </article>
    ${pend('resume-earlier', 'Earlier experience, 2010 to October 2024.', P)}
  </section>

  <section class="cv-sec" aria-labelledby="r-skills">
    <h2 id="r-skills">Skills</h2>
    <dl class="skills">
      <div><dt>Payments:</dt> <dd>acquiring and issuing, card-present and card-not-present, SPEI, CoDi, DiMo, chargebacks, reconciliation, merchant onboarding and KYC.</dd></div>
      <div><dt>Research:</dt> <dd>interviews, moderated and unmoderated testing, card sorting, tree testing, heuristic evaluation, surveys and A/B testing.</dd></div>
      <div><dt>Product:</dt> <dd>product requirements documents, user stories and acceptance criteria, test cases and regulatory traceability.</dd></div>
      <div><dt>Build:</dt> <dd>Figma, HTML, CSS, JavaScript, React, Python, Git and GitHub, continuous integration and automated accessibility testing.</dd></div>
      <div><dt>Regulation:</dt> <dd>Banco de México mobile transfer guidelines, LTOSF, LFPDPPP, LFPIORPI, PCI DSS, WCAG 2.1 and COGA.</dd></div>
    </dl>
  </section>

  <section class="cv-sec" aria-labelledby="r-edu">
    <h2 id="r-edu">Education and languages</h2>
    ${pend('resume-education', 'Education, certifications and languages.', P)}
  </section>

  <p class="cv-foot">Updated ${longDate(site.actualizado)} · andrescabreraux.com/cv/resume</p>
</article>
</div>
</div>`;

export default () => ({
  path: '/cv/resume/',
  title: 'Resume',
  lang: 'en',
  description: 'One-page resume of Andrés Cabrera, research-led Product Engineer in payments and financial services in Mexico.',
  body,
});
