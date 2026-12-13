import { site, longDate } from '../site.mjs';
import { barraCv } from './cv.mjs';


const cuerpo = (i) => `
<div class="wrap">
<h1 class="vh">Resume of ${site.nombre}</h1>
${barraCv('en', i)}
<div class="sheet-wrap">
<article class="sheet" aria-label="Resume in English" data-titulo-pdf="${site.archivoPdf}-Resume">
  <header class="cv-head">
    <p class="cv-name">${site.nombre}</p>
    <p class="cv-role">${site.titular}, research-led · payments and financial services</p>
    <ul class="cv-contact">
      <li>Guadalajara, Mexico · remote or hybrid</li>
      <li><a href="${site.linkedin}">${site.linkedinTexto}</a></li>
      <li><a href="${site.url}/en/">${site.urlTexto}</a></li>
    </ul>
  </header>

  <section class="cv-sec" aria-labelledby="r-sum">
    <h2 id="r-sum" data-ancla-par="cv-perfil">Summary</h2>
    <p>${site.anios.total}${site.anios.mas ? '+' : ''} years in tech (${site.anios.ux} in UX, ${site.anios.growth} in growth marketing) and 600+ interviews and usability tests. In financial services: payment aggregation and acceptance; CLABE accounts; card issuing; personal credit and microloans; consumer cooperatives. I take products end to end with AI: research, specs, code, deployment and security.</p>
  </section>

  <section class="cv-sec" aria-labelledby="r-exp">
    <h2 id="r-exp" data-ancla-par="cv-exp">Experience</h2>
    <article class="job">
      <h3 class="job-co" id="job-espiralapp">Espiralapp<small>, payment aggregator · Zapopan, Mexico (hybrid)</small></h3>
      <ul class="job-titles">
        <li><b>Lead UX Researcher</b>, <span class="when">Jan 2025 – present</span> · <b>UX Researcher</b>, <span class="when">Nov 2024 – Jan 2025</span></li>
      </ul>
      <ul class="bul">
        <li><b>Dashboard (web, desktop and mobile):</b> took home, accounts, cards, terminals, investments and chargebacks, plus merchant onboarding and checkout APIs, from research to launch.</li>
        <li><b>iOS and Android app:</b> took tandas, SPEI and QR transfers, bill payments, accounts and cards from research to launch.</li>
        <li><b>MPOS terminal:</b> took pre-authorizations, split, cash and QR payments, and table-service zones with server PINs from research to launch; improved decline messages and roles.</li>
        <li><b>E-commerce checkout and payment links:</b> defined the payment flow, visual design and developer documentation.</li>
        <li><b>Consumer cooperative app:</b> took invitations, biometric account opening, cash and card funding, and the marketplace from research to launch.</li>
      </ul>
      <p class="fig">70+ interviews, 100+ usability tests, 30+ card sorts and 10+ tree tests.</p>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-amco">AMCO<small>, Guadalajara (hybrid)</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">Oct 2023 – Sep 2024</span></li></ul>
      <ul class="bul">
        <li>Led prompt iteration for OpenAI-based apps: development time cut 50%, from two weeks to one, and 94% user satisfaction.</li>
      </ul>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-worky">Worky<small>, remote</small></h3>
      <ul class="job-titles"><li><b>UX Researcher</b>, <span class="when">May 2022 – Feb 2023</span></li></ul>
      <ul class="bul">
        <li>Applied the theory of planned behavior to align product modules with user expectations, cutting customer churn by 5%.</li>
      </ul>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-coppel">Coppel<small>, remote</small></h3>
      <ul class="job-titles"><li><b>Sr Usability &amp; Accessibility Analyst</b>, <span class="when">Mar – May 2022</span> · <b>UX Researcher</b>, <span class="when">Oct 2020 – Mar 2022</span></li></ul>
      <ul class="bul">
        <li>Led four UX specialists redesigning category filters: delivery from two months to three weeks, +6% micro-conversion.</li>
      </ul>
    </article>
    <article class="job">
      <h3 class="job-co" id="job-otros" data-ancla-par="job-consultoria">Other roles<small>, Guadalajara</small></h3>
      <ul class="bul">
        <li><b>UX consulting, Fairplay and BluePixel</b> (Jul–Oct 2023): research plans and UX in Agile workflows.</li>
        <li><b>SEO UX Specialist, Improving</b> (2019–2020): ~30 keywords in Google USA’s top 3, +45% organic traffic.</li>
        <li><b>UX and growth</b> at Kubik (loan sign-up and payment calculator), Bioma Digital, Estrasol (2010–2019): +60% leads.</li>
        <li><b>IT support</b> internships and freelance support while studying (until 2010).</li>
      </ul>
    </article>
  </section>

  <section class="cv-sec" aria-labelledby="r-skills">
    <h2 id="r-skills" data-ancla-par="cv-hab">Skills</h2>
    <dl class="skills">
      <div><dt>Payments:</dt> <dd>acquiring, issuing, Google Wallet, card-present and not present, SPEI, chargebacks, reconciliation, KYC.</dd></div>
      <div><dt>Research:</dt> <dd>interviews, moderated and unmoderated testing, card sorting, tree testing, heuristics, surveys, A/B tests.</dd></div>
      <div><dt>Product and build:</dt> <dd>PRDs, user stories, test cases, design that follows applicable regulations, Figma, HTML, CSS, JavaScript, Python, Git, CI.</dd></div>
    </dl>
  </section>

  <section class="cv-sec" aria-labelledby="r-edu">
    <h2 id="r-edu" data-ancla-par="cv-edu">Education, languages and mentoring</h2>
    <ul class="cv-list">
      <li><b>B.Eng. in Computer Engineering</b>, Universidad de Guadalajara · Python for data analysis, DataCamp and freeCodeCamp (2024)</li>
      <li><b>Languages:</b> Spanish (native), English (B2)</li>
      <li><b>UX mentor</b>, Laboratoria and ADPList (2018 – present): 150+ mentees in 20+ countries; 15+ landed their first UX job</li>
    </ul>
  </section>

  <p class="cv-foot">Updated ${longDate(site.cvActualizado)} · ${site.urlTexto}/en/resume/</p>
</article>
</div>
</div>`;

// El Resume vive en /en/resume/ (sitio en inglés). /cv/resume/ sigue funcionando para los enlaces ya compartidos,
// con el marco en español, y declara /en/resume/ como su dirección principal para que Google no vea dos Resumes.
export default (i = 'es') => ({
  path: i === 'en' ? '/en/resume/' : '/cv/resume/',
  title: 'Resume',
  lang: 'en-US',
  description: 'One-page resume of Andrés Cabrera, research-led Product Designer in payments and financial services in Mexico.',
  body: cuerpo(i),
  ...(i === 'en' ? {} : { canonical: '/en/resume/' }),
});
