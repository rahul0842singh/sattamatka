// data/dummyData.ts
import { BlogPost } from '@/types/blog';

export const dummyBlogPosts: BlogPost[] = [
  {
    id: '1',
    title: 'The Future of Digital Automotive Marketing',
    excerpt:
      'Exploring how digital marketing is transforming the automotive industry and what it means for dealers and buyers.',
    content: `
      <p>Company and its affiliates own and operate several online auto classified and automotive information portals including without limitation www.cartrustindia.com and mobile applications thereof (collectively referred to as "Portals"). Company is inter alia also engaged in providing technology enabled digital marketing, engaged in providing lead generation, digital marketing, business auxiliary services utilizing proprietary standards and specifications.</p>
      <h2>Digital Transformation in Automotive</h2>
      <p>The automotive industry is undergoing a massive digital transformation. With the rise of online portals and mobile applications, companies like CarTrust India are leading the charge in providing comprehensive digital solutions for both dealers and buyers.</p>
      <p>Our proprietary technology enables seamless lead generation, digital marketing campaigns, and business auxiliary services that help automotive businesses thrive in the digital age.</p>
      <h2>Key Benefits of Digital Marketing</h2>
      <ul>
        <li>Enhanced customer reach and engagement</li>
        <li>Data-driven marketing strategies</li>
        <li>Improved lead generation and conversion</li>
        <li>Real-time analytics and insights</li>
        <li>Cost-effective marketing solutions</li>
      </ul>
      <blockquote>"The future of automotive marketing lies in digital transformation and technology-enabled solutions that provide seamless experiences for both dealers and customers."</blockquote>
      <h2>Technology Stack</h2>
      <p>Our portals utilize cutting-edge technology including AI-powered algorithms, machine learning for predictive analytics, and cloud-based solutions for scalability and reliability.</p>
      <p>The confidential nature of our technology and business practices ensures that we maintain our competitive edge while delivering exceptional value to our clients and partners.</p>
    `,
    author: 'Sarah Johnson',
    authorRole: 'Digital Marketing Director',
    authorImage:
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-01-15',
    category: 'Digital Marketing',
    readTime: '5 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['Digital Marketing', 'Lead Generation', 'Technology', 'Automotive', 'Business'],
    featured: true,
    views: 1247,
    likes: 89,
  },
  {
    id: '2',
    title: 'Understanding Vehicle Certification Standards',
    excerpt:
      'A comprehensive guide to vehicle inspection and certification processes in the digital age.',
    content: `
      <p>Includes, information, technology, data and know-how, strategy, marketing mechanism, algorithm, marketing and advertising tools and material, pricing information, algorithm, technology, business practice, trade secrets which is confidential and proprietary to either Party or its affiliate/group company and/or to certain third parties with which either Party or its affiliates has relationships.</p>
      <h2>Importance of Vehicle Certification</h2>
      <p>Vehicle certification standards ensure that all vehicles meet specific safety, performance, and environmental requirements. These standards are crucial for maintaining consumer trust and industry credibility.</p>
      <h2>Our Certification Process</h2>
      <ol>
        <li>Comprehensive vehicle inspection</li>
        <li>Performance testing and validation</li>
        <li>Safety compliance check</li>
        <li>Documentation verification</li>
        <li>Final certification issuance</li>
      </ol>
      <p>Our proprietary certification standards are designed to provide maximum transparency and reliability for both buyers and sellers in the automotive market.</p>
    `,
    author: 'Mike Chen',
    authorRole: 'Certification Specialist',
    authorImage:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-01-12',
    category: 'Vehicle Certification',
    readTime: '4 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1486496572940-2bb2341fdbdf?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['Certification', 'Inspection', 'Standards', 'Safety', 'Quality'],
    featured: false,
    views: 856,
    likes: 45,
  },
  {
    id: '3',
    title: 'AI-Powered Lead Scoring for Car Dealerships',
    excerpt:
      'How machine learning ranks buyer intent and boosts close rates for automotive sales teams.',
    content: `
      <p>Lead scoring with ML evaluates historic CRM data, on-site behavior, and campaign touchpoints to rank prospects by purchase probability.</p>
      <h2>Inputs that matter</h2>
      <ul>
        <li>Vehicle views and configurator actions</li>
        <li>Finance calculator usage</li>
        <li>Test-drive requests and chat transcripts</li>
        <li>Email engagement and call outcomes</li>
      </ul>
      <p>Models should be recalibrated monthly to avoid drift and bias.</p>
    `,
    author: 'Priya Mehta',
    authorRole: 'Head of Data Science',
    authorImage:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-02-02',
    category: 'Analytics',
    readTime: '6 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['AI', 'Lead Scoring', 'CRM', 'Dealers'],
    featured: false,
    views: 612,
    likes: 33,
  },
  {
    id: '4',
    title: 'SEO for Multi-Location Dealerships: A Practical Playbook',
    excerpt:
      'Local pages, structured data, and inventory feeds that actually move organic traffic.',
    content: `
      <p>Search engines reward structured inventory data and consistent NAP (name, address, phone) across citations.</p>
      <h2>Must-do items</h2>
      <ul>
        <li>Location pages with schema.org markup</li>
        <li>VIN-level structured data</li>
        <li>Google Business Profile per rooftop</li>
        <li>Review acquisition workflows</li>
      </ul>
    `,
    author: 'Diego Ramos',
    authorRole: 'SEO Lead',
    authorImage:
      'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-02-20',
    category: 'SEO',
    readTime: '7 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['SEO', 'Local SEO', 'Schema', 'Inventory'],
    featured: false,
    views: 732,
    likes: 51,
  },
  {
    id: '5',
    title: 'Designing High-Converting Vehicle Detail Pages (VDPs)',
    excerpt:
      'UX patterns that increase lead submissions without sacrificing shopper experience.',
    content: `
      <p>Great VDPs balance speed with depth: above-the-fold photos, price clarity, trust badges, and sticky CTAs.</p>
      <h2>Checklist</h2>
      <ul>
        <li>Fast image gallery with zoom</li>
        <li>Transparent pricing & fees</li>
        <li>Payment estimator with soft credit check</li>
        <li>Real-time availability</li>
      </ul>
    `,
    author: 'Alina Petrova',
    authorRole: 'Product Designer',
    authorImage:
      'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-03-08',
    category: 'Product & UX',
    readTime: '5 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['UX', 'CRO', 'Design', 'VDP'],
    featured: true,
    views: 1890,
    likes: 143,
  },
  {
    id: '6',
    title: 'Attribution Truth: What Actually Drives Car Sales',
    excerpt:
      'Multi-touch models vs. last-click folklore—how to measure campaigns that sell vehicles.',
    content: `
      <p>Dealers often over-credit last-click channels. Use position-based models and match-back to DMS for accuracy.</p>
      <h2>Recommended stack</h2>
      <ul>
        <li>UTM discipline across all media</li>
        <li>Server-side tracking for form events</li>
        <li>Offline conversion imports to ads platforms</li>
      </ul>
    `,
    author: 'Marcus Lee',
    authorRole: 'Growth Analyst',
    authorImage:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-03-21',
    category: 'Attribution',
    readTime: '6 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['Attribution', 'Analytics', 'Advertising'],
    featured: false,
    views: 541,
    likes: 28,
  },
  {
    id: '7',
    title: 'Building Trust with Certified Pre-Owned Programs',
    excerpt:
      'How transparent inspection checklists and warranties reduce friction for used-car buyers.',
    content: `
      <p>Certification is a promise backed by a process. Publish what you inspect and how you remediate issues.</p>
      <ul>
        <li>Photo and video evidence of key inspection points</li>
        <li>Digitally signed technician reports</li>
        <li>Clear warranty and return terms</li>
      </ul>
    `,
    author: 'Nora Ali',
    authorRole: 'Operations Manager',
    authorImage:
      'https://images.unsplash.com/photo-1544005316-04ae1f6b7d1d?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-04-02',
    category: 'Operations',
    readTime: '4 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['CPO', 'Trust', 'Used Cars'],
    featured: false,
    views: 467,
    likes: 26,
  },
  {
    id: '8',
    title: 'First-Party Data Playbook for Auto Brands',
    excerpt:
      'Cookieless doesn’t mean clueless—collect consented signals and activate them responsibly.',
    content: `
      <p>Build value exchanges: service reminders, price drop alerts, and owner communities generate durable first-party data.</p>
      <h2>Activation ideas</h2>
      <ul>
        <li>Lifecycle email with VIN personalization</li>
        <li>Audience syncs to walled gardens</li>
        <li>Predictive audiences for conquesting</li>
      </ul>
    `,
    author: 'Olivia Grant',
    authorRole: 'CRM Strategist',
    authorImage:
      'https://images.unsplash.com/photo-1544005313-1ec94d73f2d6?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-04-18',
    category: 'CRM',
    readTime: '7 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['First-Party Data', 'Privacy', 'Email'],
    featured: false,
    views: 921,
    likes: 58,
  },
  {
    id: '9',
    title: 'Performance Creative for Automotive Ads',
    excerpt:
      'What ad formats and messages consistently win across Meta and Google for auto.',
    content: `
      <p>Creative fatigue is real. Rotate offers weekly and highlight inventory scarcity honestly.</p>
      <h2>Formats that work</h2>
      <ul>
        <li>Square carousels with price & APR</li>
        <li>Short UGC-style test-drive clips</li>
        <li>Lead form ads with instant quote</li>
      </ul>
    `,
    author: 'Hannah Park',
    authorRole: 'Creative Strategist',
    authorImage:
      'https://images.unsplash.com/photo-1544005312-7c03f3d8a8f8?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-05-05',
    category: 'Advertising',
    readTime: '5 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['Creative', 'Meta Ads', 'Google Ads'],
    featured: false,
    views: 688,
    likes: 41,
  },
  {
    id: '10',
    title: 'Building a Modern Automotive Data Warehouse',
    excerpt:
      'Unifying CRM, web analytics, ad spend, and inventory to power smarter decisions.',
    content: `
      <p>Centralize data using ELT into a cloud warehouse, then model with metrics that the business actually uses.</p>
      <h2>Reference architecture</h2>
      <ul>
        <li>Ingestion: Fivetran/ Airbyte</li>
        <li>Warehouse: BigQuery/ Snowflake</li>
        <li>Modeling: dbt with semantic layer</li>
        <li>BI: Looker/ Metabase</li>
      </ul>
      <p>Governance matters—define owners for every dataset and automate data quality checks.</p>
    `,
    author: 'Vikram Rao',
    authorRole: 'Data Platform Lead',
    authorImage:
      'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=100&h=100&q=80',
    publishDate: '2024-05-22',
    category: 'Data Engineering',
    readTime: '8 min read',
    imageUrl:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&h=600&q=80',
    tags: ['Data Warehouse', 'ETL', 'Analytics'],
    featured: true,
    views: 2013,
    likes: 172,
  },
];
