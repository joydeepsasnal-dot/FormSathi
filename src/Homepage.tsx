import { useRef, type DragEvent, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, Building2, Check, CheckCircle2, ClipboardCheck,
  ChevronRight, CircleHelp, FileCheck2, FileImage, FileText, GraduationCap, Landmark,
  LockKeyhole, Search, ShieldCheck, Sparkles, Upload, Wrench, type LucideIcon,
} from 'lucide-react'
import './homepage.css'

export type HomeSearchHit = { kind: 'portal' | 'scholarship'; id: string; label: string; detail: string }
export type HomePageDestination = 'setup' | 'portals' | 'scholarships' | 'toolkit' | 'ssc' | 'tracker' | 'checker'
export type ChecklistPreviewItem = { key: string; label: string; checked: boolean }

type HomepageProps = {
  isBn: boolean
  searchValue: string
  showSearchResults: boolean
  searchHits: HomeSearchHit[]
  onSearchValueChange: (value: string) => void
  onSearchFocus: () => void
  onSearch: (hit?: HomeSearchHit) => void
  onNavigate: (page: HomePageDestination) => void
  onOpenGuide: (id: string) => void
  onScroll: (id: string) => void
  files: File[]
  onAddFiles: (files: FileList | null) => void
  onRemoveFile: (index: number) => void
  onPrepareFile: (file: File) => void
  onUseFile: (file: File) => void
  checklistTitle: string
  checklistGuideId: string
  checklistDone: number
  checklistTotal: number
  checklistItems: ChecklistPreviewItem[]
  onToggleChecklist: (key: string) => void
  trustExtra?: ReactNode
}

type Service = { id: HomePageDestination; icon: LucideIcon; en: string; bn: string; enDescription: string; bnDescription: string; tint: string }

const services: Service[] = [
  { id: 'scholarships', icon: GraduationCap, en: 'Scholarships', bn: 'বৃত্তি', enDescription: 'Explore national, state and private opportunities.', bnDescription: 'জাতীয়, রাজ্য ও বেসরকারি সুযোগ খুঁজুন।', tint: 'blue' },
  { id: 'portals', icon: Building2, en: 'College admissions', bn: 'কলেজে ভর্তি', enDescription: 'Find admission portals and prepare your application.', bnDescription: 'ভর্তির পোর্টাল খুঁজুন ও আবেদন প্রস্তুত করুন।', tint: 'violet' },
  { id: 'portals', icon: Landmark, en: 'Government services', bn: 'সরকারি পরিষেবা', enDescription: 'Reach identity, welfare and public service guides.', bnDescription: 'পরিচয়, কল্যাণ ও সরকারি পরিষেবার নির্দেশিকা দেখুন।', tint: 'teal' },
  { id: 'portals', icon: BadgeCheck, en: 'Certificates', bn: 'সার্টিফিকেট', enDescription: 'Understand where to apply and what to prepare.', bnDescription: 'কোথায় আবেদন করবেন ও কী প্রস্তুত করবেন জানুন।', tint: 'amber' },
  { id: 'ssc', icon: BookOpen, en: 'Entrance examinations', bn: 'প্রবেশিকা পরীক্ষা', enDescription: 'Explore SSC and other exam information.', bnDescription: 'SSC ও অন্যান্য পরীক্ষার তথ্য দেখুন।', tint: 'indigo' },
  { id: 'toolkit', icon: Wrench, en: 'Document tools', bn: 'ডকুমেন্ট টুলস', enDescription: 'Resize, convert, combine and review files.', bnDescription: 'ফাইলের আকার বদলান, রূপান্তর ও পর্যালোচনা করুন।', tint: 'cyan' },
]

const processSteps = [
  { icon: Search, en: 'Discover your application', bn: 'আপনার আবেদন খুঁজুন', enDescription: 'Search services, schemes, exams or scholarships.', bnDescription: 'পরিষেবা, যোজনা, পরীক্ষা বা বৃত্তি খুঁজুন।' },
  { icon: BookOpen, en: 'Understand requirements', bn: 'প্রয়োজনীয়তা বুঝুন', enDescription: 'Review the documents and provider instructions.', bnDescription: 'নথি ও প্রদানকারীর নির্দেশনা পড়ুন।' },
  { icon: FileCheck2, en: 'Prepare your documents', bn: 'নথি প্রস্তুত করুন', enDescription: 'Check and prepare files with on-device tools.', bnDescription: 'ডিভাইসেই ফাইল পরীক্ষা ও প্রস্তুত করুন।' },
  { icon: ArrowUpRight, en: 'Continue on the official portal', bn: 'সরকারি পোর্টালে এগিয়ে যান', enDescription: 'Enter sensitive details only on the provider site.', bnDescription: 'সংবেদনশীল তথ্য শুধু প্রদানকারীর সাইটে লিখুন।' },
]

export default function Homepage(props: HomepageProps) {
  const {
    isBn, searchValue, showSearchResults, searchHits, onSearchValueChange, onSearchFocus,
    onSearch, onNavigate, onOpenGuide, onScroll, files, onAddFiles, onRemoveFile,
    onPrepareFile, onUseFile, checklistTitle, checklistGuideId, checklistDone, checklistTotal, checklistItems,
    onToggleChecklist, trustExtra,
  } = props
  const fileInput = useRef<HTMLInputElement>(null)
  const progress = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0
  const t = (en: string, bn: string) => isBn ? bn : en
  const dragFiles = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    onAddFiles(event.dataTransfer.files)
  }
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch()
  }

  return <main className="home-redesign">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-inner">
        <div className="home-hero-copy">
          <span className="home-eyebrow"><Sparkles size={14}/>{t('YOUR APPLICATION COMPANION', 'আপনার আবেদন সাথী')}</span>
          <h1 id="home-title">{t('Every Application Starts With the Right Preparation.', 'প্রতিটি আবেদনের শুরু হোক সঠিক প্রস্তুতিতে।')}</h1>
          <p className="home-hero-description">{t('Discover application opportunities, understand document requirements and prepare everything you need — all in one simple platform.', 'আবেদনের সুযোগ খুঁজুন, নথির প্রয়োজনীয়তা বুঝুন এবং প্রয়োজনীয় সবকিছু প্রস্তুত করুন—একটি সহজ প্ল্যাটফর্মে।')}</p>
          <form className="home-hero-search" onSubmit={submitSearch} role="search">
            <Search aria-hidden="true" size={19}/>
            <input value={searchValue} onChange={event => onSearchValueChange(event.target.value)} onFocus={onSearchFocus} placeholder={t('Search forms, schemes, exams or scholarships', 'ফর্ম, যোজনা, পরীক্ষা বা বৃত্তি খুঁজুন')} aria-label={t('Search applications and services', 'আবেদন ও পরিষেবা খুঁজুন')} />
            <button type="submit" aria-label={t('Search', 'খুঁজুন')}><ArrowRight size={18}/></button>
            {showSearchResults && searchValue.trim() && <div className="home-hero-results">
              {searchHits.length ? searchHits.map(hit => <button type="button" key={`${hit.kind}-${hit.id}`} onClick={() => onSearch(hit)}><span className="home-search-result-icon">{hit.kind === 'portal' ? <Landmark size={16}/> : <GraduationCap size={16}/>}</span><span><strong>{hit.label}</strong><small>{hit.detail}</small></span><ChevronRight size={16}/></button>) : <button type="button" onClick={() => onSearch()}><span className="home-search-result-icon"><BookOpen size={16}/></span><span><strong>{t('Open application guidance', 'আবেদনের নির্দেশিকা খুলুন')}</strong><small>{t('Try a portal or scholarship name', 'পোর্টাল বা বৃত্তির নাম লিখুন')}</small></span><ChevronRight size={16}/></button>}
            </div>}
          </form>
          <div className="home-hero-actions">
            <button className="home-button primary" onClick={() => onScroll('explore-services')}>{t('Explore services', 'পরিষেবা দেখুন')}<ArrowRight size={17}/></button>
            <button className="home-button secondary" onClick={() => onScroll('document-centre')}><FileImage size={17}/>{t('Prepare documents', 'নথি প্রস্তুত করুন')}</button>
          </div>
          <div className="home-trust-line"><ShieldCheck size={17}/><span>{t('Clear guidance · Official links · Your files stay on your device', 'সহজ নির্দেশনা · সরকারি লিংক · আপনার ফাইল আপনার ডিভাইসেই থাকে')}</span></div>
        </div>
        <div className="home-hero-art" aria-label={t('Illustration of an application checklist and prepared documents', 'আবেদনের চেকলিস্ট ও প্রস্তুত নথির চিত্র')} role="img">
          <div className="home-art-orbit orbit-one"/><div className="home-art-orbit orbit-two"/>
          <div className="home-art-sphere sphere-blue"/><div className="home-art-sphere sphere-violet"/><div className="home-art-sphere sphere-mint"/>
          <div className="home-art-file floating-file"><span className="home-art-file-icon"><FileText size={19}/></span><span><b>application.pdf</b><small>PDF · ready to review</small></span><CheckCircle2 size={18}/></div>
          <div className="home-art-card"><div className="home-art-card-head"><span className="home-art-brand"><FileCheck2 size={14}/></span><span>{t('APPLICATION PREVIEW', 'আবেদনের নমুনা')}</span><BadgeCheck size={19}/></div><div className="home-art-title">{t('Your next step, made clear.', 'আপনার পরের ধাপ স্পষ্ট।')}</div><div className="home-art-rule wide"/><div className="home-art-rule short"/><div className="home-art-check"><span><Check size={13}/></span><i/><b/></div><div className="home-art-check"><span><Check size={13}/></span><i/><b/></div><div className="home-art-progress-label"><span>{t('Preparation preview', 'প্রস্তুতির নমুনা')}</span><span>—</span></div><div className="home-art-progress"><i/></div></div>
          <div className="home-art-note note-left"><Sparkles size={15}/>{t('One step at a time', 'একবারে একটি ধাপ')}</div>
          <div className="home-art-note note-right"><LockKeyhole size={14}/>{t('Private by design', 'গোপনীয়তা সুরক্ষিত')}</div>
        </div>
      </div>
      <div className="home-hero-bottom"><span>{t('Find the right place to begin', 'শুরু করার সঠিক জায়গাটি খুঁজুন')}</span><span className="home-hero-bottom-line"/><span>{t('English + বাংলা', 'ইংরেজি + বাংলা')}</span></div>
    </section>

    <section className="home-section home-services-section" id="explore-services" aria-labelledby="services-title">
      <div className="home-section-heading"><div><span className="home-section-eyebrow">{t('START HERE', 'এখান থেকে শুরু করুন')}</span><h2 id="services-title">{t('Explore services', 'পরিষেবা খুঁজুন')}</h2><p>{t('Choose a category and find a clear next step.', 'একটি বিভাগ বেছে নিয়ে পরের ধাপটি সহজে জানুন।')}</p></div><button className="home-inline-link" onClick={() => onNavigate('portals')}>{t('View all services', 'সব পরিষেবা দেখুন')}<ArrowRight size={16}/></button></div>
      <div className="home-service-grid">{services.map((service, index) => { const Icon = service.icon; return <button type="button" className="home-service-card" key={`${service.en}-${index}`} onClick={() => onNavigate(service.id)}><span className={`home-service-icon ${service.tint}`}><Icon size={21}/></span><span className="home-service-count">0{index + 1}</span><strong>{t(service.en, service.bn)}</strong><small>{t(service.enDescription, service.bnDescription)}</small><span className="home-service-action">{t('Explore', 'দেখুন')}<ArrowRight size={15}/></span></button> })}</div>
    </section>

    <section className="home-how-section" id="how-it-works" aria-labelledby="how-title">
      <div className="home-section home-how-inner"><div className="home-section-heading"><div><span className="home-section-eyebrow">{t('A SIMPLE, SAFE PROCESS', 'সহজ ও নিরাপদ প্রক্রিয়া')}</span><h2 id="how-title">{t('How FormSathi works', 'FormSathi যেভাবে কাজ করে')}</h2><p>{t('Stay organised from your first search to the official portal.', 'প্রথম খোঁজ থেকে সরকারি পোর্টাল পর্যন্ত গুছিয়ে এগিয়ে যান।')}</p></div></div>
        <div className="home-process-grid">{processSteps.map((step, index) => { const Icon = step.icon; return <article className="home-process-step" key={step.en}><div className="home-process-top"><span className="home-step-number">{String(index + 1).padStart(2, '0')}</span><span className="home-step-icon"><Icon size={19}/></span>{index < processSteps.length - 1 && <span className="home-step-connector" aria-hidden="true"/>}</div><h3>{t(step.en, step.bn)}</h3><p>{t(step.enDescription, step.bnDescription)}</p></article> })}</div>
      </div>
    </section>

    <section className="home-section home-document-section" id="document-centre" aria-labelledby="document-centre-title">
      <div className="home-document-copy"><span className="home-section-eyebrow">{t('PREPARE WITH CONFIDENCE', 'আত্মবিশ্বাসের সঙ্গে প্রস্তুতি নিন')}</span><h2 id="document-centre-title">{t('Your documents, in one calm workspace.', 'আপনার নথি—একটি সহজ কর্মক্ষেত্রে।')}</h2><p>{t('Choose only the files you want to work with. Prepare or preview them using tools that run in your browser.', 'শুধু যে ফাইলগুলো নিয়ে কাজ করতে চান সেগুলো বেছে নিন। ব্রাউজারেই ফাইল প্রস্তুত বা প্রিভিউ করুন।')}</p><ul className="home-tool-list"><li><span><Check size={14}/></span>{t('Compress PDFs and images', 'PDF ও ছবির আকার কমান')}</li><li><span><Check size={14}/></span>{t('Convert images or combine pages into PDF', 'ছবি রূপান্তর করুন বা PDF বানান')}</li><li><span><Check size={14}/></span>{t('Preview files and check basic information', 'ফাইল প্রিভিউ ও মৌলিক তথ্য দেখুন')}</li></ul><button className="home-button primary" onClick={() => onNavigate('toolkit')}>{t('Open document centre', 'ডকুমেন্ট সেন্টার খুলুন')}<ArrowRight size={17}/></button></div>
      <div className="home-workspace-card"><div className="home-workspace-heading"><span className="home-workspace-mark"><FileImage size={17}/></span><div><strong>{t('Document workspace', 'ডকুমেন্ট কর্মক্ষেত্র')}</strong><small>{t('Files are handled in this browser', 'ফাইল এই ব্রাউজারেই ব্যবহৃত হয়')}</small></div><span className="home-private-pill"><LockKeyhole size={12}/>{t('On device', 'ডিভাইসে')}</span></div>
        <div className="home-dropzone" onDragOver={event => event.preventDefault()} onDrop={dragFiles}>
          <input ref={fileInput} type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" multiple hidden onChange={event => { onAddFiles(event.target.files); event.target.value = '' }}/>
          <span className="home-upload-icon"><Upload size={21}/></span><strong>{t('Drop files here to get started', 'শুরু করতে ফাইল এখানে ছাড়ুন')}</strong><small>{t('PDF, JPG or PNG · Select files from your device', 'PDF, JPG বা PNG · ডিভাইস থেকে ফাইল বেছে নিন')}</small><button type="button" className="home-browse-button" onClick={() => fileInput.current?.click()}>{t('Choose files', 'ফাইল বেছে নিন')}</button>
        </div>
        {files.length ? <div className="home-selected-files"><div className="home-selected-heading">{t('Selected on this device', 'এই ডিভাইসে বেছে নেওয়া হয়েছে')}<span>{files.length}</span></div>{files.slice(0, 3).map((file, index) => <div className="home-file-row" key={`${file.name}-${file.size}-${index}`}><span className="home-file-kind">{file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf') ? <FileText size={16}/> : <FileImage size={16}/>}</span><span className="home-file-name"><b>{file.name}</b><small>{file.type || 'File'} · {(file.size / 1024).toFixed(1)} KB</small></span><button type="button" onClick={() => onUseFile(file)}>{t('Checklist', 'চেকলিস্ট')}</button><button type="button" onClick={() => onPrepareFile(file)} aria-label={`${t('Prepare', 'প্রস্তুত করুন')} ${file.name}`}><ArrowRight size={15}/></button><button type="button" className="home-file-remove" onClick={() => onRemoveFile(index)} aria-label={`${t('Remove', 'সরান')} ${file.name}`}>×</button></div>)}{files.length > 3 && <small className="home-more-files">+{files.length - 3} {t('more files', 'টি ফাইল আরও')}</small>}</div> : <div className="home-file-empty"><FileCheck2 size={16}/>{t('No files selected. Your files are not sent to FormSathi.', 'কোনও ফাইল বাছা হয়নি। আপনার ফাইল FormSathi-তে পাঠানো হয় না।')}</div>}
      </div>
    </section>

    <section className="home-section home-checklist-section" aria-labelledby="checklist-title">
      <div className="home-checklist-card"><div className="home-checklist-main"><span className="home-section-eyebrow">{t('PICK UP WHERE YOU LEFT OFF', 'যেখান থেকে থেমেছিলেন সেখান থেকে শুরু করুন')}</span><h2 id="checklist-title">{t('Your application checklist', 'আপনার আবেদন চেকলিস্ট')}</h2><p>{t('Continue a guide and keep its checklist progress on this device.', 'নির্দেশিকা চালিয়ে যান এবং চেকলিস্টের অগ্রগতি এই ডিভাইসেই রাখুন।')}</p><div className="home-checklist-current"><span className="home-checklist-file"><ClipboardCheck size={19}/></span><span><b>{checklistTitle}</b><small>{t('Progress stays on this device', 'অগ্রগতি এই ডিভাইসেই থাকে')}</small></span><span className="home-checklist-progress-text">{checklistDone}/{checklistTotal}</span></div><div className="home-progress-track" role="progressbar" aria-label={t('Checklist progress', 'চেকলিস্টের অগ্রগতি')} aria-valuemin={0} aria-valuemax={checklistTotal} aria-valuenow={checklistDone}><span style={{ width: `${progress}%` }}/></div><div className="home-progress-caption"><span>{t('Preparation progress', 'প্রস্তুতির অগ্রগতি')}</span><b>{progress}%</b></div><button className="home-button primary" onClick={() => onOpenGuide(checklistGuideId)}>{t('Resume checklist', 'চেকলিস্ট চালিয়ে যান')}<ArrowRight size={17}/></button></div><div className="home-checklist-preview"><div className="home-preview-heading"><span>{t('Required documents', 'প্রয়োজনীয় নথি')}</span><small>{t('Tap to update', 'পরিবর্তনে ট্যাপ করুন')}</small></div>{checklistItems.length ? checklistItems.map(item => <label className="home-check-item" key={item.key}><input type="checkbox" checked={item.checked} onChange={() => onToggleChecklist(item.key)}/><span className="home-check-box"><Check size={13}/></span><span>{item.label}</span></label>) : <div className="home-check-empty"><FileCheck2 size={20}/><span>{t('Open a guide to see its document list here.', 'নথির তালিকা দেখতে একটি নির্দেশিকা খুলুন।')}</span></div>}<div className="home-checklist-safety"><ShieldCheck size={16}/>{t('Use official instructions for final requirements.', 'চূড়ান্ত প্রয়োজনীয়তার জন্য সরকারি নির্দেশনা দেখুন।')}</div></div></div>
    </section>

    <section className="home-trust-section" id="trust-support" aria-labelledby="trust-title"><div className="home-section home-trust-inner"><div className="home-trust-intro"><span className="home-section-eyebrow">{t('TRUST, CLARITY AND CONTROL', 'বিশ্বাস, স্পষ্টতা ও নিয়ন্ত্রণ')}</span><h2 id="trust-title">{t('A helpful guide. You stay in control.', 'সহায়ক নির্দেশিকা। নিয়ন্ত্রণ আপনার হাতে।')}</h2><p>{t('FormSathi helps you prepare. The provider’s official site remains the place to submit your application and enter sensitive information.', 'FormSathi আপনাকে প্রস্তুত হতে সাহায্য করে। আবেদন জমা ও সংবেদনশীল তথ্য দেওয়ার জন্য প্রদানকারীর সরকারি সাইটই ব্যবহার করুন।')}</p></div><div className="home-trust-points"><article><span className="home-trust-icon"><ShieldCheck size={20}/></span><div><h3>{t('No government affiliation', 'সরকারি অনুমোদিত সংস্থা নয়')}</h3><p>{t('We are an independent preparation guide and do not represent a government department.', 'আমরা স্বাধীন প্রস্তুতি নির্দেশিকা; কোনও সরকারি দপ্তরের প্রতিনিধি নই।')}</p></div></article><article id="privacy"><span className="home-trust-icon"><LockKeyhole size={20}/></span><div><h3>{t('Your files stay private', 'আপনার ফাইল ব্যক্তিগত থাকে')}</h3><p>{t('Selected documents are processed in your browser. FormSathi does not ask for passwords or OTPs.', 'বেছে নেওয়া নথি ব্রাউজারেই ব্যবহৃত হয়। FormSathi পাসওয়ার্ড বা OTP চায় না।')}</p></div></article><article><span className="home-trust-icon"><BadgeCheck size={20}/></span><div><h3>{t('Official sources come first', 'সরকারি সূত্রই প্রধান')}</h3><p>{t('Requirements and deadlines can change. Confirm current details with the provider before applying.', 'নিয়ম ও সময়সীমা বদলাতে পারে। আবেদন করার আগে প্রদানকারীর কাছ থেকে বর্তমান তথ্য নিশ্চিত করুন।')}</p></div></article></div>{trustExtra && <div className="home-trust-checker">{trustExtra}</div>}<div className="home-faq"><div className="home-faq-title"><CircleHelp size={20}/><h3>{t('Frequently asked questions', 'সাধারণ প্রশ্ন')}</h3></div><details><summary>{t('Is FormSathi an official application portal?', 'FormSathi কি সরকারি আবেদন পোর্টাল?')}<span>+</span></summary><p>{t('No. FormSathi provides independent preparation guidance. Always check the domain and submit through the provider’s official portal.', 'না। FormSathi স্বাধীন প্রস্তুতির নির্দেশনা দেয়। ডোমেইন যাচাই করে প্রদানকারীর সরকারি পোর্টালেই আবেদন জমা দিন।')}</p></details><details><summary>{t('Does FormSathi guarantee eligibility or acceptance?', 'FormSathi কি যোগ্যতা বা আবেদন গ্রহণের নিশ্চয়তা দেয়?')}<span>+</span></summary><p>{t('No. Automated checks and general guidance cannot establish eligibility, authenticity or official acceptance. Follow the provider’s current rules.', 'না। স্বয়ংক্রিয় পরীক্ষা ও সাধারণ নির্দেশনা যোগ্যতা, সত্যতা বা সরকারি গ্রহণযোগ্যতা নিশ্চিত করতে পারে না। প্রদানকারীর বর্তমান নিয়ম অনুসরণ করুন।')}</p></details><details><summary>{t('Where should I enter identity numbers and OTPs?', 'পরিচয় নম্বর ও OTP কোথায় দেব?')}<span>+</span></summary><p>{t('Only on a verified official provider portal. FormSathi does not need these details to help you prepare.', 'শুধু যাচাই করা সরকারি পোর্টালে। প্রস্তুতিতে সাহায্য করতে FormSathi-র এই তথ্যের দরকার নেই।')}</p></details><div className="home-support-row"><span>{t('Need an application-specific answer?', 'আবেদন সম্পর্কে নির্দিষ্ট তথ্য দরকার?')}</span><button className="home-inline-link" onClick={() => onNavigate('portals')}>{t('Find the provider’s official help', 'সরকারি সহায়তা খুঁজুন')}<ArrowUpRight size={15}/></button></div></div></div></section>

    <footer className="home-footer"><div className="home-footer-main"><div className="home-footer-brand"><span className="home-brand-symbol"><FileCheck2 size={21}/></span><span>Form<span>Sathi</span></span><p>{t('Clear steps for important applications.', 'গুরুত্বপূর্ণ আবেদনে স্পষ্ট নির্দেশনা।')}</p><small>{t('An independent application preparation guide.', 'স্বাধীন আবেদন প্রস্তুতি নির্দেশিকা।')}</small></div><div className="home-footer-col"><b>{t('Explore', 'খুঁজুন')}</b><button onClick={() => onScroll('explore-services')}>{t('Services', 'পরিষেবা')}</button><button onClick={() => onNavigate('scholarships')}>{t('Scholarships', 'বৃত্তি')}</button><button onClick={() => onNavigate('ssc')}>{t('Examinations', 'পরীক্ষা')}</button></div><div className="home-footer-col"><b>{t('Prepare', 'প্রস্তুতি')}</b><button onClick={() => onNavigate('setup')}>{t('Application setup', 'আবেদন প্রস্তুতি')}</button><button onClick={() => onScroll('document-centre')}>{t('Document centre', 'ডকুমেন্ট সেন্টার')}</button><button onClick={() => onNavigate('checker')}>{t('Document checker', 'নথি যাচাই')}</button></div><div className="home-footer-col"><b>{t('Help and safety', 'সহায়তা ও নিরাপত্তা')}</b><button onClick={() => onScroll('trust-support')}>{t('How it works', 'যেভাবে কাজ করে')}</button><button onClick={() => onScroll('privacy')}>{t('Privacy on this device', 'এই ডিভাইসে গোপনীয়তা')}</button><button onClick={() => onNavigate('portals')}>{t('Official portal finder', 'সরকারি পোর্টাল খুঁজুন')}</button></div></div><div className="home-footer-bottom"><span>© 2026 FormSathi</span><span>{t('Always verify requirements with the official provider.', 'সরকারি প্রদানকারীর কাছে প্রয়োজনীয়তা যাচাই করুন।')}</span><span>{t('English and Bengali', 'ইংরেজি ও বাংলা')}</span></div></footer>
  </main>
}

