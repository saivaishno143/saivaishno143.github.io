/* Allada Vaishno portfolio: interactions, data and 3D scenes */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mq = q => window.matchMedia ? matchMedia(q).matches : false;
const still = mq('(prefers-reduced-motion: reduce)');
const fine = mq('(pointer: fine)');
const mobile = mq('(max-width: 760px)') || !fine;
const G = window.gsap, ST = window.ScrollTrigger;
if (G && ST) G.registerPlugin(ST);
let heroStarted = false;

/* ================= DATA (from resume only) ================= */
const LINKS = { li: 'https://www.linkedin.com/in/vaishno-allada/', gh: 'https://github.com/saivaishno143', mail: 'vaishnoalladacloud@gmail.com' };

const RESUME_SKILLS = [
  ['Cloud (AWS)', ['EC2','VPC','IAM','S3','EKS','ECR','Route 53','CloudFront (CDN)','CloudWatch','Elastic Load Balancer (ALB)','Auto Scaling']],
  ['Containers and orchestration', ['Docker','Kubernetes','Amazon EKS','Helm','Istio (service mesh)']],
  ['Kubernetes concepts', ['Deployments','Services','Ingress','ConfigMaps','Secrets','StatefulSets','Persistent Volumes (PV)','Persistent Volume Claims (PVC)','RBAC','Namespaces','HPA','Rolling updates','Cluster upgrades','Resource requests and limits','Liveness and readiness probes']],
  ['Infrastructure as Code', ['Terraform']],
  ['CI/CD, GitOps and version control', ['GitHub Actions','ArgoCD','Git','GitHub','SonarQube','Trivy','Secure CI/CD practices']],
  ['Monitoring and observability', ['Prometheus','Grafana','AWS CloudWatch','Observability stack design']],
  ['Logging', ['Elasticsearch','Logstash','Kibana','Fluent Bit']],
  ['Networking', ['VPC','Subnets','Route tables','Internet Gateway','NAT Gateway','Security Groups','Application Load Balancer','CloudFront CDN','Route 53 global and latency-based routing','Multi-region deployment','DNS']],
  ['Security', ['IAM roles and policies (least privilege)','Security Groups','RBAC','Container image scanning','Istio zero-trust policies (mTLS)']],
  ['Operating systems and scripting', ['Linux','Ubuntu','Amazon Linux','Bash (automation and cost optimization)']]
];

const UNIVERSE = [
  { cat: 'Cloud Platform', color: 0x22d3ee, techs: [
    ['AWS','My primary cloud: EC2, VPC, IAM, S3, EKS, ECR, Route 53, CloudFront, CloudWatch, ALB and Auto Scaling.'],
    ['EC2','Compute inside the Terraform-managed AWS environments I run.'],
    ['S3','Object storage as part of the AWS stack I manage.'],
    ['Amazon ECR','Registry for the Docker images my pipelines build.'],
    ['Route 53','DNS with global and latency-based routing for multi-region client deployments.'],
    ['Auto Scaling','Elastic capacity for AWS workloads.']]},
  { cat: 'Containers & Orchestration', color: 0x3b82f6, techs: [
    ['Docker','Containerizing applications for consistent, repeatable releases.'],
    ['Kubernetes','Deployments, Services, Ingress, ConfigMaps, Secrets, StatefulSets, PV and PVC, RBAC, HPA, probes and rolling updates.'],
    ['Amazon EKS','Running production workloads, including planned Kubernetes version upgrades.'],
    ['Helm','Packaging apps as charts for repeatable, rollback-ready releases.'],
    ['Istio','Service mesh for secure service-to-service traffic with zero-trust policies.']]},
  { cat: 'CI/CD & GitOps', color: 0xa78bfa, techs: [
    ['GitHub Actions','CI/CD pipelines with secrets management, least-privilege access and automated vulnerability scanning.'],
    ['ArgoCD','GitOps continuous delivery that keeps Kubernetes deployments in sync across environments.'],
    ['SonarQube','Static code analysis built into the pipeline.'],
    ['Trivy','Container image vulnerability scanning before anything ships.']]},
  { cat: 'Infrastructure as Code', color: 0xfb923c, techs: [
    ['Terraform','Provisioning AWS infrastructure and EKS as version-controlled, repeatable code across development and production.']]},
  { cat: 'Monitoring & Observability', color: 0x34d399, techs: [
    ['Prometheus','Metrics for clusters, pipelines and applications.'],
    ['Grafana','Dashboards for pipeline health and application performance.'],
    ['CloudWatch','AWS-native monitoring and logs.'],
    ['ELK Stack','Elasticsearch, Logstash and Kibana for centralized logging.'],
    ['Fluent Bit','Log shipping into the central logging stack.']]},
  { cat: 'Networking & Security', color: 0x60a5fa, techs: [
    ['VPC','Subnets, route tables, internet and NAT gateways, and security groups.'],
    ['ALB','Application Load Balancer for secure, low-latency traffic.'],
    ['CloudFront','CDN for multi-region content delivery.'],
    ['IAM','Roles and policies with least-privilege access across cloud resources.'],
    ['RBAC','Kubernetes access control by role and namespace.'],
    ['mTLS','Mutual TLS between services through Istio zero-trust policies.']]},
  { cat: 'OS, Scripting & Git', color: 0xf472b6, techs: [
    ['Linux','Ubuntu and Amazon Linux, the base of everything I run.'],
    ['Bash','Automation scripts, including finding and removing stale AWS resources to cut cost.'],
    ['Git','Version control for code, infrastructure and GitOps manifests.'],
    ['GitHub','Repositories and workflows behind CI and GitOps.']]}
];
const hex = n => '#' + n.toString(16).padStart(6, '0');

const ABOUT = [
  ['user','Who I am','I\'m a DevOps Engineer at Servion Global Solutions with over two and a half years of hands-on experience automating cloud infrastructure, CI/CD pipelines and Kubernetes delivery on AWS. I\'m KCNA and AWS Cloud Practitioner certified.'],
  ['layers','Philosophy','Everything as code, every change through Git. Infrastructure lives in Terraform and delivery runs through ArgoCD, so environments stay consistent and every release can be traced.'],
  ['bolt','Automation','If a task repeats, I automate it: pipelines with built-in scanning, GitOps sync to Kubernetes, and Bash scripts that clean up unused AWS resources to keep costs down.'],
  ['search','Problem solving','I start from data. Prometheus, Grafana, CloudWatch and ELK show what is happening, and root cause analysis turns failed deployments, pod scheduling issues and container errors into lasting fixes.'],
  ['target','Reliability','Planned Kubernetes upgrades, Istio mTLS, least-privilege IAM and multi-region routing with CloudFront and Route 53 keep systems secure, scalable and available. I work with development teams to keep improving release reliability.']
];

const STAGES = [
  ['laptop','Developer','Commit','Code, Terraform and Helm changes start with a commit.','Git','commit pushed to main'],
  ['git','Git Repository','GitHub','GitHub is the single source of truth for code, infrastructure and GitOps manifests.','Git, GitHub','workflow triggered'],
  ['hammer','Build','GitHub Actions','GitHub Actions builds the application with secrets management and least-privilege pipeline access.','GitHub Actions','build completed'],
  ['flask','Test','SonarQube · Trivy','SonarQube runs static code analysis and Trivy scans container images for vulnerabilities.','SonarQube, Trivy','quality gate passed · image scan passed'],
  ['box','Docker Image','Docker','The application is packaged as a Docker image for consistent releases.','Docker','image built and tagged'],
  ['db','Container Registry','Amazon ECR','Images are pushed to Amazon ECR, ready to deploy.','Amazon ECR','image pushed to registry'],
  ['wheel','Kubernetes Deploy','ArgoCD · Helm · EKS','ArgoCD syncs Helm charts to Amazon EKS with rolling updates across environments.','ArgoCD, Helm, Amazon EKS','argocd sync complete · rollout healthy'],
  ['eye','Monitoring','Prometheus · Grafana','Prometheus, Grafana, CloudWatch and ELK watch health, and root cause analysis closes the loop.','Prometheus, Grafana, CloudWatch, ELK','metrics and logs flowing']
];

const RESP = [
  ['code','Infrastructure as Code','Architected and automated AWS provisioning with Terraform for consistent, repeatable deployments across dev and production.'],
  ['git','Secure CI/CD','Designed and maintained GitHub Actions pipelines with secrets management, least-privilege access and automated vulnerability scanning.'],
  ['sync','GitOps delivery','Adopted ArgoCD to automate and synchronize Kubernetes deployments across environments.'],
  ['wheel','Production EKS','Containerized apps with Docker and ran workloads on EKS, including planned cluster upgrades, Helm charts and core Kubernetes objects.'],
  ['shield','Zero-trust service mesh','Implemented Istio with mTLS and fine-grained access controls for service-to-service traffic.'],
  ['globe','Multi-region networking','Configured VPC, subnets, security groups, NAT, ALB, CloudFront and Route 53 latency-based routing for client deployments.'],
  ['chart','Observability and RCA','Built the Prometheus, Grafana, CloudWatch, ELK and Fluent Bit stack and led root cause analysis on Kubernetes failures.'],
  ['coin','Cost and access','Scripted removal of stale AWS resources in Bash and enforced least-privilege IAM roles and policies.'],
  ['team','Team delivery','Worked with development teams to streamline pipelines, standardize deployments and strengthen release reliability.']
];

/* ================= BOOT LOADER ================= */
const boot = $('#boot');
const hideBoot = () => { if (boot) boot.classList.add('done'); startHero(); };
if (still || !boot) hideBoot();
else {
  const marks = ['#b1','#b2','#b3'];
  marks.forEach((m, i) => setTimeout(() => { const el = $(m); if (el) { el.textContent = '✓'; el.style.color = '#34d399'; } const bar = $('#bbar'); if (bar) bar.style.width = ((i + 1) / 3 * 100) + '%'; }, 280 + i * 300));
  setTimeout(hideBoot, 1350);
}

/* ================= NAV, PROGRESS, CURSOR ================= */
const nav = $('#nav'), menu = $('#menu');
menu && menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
$$('#links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu && menu.setAttribute('aria-expanded', 'false'); }));
const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('#links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); } }), { rootMargin: '-45% 0px -50% 0px' });
$$('main > section, main > header').forEach(s => secIO.observe(s));

const prog = $('#prog');
const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; if (prog) prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const glow = $('#glow');
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
  if (glow && fine && !still) glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
}, { passive: true });

if (fine && !still) {
  $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  $$('.case, .ms .card, .stat').forEach(c => {
    c.classList.add('tilt');
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; const k = c.classList.contains('case') ? 3 : 5; c.style.transform = `perspective(1200px) rotateY(${x * k}deg) rotateX(${-y * k}deg)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ================= ABOUT TABS ================= */
const abTabs = $('#abTabs'), abPane = $('#abPane');
abTabs.innerHTML = ABOUT.map(([i, t], k) => `<button class="tab" role="tab" id="tab${k}" aria-controls="abPane" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}">${esc(t)}</button>`).join('');
const showAbout = k => {
  $$('.tab', abTabs).forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; });
  const [i, t, p] = ABOUT[k];
  abPane.setAttribute('aria-labelledby', 'tab' + k);
  abPane.innerHTML = `<h3>${ic(i)}${esc(t)}</h3><p>${esc(p)}</p>`;
  if (G && !still) G.fromTo(abPane.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .45, ease: 'power2.out' });
};
abTabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) showAbout($$('.tab', abTabs).indexOf(b)); });
abTabs.addEventListener('keydown', e => { const tabs = $$('.tab', abTabs), k = tabs.indexOf(document.activeElement); if (k < 0) return; let n = k; if (e.key === 'ArrowRight') n = (k + 1) % tabs.length; else if (e.key === 'ArrowLeft') n = (k - 1 + tabs.length) % tabs.length; else return; e.preventDefault(); showAbout(n); tabs[n].focus(); });
showAbout(0);

/* ================= COUNT-UP ================= */
const total = RESUME_SKILLS.reduce((n, g) => n + g[1].length, 0);
const skc = $('#skCount'); skc.textContent = total; skc.dataset.to = total;
const countUp = () => $$('.stat b').forEach(b => { const to = +b.dataset.to, suf = b.dataset.suf || '', dec = to % 1 ? 1 : 0, t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / 1500), v = to * (1 - Math.pow(1 - k, 3)); b.textContent = v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
if (!still) { const cio = new IntersectionObserver(es => { if (es[0].isIntersecting) { cio.disconnect(); countUp(); } }, { threshold: .4 }); cio.observe($('.stats')); }

/* ================= SKILLS PANEL ================= */
$('#allSkills').innerHTML = RESUME_SKILLS.map(([h, l]) => `<div><h4>${esc(h)}</h4><ul class="chips">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
const catsEl = $('#cats'), techsEl = $('#techs'), detailEl = $('#detail');
let curCat = 0, curTech = 'Terraform', universeApi = null;
catsEl.innerHTML = UNIVERSE.map((c, k) => `<button class="cat" type="button" aria-pressed="${k === 0}" data-k="${k}"><i style="background:${hex(c.color)};box-shadow:0 0 8px ${hex(c.color)}"></i>${esc(c.cat)}</button>`).join('');
const findTech = name => { for (let k = 0; k < UNIVERSE.length; k++) { const t = UNIVERSE[k].techs.find(x => x[0] === name); if (t) return { k, t }; } return null; };
const renderCat = k => {
  curCat = k;
  $$('.cat', catsEl).forEach((b, j) => b.setAttribute('aria-pressed', j === k));
  const c = UNIVERSE[k];
  techsEl.innerHTML = c.techs.map(([n]) => `<button class="tech${n === curTech ? ' on' : ''}" type="button" style="--c:${hex(c.color)}" data-t="${esc(n)}">${esc(n)}</button>`).join('');
};
const selectTech = (name, fromScene) => {
  const f = findTech(name); if (!f) return;
  curTech = name;
  if (f.k !== curCat) renderCat(f.k);
  $$('.tech', techsEl).forEach(b => b.classList.toggle('on', b.dataset.t === name));
  const c = UNIVERSE[f.k];
  detailEl.style.setProperty('--c', hex(c.color));
  detailEl.innerHTML = `<h3><i></i>${esc(name)}</h3><small>${esc(c.cat)}</small><p>${esc(f.t[1])}</p>`;
  if (universeApi && !fromScene) universeApi.focus(name);
};
catsEl.addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; const k = +b.dataset.k; renderCat(k); selectTech(UNIVERSE[k].techs[0][0]); });
techsEl.addEventListener('click', e => { const b = e.target.closest('.tech'); if (b) selectTech(b.dataset.t); });
techsEl.addEventListener('pointerover', e => { const b = e.target.closest('.tech'); if (b && fine) selectTech(b.dataset.t); });
renderCat(3); selectTech('Terraform');

/* ================= PIPELINE ================= */
const stagesEl = $('#stages'), sinfo = $('#sinfo'), logEl = $('#log'), runStatus = $('#runStatus'), runText = $('#runText');
stagesEl.innerHTML = STAGES.map(([i, h, s], k) => `<button class="stage" type="button" data-k="${k}" aria-label="${esc(h)}: ${esc(s)}"><span class="node">${ic(i)}<span class="chk"><svg class="ic"><use href="#i-tick"/></svg></span></span><span class="pk"></span><div><b>${esc(h)}</b><small>${esc(s)}</small></div></button>`).join('');
const stageEls = $$('.stage', stagesEl);
let pinned = -1, hovered = -1, active = 0;
const showInfo = k => { const s = STAGES[k]; sinfo.innerHTML = `<h3>${esc(s[1])}</h3><p class="tools">${esc(s[4])}</p><p>${esc(s[3])}</p>`; stageEls.forEach((b, j) => b.classList.toggle('sel', j === k && (pinned === k || hovered === k))); };
const infoFor = () => showInfo(pinned >= 0 ? pinned : hovered >= 0 ? hovered : active);
stageEls.forEach((b, k) => {
  b.addEventListener('pointerenter', () => { hovered = k; infoFor(); });
  b.addEventListener('pointerleave', () => { hovered = -1; infoFor(); });
  b.addEventListener('focus', () => { hovered = k; infoFor(); });
  b.addEventListener('blur', () => { hovered = -1; infoFor(); });
  b.addEventListener('click', () => { pinned = pinned === k ? -1 : k; infoFor(); });
});
const logLine = (txt, cls) => { const d = document.createElement('div'); const ts = new Date().toTimeString().slice(0, 8); d.innerHTML = `<span class="d">${ts}</span> `; const s = document.createElement('span'); s.className = cls || ''; s.textContent = txt; d.appendChild(s); logEl.appendChild(d); while (logEl.children.length > 9) logEl.firstChild.remove(); };
const hudDeploy = $('#hudDeploy');
const setRun = ok => { runStatus.classList.toggle('ok', ok); runText.textContent = ok ? 'Deployed' : 'Running'; if (hudDeploy) hudDeploy.textContent = ok ? '● synced' : '● syncing'; };
if (still) {
  stageEls.forEach(b => b.classList.add('done')); setRun(true); active = 7;
  STAGES.forEach(s => logLine('✓ ' + s[5], 'ok')); logLine('deployment successful', 'c'); infoFor();
} else {
  let step = -1, timer = 0;
  const tick = () => {
    step++;
    if (step === 0) { stageEls.forEach(b => b.classList.remove('done', 'active')); setRun(false); logLine('run started · branch main', 'c'); }
    if (step > 0) { stageEls[step - 1].classList.remove('active'); stageEls[step - 1].classList.add('done'); logLine('✓ ' + STAGES[step - 1][5], 'ok'); }
    if (step < STAGES.length) { active = step; stageEls[step].classList.add('active'); infoFor(); timer = setTimeout(tick, 1050); }
    else { setRun(true); logLine('deployment successful · all checks passed', 'c'); step = -1; timer = setTimeout(tick, 3200); }
  };
  const pio = new IntersectionObserver(es => { if (es[0].isIntersecting && !timer) tick(); }, { threshold: .25 });
  pio.observe(stagesEl);
  infoFor();
}

/* ================= EXPERIENCE ================= */
$('#resp').innerHTML = RESP.map(([i, h, p]) => `<div>${ic(i)}<p><b>${esc(h)}</b><span>${esc(p)}</span></p></div>`).join('');

/* ================= TERMINAL ================= */
const out = $('#out'), tform = $('#tform'), tin = $('#tinput');
const PROMPT = 'vaishno@devops:~$ ';
const line = parts => { const d = document.createElement('div'); (Array.isArray(parts) ? parts : [[parts]]).forEach(([t, c, href]) => { const n = document.createElement(href ? 'a' : 'span'); if (c) n.className = c; if (href) { n.href = href; n.target = '_blank'; n.rel = 'noopener'; } n.textContent = t; d.appendChild(n); }); out.appendChild(d); out.scrollTop = out.scrollHeight; return d; };
const SECTIONS = ['about','skills','pipeline','projects','experience','terminal','contact'];
const COMMANDS = {
  help: () => [[['Available commands:', 'v']], [['  whoami  about  skills  experience  projects']], [['  certs  education  contact  mission  ls']], [['  cd <section>  kubectl get pods  history  date  clear']]],
  whoami: () => [[['Allada Vaishno', 'p'], [' · DevOps Engineer at Servion Global Solutions']]],
  about: () => [[[ABOUT[0][2]]]],
  skills: () => [[['AWS | Docker | Kubernetes | Amazon EKS | Terraform | GitHub Actions', 'p']], [['ArgoCD | Helm | Istio | Prometheus | Grafana | ELK | Linux | Bash', 'p']], [[`${total} skills in total. See the skill universe above.`, 'd']]],
  experience: () => [[['DevOps Engineer', 'p'], [' · Servion Global Solutions · July 2024 to present']], ...RESP.slice(0, 6).map(r => [['  › ', 'v'], [r[0] === 'git' ? 'Secure CI/CD with GitHub Actions' : r[1]]])],
  projects: () => [
    [['1. ', 'v'], ['gitops-eks-platform', 'p', LINKS.gh + '/gitops-eks-platform']], [['   GitOps platform on EKS · Terraform · Argo CD · Helm · Prometheus']],
    [['2. ', 'v'], ['devsecops-cicd-k8s', 'p', LINKS.gh + '/devsecops-cicd-k8s']], [['   Security gates in GitHub Actions · SonarQube · Trivy · Helm to EKS']],
    [['3. ', 'v'], ['actions-journey', 'p', LINKS.gh + '/actions-journey']], [['   21 GitHub Actions workflows and 2 composite actions']],
    [['4. ', 'v'], ['GithubActions-Demo', 'p', LINKS.gh + '/GithubActions-Demo']], [['   Flask app · Docker Hub images · self-hosted deploy · GitHub Pages']]],
  certs: () => [[['✓ ', 'g'], ['KCNA, Kubernetes and Cloud Native Associate (CNCF)']], [['✓ ', 'g'], ['AWS Certified Cloud Practitioner']]],
  education: () => [[['B.Tech, Computer Science and Engineering', 'p']], [['Bapatla Engineering College · 2020 to 2024 · CGPA 8.5/10']]],
  contact: () => [[['email     ', 'd'], [LINKS.mail, 'p']], [['linkedin  ', 'd'], ['linkedin.com/in/vaishno-allada', '', LINKS.li]], [['github    ', 'd'], ['github.com/saivaishno143', '', LINKS.gh]]],
  mission: () => [[['Automating infrastructure. Building scalable systems.', 'g']]],
  ls: () => [[[SECTIONS.join('  '), 'p']]],
  date: () => [[[new Date().toString()]]],
  'kubectl get pods': () => [[['NAME                  READY  STATUS   RESTARTS', 'd']], [['portfolio-web-7d9f    1/1    '], ['Running', 'g'], ['  0']], [['skills-api-5c8b      1/1    '], ['Running', 'g'], ['  0']], [['hire-me-6f2a         1/1    '], ['Running', 'g'], ['  0']]],
  'sudo hire vaishno': () => [[['Access granted. ', 'g'], ['Say hello on LinkedIn: '], ['linkedin.com/in/vaishno-allada', '', LINKS.li]]]
};
COMMANDS['skills --list'] = COMMANDS.skills;
const hist = []; let hi = 0;
const exec = raw => {
  const cmd = raw.trim().replace(/\s+/g, ' ');
  if (!cmd) return;
  hist.push(cmd); hi = hist.length;
  const key = cmd.toLowerCase();
  if (key === 'clear') { out.textContent = ''; return; }
  if (key === 'history') { hist.forEach((h, k) => line([[`${String(k + 1).padStart(3)}  ${h}`]])); return; }
  if (key.startsWith('cd ')) { const t = key.slice(3).replace(/^#|\/$/g, ''); if (SECTIONS.includes(t)) { line([['→ opening ' + t, 'g']]); const el = document.getElementById(t); el && el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); } else line([['cd: no such section: ' + t, 'o']]); return; }
  const f = COMMANDS[key];
  if (f) f().forEach(l => line(l)); else line([['command not found: ' + cmd, 'o'], ['. Type '], ['help', 'p'], [' to see commands.']]);
};
let queue = Promise.resolve(), introSkip = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
const typeRun = cmd => queue = queue.then(async () => {
  const d = line([[PROMPT, 'p']]); const s = document.createElement('span'); d.appendChild(s); const c = document.createElement('span'); c.className = 'cur'; d.appendChild(c);
  if (still || introSkip) s.textContent = cmd; else for (const ch of cmd) { s.textContent += ch; await wait(introSkip ? 0 : 55); }
  c.remove(); if (!still && !introSkip) await wait(180); exec(cmd);
});
const runNow = cmd => { introSkip = true; queue = queue.then(() => { line([[PROMPT, 'p'], [cmd]]); exec(cmd); }); };
tform.addEventListener('submit', e => { e.preventDefault(); const v = tin.value; tin.value = ''; if (v.trim()) runNow(v); });
tin.addEventListener('keydown', e => { if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); tin.value = hist[hi]; e.preventDefault(); } else if (e.key === 'ArrowDown' && hist.length) { hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ''; e.preventDefault(); } });
$('#cmdBtns').innerHTML = ['help','whoami','skills --list','mission','projects','experience','certs','contact','kubectl get pods','sudo hire vaishno'].map(c => `<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('');
$('#cmdBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (b) runNow(b.dataset.c); });
line([['Welcome to vaishno-devops. Type ', 'd'], ['help', 'p'], [' to begin.', 'd']]);
const tio = new IntersectionObserver(es => { if (es[0].isIntersecting) { tio.disconnect(); ['whoami', 'skills --list', 'mission'].forEach(typeRun); } }, { threshold: .35 });
tio.observe($('.term'));

/* ================= CONTACT ================= */
$('#copyMail').addEventListener('click', async e => {
  const b = e.currentTarget, lbl = b.querySelector('span');
  try { await navigator.clipboard.writeText(LINKS.mail); lbl.textContent = 'Copied'; }
  catch (_) { const r = document.createRange(); r.selectNodeContents($('#email')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); lbl.textContent = 'Selected'; }
  setTimeout(() => { lbl.textContent = 'Copy'; }, 1800);
});

/* ================= GSAP MOTION ================= */

function startHero() {
  if (heroStarted) return; heroStarted = true;
  if (!G || still) return;
  const tl = G.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.who', { y: 20, opacity: 0, duration: .8 })
    .from('.h1 .w > span', { yPercent: 115, rotate: 4, duration: 1.1, stagger: .07 }, '-=.5')
    .from('.sub span', { y: 14, opacity: 0, duration: .6, stagger: .06 }, '-=.6')
    .from('.intro', { y: 18, opacity: 0, duration: .8 }, '-=.4')
    .from('.hero-btns .btn', { y: 18, opacity: 0, duration: .7, stagger: .1 }, '-=.5')
    .from('.hero-hud .hud', { x: 40, opacity: 0, duration: .9, stagger: .15 }, '-=.8')
    .from('.scroll-ind', { opacity: 0, duration: .8 }, '-=.4');
}
if (G && ST && !still) {
  $$('.rv').forEach(el => G.from(el, { y: 46, opacity: .12, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  G.fromTo('#tlLine', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 75%', end: 'bottom 55%', scrub: .4 } });
  G.to('.hero-in', { y: -90, opacity: .25, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.resp > div').forEach((d, k) => G.from(d, { y: 24, opacity: .15, duration: .7, delay: (k % 2) * .08, ease: 'power2.out', scrollTrigger: { trigger: d, start: 'top 92%', once: true } }));
  $$('.case .viz svg').forEach(s => G.fromTo(s, { scale: .9, rotateX: 14 }, { scale: 1, rotateX: 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'center center', scrub: true } }));
}

/* ================= 3D ENGINE ================= */
const T = window.THREE;
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (_) { return false; } })();
const sceneEls = ['#home', '#aboutCanvas', '#skillCanvas', '#globe'];
if (!T || !hasGL) { sceneEls.forEach(s => { const el = $(s); el && el.classList.add('nogl'); }); return; }

const scenes = [];
const vis = new IntersectionObserver(es => es.forEach(e => { const S = scenes.find(x => x.el === e.target); if (S) { S.visible = e.isIntersecting; S.dirty = true; } }), { rootMargin: '80px' });
function makeScene(el, { fov = 45 } = {}) {
  const renderer = new T.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  el.prepend(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(fov, 1, .1, 200);
  const S = { el, renderer, scene, camera, visible: false, dirty: true, update: null, onResize: null };
  S.resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); S.onResize && S.onResize(w, h); S.dirty = true; };
  new ResizeObserver(S.resize).observe(el);
  vis.observe(el); scenes.push(S);
  return S;
}
function attachDrag(el, cb) {
  let on = false, lx = 0, ly = 0;
  el.addEventListener('pointerdown', e => { on = true; lx = e.clientX; ly = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
  el.addEventListener('pointermove', e => { if (!on) return; cb(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
  const up = () => { on = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => on;
}
function labelSprite(text, { color = '#e8eef7', bg = 'rgba(8,13,26,.82)', border = 'rgba(148,163,184,.45)', h = .34, weight = 600, accent = null } = {}) {
  const fs = 48, pad = 28, c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${weight} ${fs}px "Space Grotesk", Inter, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + pad * 2 + (accent ? 34 : 0), ch = 88;
  c.width = w; c.height = ch;
  g.font = `${weight} ${fs}px "Space Grotesk", Inter, sans-serif`;
  const r = 44, x = 2, y = 2, ww = w - 4, hh = ch - 4;
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath();
  g.fillStyle = bg; g.fill(); g.lineWidth = 3; g.strokeStyle = border; g.stroke();
  if (accent) { g.fillStyle = accent; g.beginPath(); g.arc(pad + 8, ch / 2, 9, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, pad + (accent ? 34 : 0), ch / 2 + 2);
  const tex = new T.CanvasTexture(c); tex.anisotropy = 4; tex.minFilter = T.LinearFilter;
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(h * w / ch, h, 1); s.userData.base = s.scale.clone();
  return s;
}
function glowTexture(rgb) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${rgb},.9)`); gr.addColorStop(.35, `rgba(${rgb},.3)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
const add = T.AdditiveBlending;

/* ---------- HERO: cloud infrastructure environment ---------- */
function heroScene() {
  const el = $('#heroCanvas');
  const S = makeScene(el, { fov: 46 });
  const { scene, camera, renderer } = S;
  const shadows = !mobile;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
  scene.fog = new T.FogExp2(0x04060c, .042);
  const root = new T.Group(); scene.add(root);

  scene.add(new T.AmbientLight(0x8fb3ff, .35));
  const key = new T.DirectionalLight(0xffffff, .85); key.position.set(6, 12, 8);
  if (shadows) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); key.shadow.camera.updateProjectionMatrix(); }
  scene.add(key);
  const pc = new T.PointLight(0x22d3ee, 2.4, 16); pc.position.set(0, 3.2, 2); root.add(pc);
  const pv = new T.PointLight(0xa78bfa, 2, 16); pv.position.set(-5, 2, -3); root.add(pv);
  const po = new T.PointLight(0xfb923c, 1.2, 12); po.position.set(5, 1.5, -4); root.add(po);

  const grid = new T.GridHelper(90, 90, 0x22d3ee, 0x1e293b); grid.material.transparent = true; grid.material.opacity = .3; grid.position.y = -1.6; scene.add(grid);
  if (shadows) { const fl = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: .5 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.59; fl.receiveShadow = true; scene.add(fl); }

  const platMat = new T.MeshStandardMaterial({ color: 0x0c1630, metalness: .7, roughness: .35, emissive: 0x050c1c });
  const plat = (r, x, y, z, col = 0x22d3ee) => {
    const g = new T.Group(); g.position.set(x, y, z); g.userData.y = y; g.userData.ph = Math.random() * 6;
    const m = new T.Mesh(new T.CylinderGeometry(r, r * 1.04, .22, 6), platMat); m.castShadow = m.receiveShadow = shadows; g.add(m);
    g.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: col, transparent: true, opacity: .85 })));
    const ring = new T.Mesh(new T.RingGeometry(r * 1.06, r * 1.3, 6), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .14, side: T.DoubleSide, blending: add, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -.14; g.add(ring);
    root.add(g); return g;
  };
  const center = plat(2.1, 0, 0, 0);
  const left = plat(1.5, -4, .7, -2.3, 0xa78bfa);
  const right = plat(1.5, 4.1, -.1, -1.4);
  const back = plat(1.3, .9, 1.3, -5.4, 0x3b82f6);
  const plats = [center, left, right, back];

  const boxGeo = new T.BoxGeometry(.44, .44, .44), boxEdge = new T.EdgesGeometry(boxGeo);
  const edgeMat = new T.LineBasicMaterial({ color: 0x9ae6ff, transparent: true, opacity: .55 });
  const cMats = [0x3b82f6, 0x22d3ee, 0xa78bfa].map(c => new T.MeshStandardMaterial({ color: c, metalness: .35, roughness: .35, emissive: c, emissiveIntensity: .22 }));
  const boxes = [];
  const containers = (p, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const b = new T.Mesh(boxGeo, cMats[(i + j) % 3]); b.position.set((i - (n - 1) / 2) * .62, .36, (j - (n - 1) / 2) * .62); b.castShadow = shadows; b.add(new T.LineSegments(boxEdge, edgeMat)); b.userData.ph = Math.random() * 6; p.add(b); boxes.push(b); } };
  containers(left, 3); containers(right, 3); containers(back, 2);

  // Kubernetes control plane wheel
  const wm = new T.MeshStandardMaterial({ color: 0x3b82f6, metalness: .5, roughness: .25, emissive: 0x1d4ed8, emissiveIntensity: .55 });
  const wheel = new T.Group(); wheel.position.y = 1.7;
  const torus = new T.Mesh(new T.TorusGeometry(.95, .075, 14, 56), wm); torus.castShadow = shadows; wheel.add(torus);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const sp = new T.Mesh(new T.CylinderGeometry(.04, .04, .95, 8), wm); sp.position.set(Math.cos(a) * .47, Math.sin(a) * .47, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); const kb = new T.Mesh(new T.SphereGeometry(.1, 14, 14), wm); kb.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0); wheel.add(kb); }
  const hub = new T.Mesh(new T.CylinderGeometry(.22, .22, .14, 7), wm); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  center.add(wheel);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('34,211,238'), blending: add, depthWrite: false, transparent: true, opacity: .55 })); halo.scale.set(5, 5, 1); halo.position.y = 1.7; center.add(halo);
  const pods = [];
  for (let k = 0; k < 6; k++) { const p = new T.Mesh(new T.BoxGeometry(.26, .26, .26), cMats[k % 3]); p.add(new T.LineSegments(new T.EdgesGeometry(p.geometry), edgeMat)); p.castShadow = shadows; p.userData.a = k / 6 * Math.PI * 2; center.add(p); pods.push(p); }

  // server racks
  const rackMat = new T.MeshStandardMaterial({ color: 0x0a1222, metalness: .85, roughness: .3 });
  const ledMats = [0x22d3ee, 0xa78bfa, 0x34d399].map(c => new T.MeshBasicMaterial({ color: c }));
  const leds = [];
  const rack = (x, z, h, ry) => {
    const g = new T.Group(); g.position.set(x, -1.6 + h / 2, z); g.rotation.y = ry;
    const body = new T.Mesh(new T.BoxGeometry(1.05, h, 1), rackMat); body.castShadow = shadows; g.add(body);
    g.add(new T.LineSegments(new T.EdgesGeometry(body.geometry), new T.LineBasicMaterial({ color: 0x334155 })));
    const n = Math.floor(h / .3);
    for (let i = 0; i < n; i++) {
      const yy = -h / 2 + .22 + i * .3;
      const slot = new T.Mesh(new T.BoxGeometry(.86, .2, .02), new T.MeshStandardMaterial({ color: 0x111b30, metalness: .6, roughness: .4 })); slot.position.set(0, yy, .51); g.add(slot);
      for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.BoxGeometry(.06, .06, .02), ledMats[(i + k) % 3]); l.position.set(.22 + k * .1, yy, .53); g.add(l); leds.push(l); }
    }
    root.add(g); return g;
  };
  const r1 = rack(-6.2, .6, 2.8, .45), r2 = rack(6.8, -3.6, 3.2, -.5), r3 = rack(-2.4, -7, 2.4, .1);

  // network lines with data packets
  const P = (g, dy = .3) => g.position.clone().add(new T.Vector3(0, dy, 0));
  const pairs = [[P(center), P(left)], [P(center), P(right)], [P(center), P(back)], [P(left), P(r1, 1.5)], [P(right), P(r2, 1.7)], [P(back), P(r3, 1.3)], [P(back), P(right)]];
  const pktGeo = new T.SphereGeometry(.06, 10, 10);
  const pktMats = [new T.MeshBasicMaterial({ color: 0x67e8f9 }), new T.MeshBasicMaterial({ color: 0xc4b5fd }), new T.MeshBasicMaterial({ color: 0xfdba74 })];
  const pkts = [];
  pairs.forEach(([a, b], i) => {
    const mid = a.clone().add(b).multiplyScalar(.5); mid.y += 1.9;
    const cv = new T.QuadraticBezierCurve3(a, mid, b);
    root.add(new T.Line(new T.BufferGeometry().setFromPoints(cv.getPoints(56)), new T.LineBasicMaterial({ color: i % 2 ? 0xa78bfa : 0x22d3ee, transparent: true, opacity: .5, blending: add })));
    for (let k = 0; k < 3; k++) { const m = new T.Mesh(pktGeo, pktMats[(i + k) % 3]); m.userData = { cv, t: k / 3, s: .16 + Math.random() * .12 }; root.add(m); pkts.push(m); }
  });

  // rotating technology objects
  const objs = [];
  const ico = new T.Mesh(new T.IcosahedronGeometry(.55, 0), new T.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: .8 })); ico.position.set(-2.4, 3.4, -1.2); root.add(ico); objs.push(ico);
  const oct = new T.Mesh(new T.OctahedronGeometry(.5, 0), new T.MeshStandardMaterial({ color: 0xa78bfa, metalness: .4, roughness: .2, emissive: 0x6d28d9, emissiveIntensity: .45, flatShading: true })); oct.position.set(2.9, 3.6, -2.8); root.add(oct); objs.push(oct);
  const knot = new T.Mesh(new T.TorusKnotGeometry(.32, .08, 80, 10), new T.MeshStandardMaterial({ color: 0xfb923c, metalness: .5, roughness: .25, emissive: 0xc2410c, emissiveIntensity: .35 })); knot.position.set(5.6, 2.6, .4); root.add(knot); objs.push(knot);

  // floating terminal windows
  const termTex = (title, rows) => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d');
    g.fillStyle = 'rgba(6,11,24,.9)'; g.strokeStyle = 'rgba(34,211,238,.7)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(24, 2); g.arcTo(638, 2, 638, 358, 22); g.arcTo(638, 358, 2, 358, 22); g.arcTo(2, 358, 2, 2, 22); g.arcTo(2, 2, 638, 2, 22); g.closePath(); g.fill(); g.stroke();
    ['#f87171', '#fbbf24', '#34d399'].forEach((col, k) => { g.fillStyle = col; g.beginPath(); g.arc(34 + k * 26, 30, 8, 0, 7); g.fill(); });
    g.font = '500 26px "JetBrains Mono", monospace'; g.fillStyle = '#22d3ee'; g.fillText(title, 28, 92);
    rows.forEach(([t, col], k) => { g.fillStyle = col || '#cbd5e1'; g.fillText(t, 28, 140 + k * 44); });
    const tx = new T.CanvasTexture(c); tx.anisotropy = 4; return tx;
  };
  const tw = (tex, x, y, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(2.6, 1.46), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.y = y; m.userData.ph = Math.random() * 6; root.add(m); return m; };
  const terms = [
    tw(termTex('$ kubectl get pods -n prod', [['api-6f9c    Running', '#34d399'], ['web-58d2    Running', '#34d399'], ['worker-77b  Running', '#34d399'], ['4/4 nodes Ready', '#94a3b8']]), -4.6, 3.1, .4, .42),
    tw(termTex('$ argocd app list', [['platform   Synced', '#34d399'], ['health     Healthy', '#34d399'], ['istio      mTLS STRICT', '#c4b5fd'], ['terraform  no changes', '#94a3b8']]), 5.1, 3.9, -3.4, -.45)
  ];

  // particles
  const N = mobile ? 260 : 700, pp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - .5) * 40; pp[i * 3 + 1] = -1.5 + Math.random() * 12; pp[i * 3 + 2] = -22 + Math.random() * 30; }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const pts = new T.Points(pg, new T.PointsMaterial({ color: 0x7dd3fc, size: .05, transparent: true, opacity: .75, blending: add, depthWrite: false })); scene.add(pts);

  const base = { pos: new T.Vector3(), look: new T.Vector3() }, cur = new T.Vector3();
  S.onResize = (w, h) => {
    const a = w / h;
    if (a > 1.15) { root.position.set(3.4, 0, 0); base.pos.set(0, 3.6, 14); base.look.set(.8, .9, 0); }
    else if (a > .8) { root.position.set(1.2, .4, 0); base.pos.set(0, 4.2, 16.5); base.look.set(.6, 1.2, 0); }
    else { root.position.set(0, 1.6, 0); base.pos.set(0, 5.4, 21); base.look.set(0, 2.4, 0); }
    if (!cur.lengthSq()) cur.copy(base.pos);
  };
  let blink = 0;
  S.update = (dt, t) => {
    const sp = Math.min(1, scrollY / Math.max(1, innerHeight));
    plats.forEach(g => { g.position.y = g.userData.y + Math.sin(t * .8 + g.userData.ph) * .12; });
    boxes.forEach(b => { b.position.y = .36 + Math.abs(Math.sin(t * 1.4 + b.userData.ph)) * .1; b.rotation.y = Math.sin(t * .6 + b.userData.ph) * .15; });
    wheel.rotation.z -= dt * .6; wheel.rotation.y = Math.sin(t * .4) * .5;
    pods.forEach(p => { const a = p.userData.a + t * .5; p.position.set(Math.cos(a) * 1.65, .55 + Math.sin(t * 2 + p.userData.a) * .08, Math.sin(a) * 1.65); p.rotation.y = -a; });
    pkts.forEach(m => { const u = m.userData; u.t = (u.t + dt * u.s) % 1; u.cv.getPoint(u.t, m.position); });
    objs.forEach((o, k) => { o.rotation.x += dt * (.3 + k * .1); o.rotation.y += dt * (.4 + k * .1); o.position.y += Math.sin(t * 1.1 + k) * .002; });
    terms.forEach(m => { m.position.y = m.userData.y + Math.sin(t * .9 + m.userData.ph) * .15; });
    blink += dt; if (blink > .14) { blink = 0; for (let k = 0; k < 6; k++) { const l = leds[(Math.random() * leds.length) | 0]; l.visible = !l.visible; } }
    const arr = pg.attributes.position.array; for (let i = 1; i < arr.length; i += 3) { arr[i] += dt * .25; if (arr[i] > 10.5) arr[i] = -1.5; } pg.attributes.position.needsUpdate = true;
    root.rotation.y = Math.sin(t * .12) * .12 + mouse.x * .12;
    const tx = base.pos.x + mouse.x * 1.3, ty = base.pos.y - mouse.y * .7 + sp * 3, tz = base.pos.z - sp * 2;
    cur.x += (tx - cur.x) * .05; cur.y += (ty - cur.y) * .05; cur.z += (tz - cur.z) * .05;
    camera.position.copy(cur); camera.lookAt(base.look);
  };
  S.resize();
}

/* ---------- ABOUT: floating server rack ---------- */
function aboutScene() {
  const el = $('#aboutCanvas');
  const S = makeScene(el, { fov: 38 });
  const { scene, camera } = S;
  const g = new T.Group(); scene.add(g);
  scene.add(new T.AmbientLight(0x9fb7ff, .45));
  const l1 = new T.PointLight(0x22d3ee, 2.5, 20); l1.position.set(-3, 3, 4); scene.add(l1);
  const l2 = new T.PointLight(0xa78bfa, 2.2, 20); l2.position.set(3.5, -1, -2); scene.add(l2);
  const d = new T.DirectionalLight(0xffffff, .6); d.position.set(2, 5, 6); scene.add(d);
  const body = new T.Mesh(new T.BoxGeometry(1.8, 3.4, 1.5), new T.MeshStandardMaterial({ color: 0x0b1324, metalness: .85, roughness: .28 })); g.add(body);
  g.add(new T.LineSegments(new T.EdgesGeometry(body.geometry), new T.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .6 })));
  const mats = [0x22d3ee, 0xa78bfa, 0x34d399, 0xfb923c].map(c => new T.MeshBasicMaterial({ color: c }));
  const leds = [];
  for (let i = 0; i < 9; i++) {
    const y = -1.45 + i * .36;
    const slot = new T.Mesh(new T.BoxGeometry(1.5, .26, .04), new T.MeshStandardMaterial({ color: 0x131e36, metalness: .6, roughness: .35 })); slot.position.set(0, y, .76); g.add(slot);
    const bar = new T.Mesh(new T.BoxGeometry(.6, .05, .02), mats[i % 2]); bar.position.set(-.3, y, .79); bar.scale.x = .3 + Math.random() * .7; g.add(bar); leds.push(bar);
    for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.BoxGeometry(.07, .07, .02), mats[(i + k) % 4]); l.position.set(.38 + k * .12, y, .79); g.add(l); leds.push(l); }
  }
  const base = new T.Mesh(new T.CylinderGeometry(1.7, 1.8, .16, 6), new T.MeshStandardMaterial({ color: 0x0c1630, metalness: .7, roughness: .35 })); base.position.y = -1.85; g.add(base);
  const baseEdge = new T.LineSegments(new T.EdgesGeometry(base.geometry), new T.LineBasicMaterial({ color: 0xa78bfa })); baseEdge.position.copy(base.position); g.add(baseEdge);
  const rings = [], sats = [];
  [[2.3, .35, 0x22d3ee], [2.75, -.5, 0xa78bfa]].forEach(([r, tilt, col], k) => {
    const rg = new T.Group(); rg.rotation.x = Math.PI / 2 + tilt; rg.rotation.y = k ? .4 : -.3;
    rg.add(new T.Mesh(new T.TorusGeometry(r, .012, 8, 160), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, blending: add })));
    for (let j = 0; j < 3; j++) { const s = new T.Mesh(new T.SphereGeometry(.07, 12, 12), new T.MeshBasicMaterial({ color: col })); s.userData = { r, a: j / 3 * Math.PI * 2, sp: k ? -.5 : .7 }; rg.add(s); sats.push(s); }
    scene.add(rg); rings.push(rg);
  });
  const glowS = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('59,130,246'), blending: add, transparent: true, depthWrite: false, opacity: .5 })); glowS.scale.set(8, 8, 1); glowS.position.z = -2; scene.add(glowS);
  let ry = -.5, rx = .12, spin = 0;
  const dragging = attachDrag(el, (dx, dy) => { ry += dx * .01; spin = dx * .002; rx = Math.max(-.6, Math.min(.6, rx + dy * .006)); S.dirty = true; });
  S.onResize = (w, h) => { camera.position.set(0, .3, w / h < 1 ? 11 : 9.5); camera.lookAt(0, 0, 0); };
  let bt = 0;
  S.update = (dt, t) => {
    if (!dragging()) { ry += dt * .35 + spin; spin *= .94; }
    g.rotation.set(rx, ry, 0); g.position.y = Math.sin(t * .9) * .12;
    sats.forEach(s => { const u = s.userData; u.a += dt * u.sp; s.position.set(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, 0); });
    bt += dt; if (bt > .18) { bt = 0; for (let k = 0; k < 4; k++) { const l = leds[(Math.random() * leds.length) | 0]; if (l.geometry.parameters.width > .1) l.scale.x = .2 + Math.random() * .8; else l.visible = !l.visible; } }
  };
  S.resize();
}

/* ---------- SKILLS: interactive universe ---------- */
function skillScene() {
  const el = $('#skillCanvas');
  const S = makeScene(el, { fov: 44 });
  const { scene, camera } = S;
  const world = new T.Group(); scene.add(world);
  scene.add(new T.AmbientLight(0xffffff, .5));
  const pl = new T.PointLight(0xffffff, 1.2, 30); pl.position.set(0, 4, 8); scene.add(pl);
  const core = new T.Mesh(new T.IcosahedronGeometry(.7, 1), new T.MeshStandardMaterial({ color: 0x1e3a8a, emissive: 0x1d4ed8, emissiveIntensity: .5, metalness: .4, roughness: .3, flatShading: true }));
  const coreW = new T.Mesh(new T.IcosahedronGeometry(.78, 1), new T.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: .6 }));
  world.add(core, coreW);
  const cg = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('59,130,246'), blending: add, transparent: true, depthWrite: false, opacity: .8 })); cg.scale.set(4.5, 4.5, 1); world.add(cg);
  const nodes = [], labels = [], hubs = [];
  const R = 4.1, n = UNIVERSE.length;
  const linePts = [];
  UNIVERSE.forEach((c, k) => {
    const a = k / n * Math.PI * 2, hp = new T.Vector3(Math.cos(a) * R, Math.sin(k * 1.7) * 1.1, Math.sin(a) * R);
    const col = new T.Color(c.color);
    const hub = new T.Mesh(new T.SphereGeometry(.34, 24, 24), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .55, metalness: .3, roughness: .25 }));
    hub.position.copy(hp); world.add(hub); hubs.push({ hub, k, a });
    const hg = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(`${(c.color >> 16) & 255},${(c.color >> 8) & 255},${c.color & 255}`), blending: add, transparent: true, depthWrite: false, opacity: .7 })); hg.scale.set(2, 2, 1); hg.position.copy(hp); world.add(hg);
    const hl = labelSprite(c.cat, { h: .38, weight: 700, border: hex(c.color), bg: 'rgba(4,6,12,.86)' }); hl.position.copy(hp).add(new T.Vector3(0, .62, 0)); world.add(hl); labels.push({ s: hl, hub: true });
    linePts.push(0, 0, 0, hp.x, hp.y, hp.z);
    const m = c.techs.length;
    c.techs.forEach(([name], j) => {
      const phi = Math.acos(1 - 2 * (j + .5) / m), th = Math.PI * (1 + Math.sqrt(5)) * j + k;
      const rr = m === 1 ? 0 : 1.35;
      const off = m === 1 ? new T.Vector3(0, -1.1, 0) : new T.Vector3(Math.cos(th) * Math.sin(phi) * rr, Math.cos(phi) * rr, Math.sin(th) * Math.sin(phi) * rr);
      const p = hp.clone().add(off);
      const dot = new T.Mesh(new T.SphereGeometry(.1, 14, 14), new T.MeshBasicMaterial({ color: col })); dot.position.copy(p); world.add(dot);
      const lb = labelSprite(name, { h: .28, accent: hex(c.color) }); lb.position.copy(p).add(new T.Vector3(0, .28, 0)); lb.userData.name = name; world.add(lb);
      labels.push({ s: lb, name }); nodes.push({ dot, lb, name, k });
      linePts.push(hp.x, hp.y, hp.z, p.x, p.y, p.z);
    });
  });
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(linePts, 3));
  world.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: .45 })));
  // pulses from core to hubs
  const pulses = hubs.map(h => { const m = new T.Mesh(new T.SphereGeometry(.06, 10, 10), new T.MeshBasicMaterial({ color: 0x67e8f9 })); m.userData = { to: h.hub.position, t: Math.random() }; world.add(m); return m; });
  // star dust
  const N = mobile ? 200 : 450, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const v = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(8 + Math.random() * 10); sp.set([v.x, v.y, v.z], i * 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0x94a3b8, size: .05, transparent: true, opacity: .6 })));

  let ry = .3, rx = .25, target = null, spin = 0, hoverName = null;
  const dragging = attachDrag(el, (dx, dy) => { ry += dx * .007; spin = dx * .0012; rx = Math.max(-.7, Math.min(.8, rx + dy * .005)); target = null; S.dirty = true; });
  const ray = new T.Raycaster(), ptr = new T.Vector2();
  const pick = e => { const r = el.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); const hits = ray.intersectObjects(nodes.map(x => x.lb).concat(nodes.map(x => x.dot))); if (!hits.length) return null; const o = hits[0].object; const nd = nodes.find(x => x.lb === o || x.dot === o); return nd ? nd.name : null; };
  el.addEventListener('pointermove', e => { if (dragging()) return; const nm = pick(e); el.style.cursor = nm ? 'pointer' : ''; if (nm && nm !== hoverName) { hoverName = nm; selectTech(nm, true); S.dirty = true; } });
  el.addEventListener('click', e => { const nm = pick(e); if (nm) { selectTech(nm, true); focus(nm); } });
  function focus(name) { const nd = nodes.find(x => x.name === name); if (!nd) return; hoverName = name; const h = hubs[nd.k]; target = Math.PI / 2 - h.a; let d = target - ry; d = Math.atan2(Math.sin(d), Math.cos(d)); target = ry + d; S.dirty = true; }
  universeApi = { focus };
  S.onResize = (w, h) => { const a = w / h; camera.position.set(0, 2.2, a < .9 ? 16 : a < 1.3 ? 13.5 : 12); camera.lookAt(0, 0, 0); };
  const wp = new T.Vector3();
  S.update = (dt, t) => {
    if (target !== null) { ry += (target - ry) * .06; if (Math.abs(target - ry) < .002) target = null; }
    else if (!dragging()) { ry += dt * .08 + spin; spin *= .95; }
    world.rotation.set(rx, ry, 0);
    core.rotation.y += dt * .3; coreW.rotation.y -= dt * .2; coreW.rotation.x += dt * .1;
    pulses.forEach(p => { const u = p.userData; u.t = (u.t + dt * .35) % 1; p.position.copy(u.to).multiplyScalar(u.t); });
    labels.forEach(L => { L.s.getWorldPosition(wp); const d = Math.max(0, Math.min(1, (wp.z + 6) / 12)); const on = L.name && L.name === curTech; L.s.material.opacity = on ? 1 : .22 + .78 * d; const k = (on ? 1.35 : .82 + .3 * d); L.s.scale.set(L.s.userData.base.x * k, L.s.userData.base.y * k, 1); });
    nodes.forEach(nd => { const on = nd.name === curTech; nd.dot.scale.setScalar(on ? 1.9 + Math.sin(t * 5) * .3 : 1); });
  };
  S.resize();
}

/* ---------- CONTACT: network globe ---------- */
function globeScene() {
  const el = $('#globe');
  const S = makeScene(el, { fov: 40 });
  const { scene, camera } = S;
  const g = new T.Group(); scene.add(g);
  const R = 2;
  g.add(new T.Mesh(new T.SphereGeometry(R * .985, 48, 48), new T.MeshBasicMaterial({ color: 0x050b18 })));
  const N = mobile ? 1100 : 2200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i; pos.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.add(new T.Points(pg, new T.PointsMaterial({ color: 0x38bdf8, size: .028, transparent: true, opacity: .8 })));
  const atm = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('34,211,238'), blending: add, transparent: true, depthWrite: false, opacity: .45 })); atm.scale.set(7.2, 7.2, 1); scene.add(atm);
  const ll = (lat, lon, r = R) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new T.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); };
  const home = ll(17.385, 78.4867);
  const beacon = new T.Mesh(new T.SphereGeometry(.07, 16, 16), new T.MeshBasicMaterial({ color: 0xfb923c })); beacon.position.copy(home); g.add(beacon);
  const ringM = new T.Mesh(new T.RingGeometry(.09, .13, 32), new T.MeshBasicMaterial({ color: 0xfb923c, transparent: true, side: T.DoubleSide, blending: add })); ringM.position.copy(home.clone().multiplyScalar(1.005)); ringM.lookAt(home.clone().multiplyScalar(2)); g.add(ringM);
  const dests = [[51.5, -.1], [40.7, -74], [1.35, 103.8], [-33.9, 151.2], [35.7, 139.7], [50.1, 8.7], [25.2, 55.3], [37.8, -122.4], [-23.5, -46.6], [19.1, 72.9]];
  const arcs = [];
  dests.forEach(([la, lo], i) => {
    const b = ll(la, lo), mid = home.clone().add(b).multiplyScalar(.5); const dist = home.distanceTo(b); mid.normalize().multiplyScalar(R + dist * .45);
    const cv = new T.QuadraticBezierCurve3(home, mid, b);
    g.add(new T.Line(new T.BufferGeometry().setFromPoints(cv.getPoints(64)), new T.LineBasicMaterial({ color: i % 2 ? 0xa78bfa : 0x22d3ee, transparent: true, opacity: .55, blending: add })));
    const dot = new T.Mesh(new T.SphereGeometry(.035, 10, 10), new T.MeshBasicMaterial({ color: 0x22d3ee })); dot.position.copy(b); g.add(dot);
    const pk = new T.Mesh(new T.SphereGeometry(.045, 10, 10), new T.MeshBasicMaterial({ color: 0xfdba74 })); pk.userData = { cv, t: i / dests.length }; g.add(pk); arcs.push(pk);
  });
  const orbit = new T.Mesh(new T.TorusGeometry(2.75, .008, 8, 200), new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .35 })); orbit.rotation.x = Math.PI / 2.3; scene.add(orbit);
  const sat = new T.Mesh(new T.BoxGeometry(.12, .12, .12), new T.MeshBasicMaterial({ color: 0xa78bfa })); scene.add(sat);
  let ry = -1.9, rx = .35, spin = 0;
  const dragging = attachDrag(el, (dx, dy) => { ry += dx * .008; spin = dx * .0015; rx = Math.max(-.8, Math.min(.8, rx + dy * .005)); S.dirty = true; });
  S.onResize = () => { camera.position.set(0, 0, 8.2); camera.lookAt(0, 0, 0); };
  S.update = (dt, t) => {
    if (!dragging()) { ry += dt * .12 + spin; spin *= .95; }
    g.rotation.set(rx, ry, 0);
    arcs.forEach(p => { const u = p.userData; u.t = (u.t + dt * .25) % 1; u.cv.getPoint(u.t, p.position); });
    const s = 1 + (t * 1.2 % 1) * 1.8; ringM.scale.set(s, s, s); ringM.material.opacity = 1 - (t * 1.2 % 1);
    const a = t * .5; sat.position.set(Math.cos(a) * 2.75, Math.sin(a) * 2.75 * Math.cos(Math.PI / 2.3), Math.sin(a) * 2.75 * Math.sin(Math.PI / 2.3)); sat.rotation.y += dt;
  };
  S.resize();
}

const build = (fn, sel) => { try { fn(); } catch (err) { const el = $(sel); if (el) { el.classList.add('nogl'); const c = el.querySelector('canvas'); c && c.remove(); } if (window.console) console.warn('3D scene fallback', sel, err); } };
const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
build(heroScene, '#home');
build(aboutScene, '#aboutCanvas');
build(globeScene, '#globe');
fontsReady.then(() => build(skillScene, '#skillCanvas'));

let last = performance.now(), time = 0;
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (document.hidden) return;
  if (!still) time += dt;
  for (const S of scenes) {
    if (!S.visible) continue;
    if (still && !S.dirty) continue;
    if (S.update) S.update(still ? 0 : dt, time);
    S.renderer.render(S.scene, S.camera);
    S.dirty = false;
  }
};
requestAnimationFrame(frame);
})();
