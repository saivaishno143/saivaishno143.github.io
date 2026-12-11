// Every fact here comes from Allada Vaishno's resume.
// CI is shown as GitHub Actions at Vaishno's request.

export const profile = {
  name: 'Allada Vaishno',
  initials: 'AV',
  role: 'DevOps Engineer',
  location: 'Hyderabad, Telangana, India',
  email: 'vaishnoalladacloud@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vaishno-allada-13571323b',
  github: 'https://github.com/saivaishno143',
  githubHandle: 'saivaishno143',
  heading: 'ENGINEERING THE FUTURE OF CLOUD INFRASTRUCTURE',
  subtitle: 'DevOps Engineer | Cloud Infrastructure | CI/CD Automation | Kubernetes | Docker',
  intro:
    'I build cloud platforms that run themselves: infrastructure written as code, pipelines that test and scan every change, and Kubernetes delivery that stays in sync through GitOps. My drive is simple. Every release should be scalable, secure, automated and boringly reliable.',
  closing: "LET'S BUILD SOMETHING SCALABLE, AUTOMATED AND EXTRAORDINARY.",
  stats: [
    { value: 2.5, suffix: '+', label: 'Years in DevOps', decimals: 1 },
    { value: 27, suffix: '', label: 'Tools in my stack', decimals: 0 },
    { value: 2, suffix: '', label: 'Platform projects', decimals: 0 },
    { value: 2, suffix: '', label: 'Certifications', decimals: 0 },
  ],
}

export const about = {
  summary:
    'Results-driven DevOps Engineer with 2 years 7 months of hands-on experience automating cloud infrastructure, CI/CD pipelines and Kubernetes-based application delivery on AWS. I work across Terraform, Docker, Amazon EKS, Helm, ArgoCD and Istio, with observability through Prometheus, Grafana, CloudWatch and ELK.',
  pillars: [
    {
      key: 'philosophy',
      title: 'Engineering philosophy',
      text: 'If it is not in Git, it does not exist. Infrastructure, pipelines and deployments are versioned, reviewed and repeatable, so every environment can be rebuilt the same way.',
    },
    {
      key: 'automation',
      title: 'Automation first',
      text: 'Anything done twice gets automated: Terraform for AWS, GitHub Actions for build and scan, ArgoCD for delivery, and Bash scripts that remove stale resources to cut cost.',
    },
    {
      key: 'mindset',
      title: 'Problem-solving mindset',
      text: 'I lead troubleshooting of failed deployments, pod scheduling issues and container errors through root cause analysis, then fix the cause, not just the symptom.',
    },
    {
      key: 'reliability',
      title: 'Scale and reliability',
      text: 'Multi-region delivery with CloudFront and Route 53 latency routing, zero-trust Istio mTLS, least-privilege IAM, and monitoring that catches problems before users do.',
    },
  ],
}

export type Skill = { name: string; desc: string; core?: boolean }
export type SkillGroup = { id: string; title: string; color: string; skills: Skill[] }

export const skillGroups: SkillGroup[] = [
  {
    id: 'cloud',
    title: 'Cloud Platform: AWS',
    color: '#22d3ee',
    skills: [
      { name: 'Amazon EKS', desc: 'Runs production workloads, including planned cluster version upgrades.', core: true },
      { name: 'EC2 and Auto Scaling', desc: 'Compute that scales with demand.' },
      { name: 'VPC', desc: 'Subnets, route tables, NAT and internet gateways for secure networks.', core: true },
      { name: 'IAM', desc: 'Roles and policies that enforce least-privilege access.', core: true },
      { name: 'S3', desc: 'Object storage for artifacts and state.' },
      { name: 'ECR', desc: 'Private registry for scanned container images.' },
      { name: 'Route 53', desc: 'Global and latency-based routing for multi-region deployments.', core: true },
      { name: 'CloudFront', desc: 'CDN for low-latency content delivery.' },
      { name: 'Application Load Balancer', desc: 'Routes traffic to services across zones.' },
      { name: 'CloudWatch', desc: 'Metrics, logs and alarms for AWS resources.' },
    ],
  },
  {
    id: 'containers',
    title: 'Containers and Orchestration',
    color: '#3b82f6',
    skills: [
      { name: 'Docker', desc: 'Containerizes applications into consistent, portable images.', core: true },
      { name: 'Kubernetes', desc: 'Deployments, Services, Ingress, ConfigMaps, Secrets, StatefulSets, PV and PVC, RBAC, HPA, probes and rolling updates.', core: true },
      { name: 'Helm', desc: 'Packages releases as charts that are repeatable and rollback-ready.', core: true },
      { name: 'Istio', desc: 'Service mesh with zero-trust mTLS and fine-grained access controls.', core: true },
    ],
  },
  {
    id: 'cicd',
    title: 'CI/CD and GitOps',
    color: '#a855f7',
    skills: [
      { name: 'GitHub Actions', desc: 'Secure CI pipelines with secrets management and least-privilege access.', core: true },
      { name: 'ArgoCD', desc: 'GitOps continuous delivery that keeps every environment in sync.', core: true },
      { name: 'Git and GitHub', desc: 'Version control for code, infrastructure and pipelines.' },
      { name: 'SonarQube', desc: 'Static code analysis that gates code quality.' },
      { name: 'Trivy', desc: 'Container image vulnerability scanning in the pipeline.' },
    ],
  },
  {
    id: 'iac',
    title: 'Infrastructure as Code',
    color: '#fb923c',
    skills: [
      { name: 'Terraform', desc: 'Provisions AWS and EKS as version-controlled, repeatable code across dev and prod.', core: true },
    ],
  },
  {
    id: 'observe',
    title: 'Monitoring and Observability',
    color: '#34d399',
    skills: [
      { name: 'Prometheus', desc: 'Collects metrics from clusters and applications.', core: true },
      { name: 'Grafana', desc: 'Dashboards for pipeline health and application performance.', core: true },
      { name: 'ELK Stack', desc: 'Elasticsearch, Logstash and Kibana for centralized logs.' },
      { name: 'Fluent Bit', desc: 'Lightweight log shipping from Kubernetes.' },
    ],
  },
  {
    id: 'linux',
    title: 'Linux and Scripting',
    color: '#f472b6',
    skills: [
      { name: 'Linux', desc: 'Ubuntu and Amazon Linux administration.', core: true },
      { name: 'Bash', desc: 'Automation scripts, including cost optimization that removes unused AWS resources.', core: true },
      { name: 'Networking and DNS', desc: 'Security groups, load balancing, multi-region routing and DNS.' },
    ],
  },
]

export type Stage = { id: string; title: string; tool: string; desc: string; log: string }

export const pipeline: Stage[] = [
  { id: 'dev', title: 'Developer', tool: 'git commit', desc: 'A change is committed and pushed. Everything, including infrastructure, starts as code.', log: 'commit pushed to feature branch' },
  { id: 'repo', title: 'Git Repository', tool: 'GitHub', desc: 'Pull requests are reviewed and merged. The repository is the single source of truth.', log: 'PR merged into main' },
  { id: 'build', title: 'Build', tool: 'GitHub Actions', desc: 'A secure pipeline builds the app with managed secrets and least-privilege access.', log: 'build succeeded' },
  { id: 'test', title: 'Test', tool: 'SonarQube + Trivy', desc: 'Static code analysis and container vulnerability scanning gate every release.', log: 'quality gate passed, 0 critical CVEs' },
  { id: 'image', title: 'Docker Image', tool: 'Docker', desc: 'The application is packaged into a consistent, portable container image.', log: 'image built and tagged' },
  { id: 'registry', title: 'Container Registry', tool: 'Amazon ECR', desc: 'Scanned images are pushed to a private registry, ready to deploy.', log: 'image pushed to ECR' },
  { id: 'deploy', title: 'Kubernetes Deployment', tool: 'ArgoCD + Helm on EKS', desc: 'ArgoCD syncs Helm releases to Amazon EKS with rolling updates and Istio mTLS.', log: 'ArgoCD sync healthy, rollout complete' },
  { id: 'monitor', title: 'Monitoring', tool: 'Prometheus + Grafana + ELK', desc: 'Metrics, dashboards and centralized logs watch the release in production.', log: 'all targets up, dashboards green' },
]

export type Project = {
  id: string
  title: string
  tagline: string
  problem: string
  solution: string
  architecture: string[]
  tech: string[]
  achievements: string[]
}

export const projects: Project[] = [
  {
    id: 'gitops',
    title: 'Production-Ready GitOps Platform on Amazon EKS',
    tagline: 'From Terraform to a self-syncing, fully observed Kubernetes platform.',
    problem: 'Build a scalable, version-controlled platform foundation where every environment stays in sync and every release is consistent, repeatable and rollback-ready.',
    solution: 'Terraform provisions AWS and an Amazon EKS cluster. GitHub Actions handles continuous integration, and ArgoCD delivers Docker images packaged as Helm charts through GitOps.',
    architecture: ['Terraform', 'AWS + EKS', 'GitHub Actions', 'Docker + Helm', 'ArgoCD', 'Prometheus + Grafana', 'Fluent Bit + CloudWatch'],
    tech: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Helm', 'GitHub Actions', 'ArgoCD', 'Prometheus', 'Grafana', 'Fluent Bit', 'CloudWatch'],
    achievements: [
      'Provisioned AWS infrastructure and an Amazon EKS cluster with Terraform',
      'Automated and synchronized Kubernetes deployments across environments with ArgoCD',
      'Consistent, repeatable, rollback-ready releases with Docker and Helm',
      'End-to-end monitoring and centralized logging with Prometheus, Grafana, Fluent Bit and CloudWatch',
    ],
  },
  {
    id: 'cicd',
    title: 'Enterprise CI/CD Pipeline with Kubernetes',
    tagline: 'A secure delivery pipeline with quality and security gates built in.',
    problem: 'Strengthen code quality and container security in the delivery pipeline, and keep pipeline health and application performance visible.',
    solution: 'A GitHub Actions pipeline runs SonarQube static analysis and Trivy image scanning, then deploys containerized workloads to Kubernetes with Helm on Terraform-built AWS infrastructure.',
    architecture: ['GitHub Actions', 'SonarQube', 'Trivy', 'Docker', 'Terraform on AWS', 'Helm to Kubernetes', 'Prometheus + Grafana + ELK'],
    tech: ['GitHub Actions', 'Docker', 'Kubernetes', 'Helm', 'Terraform', 'SonarQube', 'Trivy', 'AWS', 'Prometheus', 'Grafana', 'ELK Stack'],
    achievements: [
      'Static code analysis with SonarQube in every pipeline run',
      'Container image vulnerability scanning with Trivy',
      'Supporting AWS infrastructure provisioned with Terraform, workloads deployed with Helm',
      'Pipeline health and application performance monitored with Prometheus, Grafana and the ELK Stack',
    ],
  },
]

export const experience = {
  role: 'DevOps Engineer',
  company: 'Servion Global Solutions',
  place: 'Chennai, Tamil Nadu, India',
  period: 'July 2024 to present',
  highlights: [
    { title: 'Infrastructure as Code', text: 'Architected and automated AWS provisioning with Terraform for consistent, version-controlled, repeatable deployments across dev and production.' },
    { title: 'Secure CI/CD', text: 'Designed, built and maintained CI/CD pipelines with secrets management, least-privilege pipeline access and automated vulnerability scanning.' },
    { title: 'GitOps delivery', text: 'Adopted ArgoCD for GitOps continuous delivery, synchronizing Kubernetes deployments across environments to improve release consistency.' },
    { title: 'Production EKS', text: 'Containerized apps with Docker and ran production workloads on Amazon EKS, including planned cluster upgrades and Helm-managed Deployments, Services, Ingress, ConfigMaps and Secrets.' },
    { title: 'Zero-trust service mesh', text: 'Implemented Istio for secure service-to-service traffic with mTLS and fine-grained access controls.' },
    { title: 'Multi-region networking', text: 'Configured VPC, subnets, security groups, NAT, ALB, CloudFront and Route 53 latency routing for secure, low-latency, multi-region client deployments.' },
    { title: 'Observability and RCA', text: 'Built the Prometheus, Grafana, CloudWatch, ELK and Fluent Bit stack and led root cause analysis of deployment, scheduling and container failures.' },
    { title: 'Cost and access', text: 'Cut cost with Bash scripts that find and remove stale AWS resources, and enforced least-privilege IAM roles and policies.' },
    { title: 'Team delivery', text: 'Worked with development teams to streamline delivery pipelines, standardize deployments and strengthen release reliability.' },
  ],
}

export const credentials = [
  { kind: 'Certification', title: 'KCNA: Kubernetes and Cloud Native Associate', issuer: 'CNCF' },
  { kind: 'Certification', title: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services' },
]

export const education = {
  degree: 'B.Tech, Computer Science and Engineering',
  school: 'Bapatla Engineering College',
  period: '2020 to 2024',
  grade: 'CGPA 8.5 / 10',
}
