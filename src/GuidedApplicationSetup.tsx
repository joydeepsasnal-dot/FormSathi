import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Check, CheckCircle2, CircleAlert, FileCheck2, FileImage, FileText, GraduationCap, ShieldCheck, Upload } from 'lucide-react'
import DocumentChecker, { type DocumentReadiness } from './DocumentChecker'
import { applicationRequirements, type ApplicationKind, type ApplicationRequirementSet, type DocumentRequirement } from './data/documentRequirements'

type PreparationStatus = 'not-ready' | 'prepared' | 'update' | 'not-needed'
type SetupStage = 1 | 2 | 3 | 4
type SetupDraft = {
  applicationId: ApplicationKind
  stage: SetupStage
  statusesByApplication: Record<string, Record<string, PreparationStatus>>
}

const storageKey = 'formsathi-guided-setup-v1'
const defaultReadiness = (app: ApplicationRequirementSet): DocumentReadiness => ({
  applicationId: app.id,
  starterCount: app.documents.filter(item => item.common).length,
  availableCount: 0,
  missingCount: app.documents.filter(item => item.common).length,
  correctionCount: 0,
  manualCount: 0,
  inspectedCount: 0,
})

function readDraft(): SetupDraft {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<SetupDraft>
    const applicationId = applicationRequirements.some(item => item.id === value.applicationId) ? value.applicationId as ApplicationKind : 'scholarship'
    const stage = value.stage === 2 ? 2 : 1
    const statusesByApplication = value.statusesByApplication && typeof value.statusesByApplication === 'object' ? value.statusesByApplication : {}
    return { applicationId, stage, statusesByApplication }
  } catch {
    return { applicationId: 'scholarship', stage: 1, statusesByApplication: {} }
  }
}

const t = (isBn: boolean, en: string, bn: string) => isBn ? bn : en

export default function GuidedApplicationSetup({
  isBn,
  onOpenToolkit,
  onOpenOfficialFinder,
}: {
  isBn: boolean
  onOpenToolkit: (file?: File) => void
  onOpenOfficialFinder: () => void
}) {
  const [draft, setDraft] = useState<SetupDraft>(readDraft)
  const [readiness, setReadiness] = useState<DocumentReadiness | null>(null)
  const app = useMemo(() => applicationRequirements.find(item => item.id === draft.applicationId) || applicationRequirements[0], [draft.applicationId])
  const coreDocuments = app.documents.filter(item => item.common)
  const conditionalDocuments = app.documents.filter(item => !item.common)
  const statuses = draft.statusesByApplication[app.id] || {}
  const setupPrepared = app.documents.filter(item => item.common && statuses[item.id] === 'prepared').length
  const setupProgress = draft.stage === 1 ? 25 : draft.stage === 2
    ? Math.round(25 + (setupPrepared / Math.max(1, coreDocuments.length)) * 25)
    : draft.stage === 3
      ? Math.round(50 + ((readiness?.applicationId === app.id ? readiness.availableCount : 0) / Math.max(1, coreDocuments.length)) * 25)
      : 100

  useEffect(() => {
    // Only application type, wizard stage, and document status are saved. Uploaded files never enter this record.
    try { localStorage.setItem(storageKey, JSON.stringify({ ...draft, stage: draft.stage <= 2 ? draft.stage : 2 })) } catch { /* Private browsing may block local storage. */ }
  }, [draft])

  function changeApplication(next: ApplicationKind) {
    if (next === draft.applicationId) return
    setReadiness(null)
    setDraft(current => ({ ...current, applicationId: next, stage: 1 }))
  }

  function changeStage(stage: SetupStage) {
    setDraft(current => ({ ...current, stage }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function changeDocumentStatus(id: string, status: PreparationStatus) {
    setDraft(current => ({
      ...current,
      statusesByApplication: {
        ...current.statusesByApplication,
        [app.id]: { ...(current.statusesByApplication[app.id] || {}), [id]: status },
      },
    }))
  }

  const currentReadiness = readiness?.applicationId === app.id ? readiness : defaultReadiness(app)
  const stageLabels = [
    t(isBn, 'Select application', 'আবেদন বেছে নিন'),
    t(isBn, 'Review documents', 'নথি দেখুন'),
    t(isBn, 'Check readiness', 'প্রস্তুতি যাচাই'),
    t(isBn, 'Final report', 'শেষ রিপোর্ট'),
  ]

  return <main className="page-wrap inner-page setup-page" aria-labelledby="setup-title">
    <button className="back-link" onClick={onOpenOfficialFinder}><ArrowLeft size={16}/>{t(isBn, 'Back to services', 'পরিষেবায় ফিরুন')}</button>
    <div className="inner-heading setup-heading">
      <span className="eyebrow"><span className="eyebrow-dot"/>{t(isBn, 'GUIDED APPLICATION SETUP', 'ধাপে ধাপে আবেদন প্রস্তুতি')}</span>
      <h1 id="setup-title">{t(isBn, 'Prepare one step at a time.', 'একবারে একটি ধাপ প্রস্তুত করুন।')}</h1>
      <p>{t(isBn, 'Choose an application, review a starter document list, check your files, and get a clear readiness summary.', 'আবেদন বেছে নিন, প্রাথমিক নথির তালিকা দেখুন, ফাইল যাচাই করুন এবং প্রস্তুতির সারাংশ নিন।')}</p>
    </div>

    <section className="setup-dashboard" aria-label={t(isBn, 'Application setup dashboard', 'আবেদন প্রস্তুতি ড্যাশবোর্ড')}>
      <div className="setup-dashboard-top">
        <div><span className="setup-dashboard-label">{t(isBn, 'YOUR SETUP', 'আপনার প্রস্তুতি')}</span><strong>{setupProgress}%</strong><small>{t(isBn, 'estimated progress', 'আনুমানিক অগ্রগতি')}</small></div>
        <div className="setup-progress-track" role="progressbar" aria-label={t(isBn, 'Setup progress', 'প্রস্তুতির অগ্রগতি')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={setupProgress}><span style={{ width: `${setupProgress}%` }}/></div>
        <span className="setup-stage-count">{t(isBn, `Stage ${draft.stage} of 4`, `৪টির মধ্যে ধাপ ${draft.stage}`)}</span>
      </div>
      <div className="setup-stage-nav" aria-label={t(isBn, 'Setup stages', 'প্রস্তুতির ধাপ')}>
        {stageLabels.map((label, index) => {
          const stage = (index + 1) as SetupStage
          const done = stage < draft.stage
          return <button type="button" key={label} className={`setup-stage ${stage === draft.stage ? 'current' : ''} ${done ? 'complete' : ''}`} aria-current={stage === draft.stage ? 'step' : undefined} disabled={stage > draft.stage + 1} onClick={() => changeStage(stage)}><span>{done ? <Check size={15}/> : stage}</span><b>{label}</b></button>
        })}
      </div>
    </section>

    <section className="setup-stage-content" aria-live="polite">
      {draft.stage === 1 && <>
        <div className="setup-section-heading"><span className="setup-section-icon"><GraduationCap size={19}/></span><div><span className="eyebrow">{t(isBn, 'STAGE 1', 'ধাপ ১')}</span><h2>{t(isBn, 'Choose the kind of application', 'আবেদনের ধরন বেছে নিন')}</h2><p>{t(isBn, 'This builds a preparation checklist. It does not decide official eligibility.', 'এতে প্রস্তুতির তালিকা তৈরি হবে। সরকারি যোগ্যতা নির্ধারণ হবে না।')}</p></div></div>
        <div className="setup-selection-grid">
          <label className="setup-app-select">{t(isBn, 'Application type', 'আবেদনের ধরন')}<select value={app.id} onChange={event => changeApplication(event.target.value as ApplicationKind)}>{applicationRequirements.map(item => <option value={item.id} key={item.id}>{t(isBn, item.label, item.labelBn)}</option>)}</select></label>
          <article className="setup-overview-card"><span className="setup-card-kicker">{t(isBn, 'APPLICATION OVERVIEW', 'আবেদনের পরিচিতি')}</span><h3>{t(isBn, app.label, app.labelBn)}</h3><p>{t(isBn, app.overview, app.overviewBn)}</p><div className="setup-eligibility"><span><CircleAlert size={16}/>{t(isBn, 'Eligibility information', 'যোগ্যতার তথ্য')}</span><p>{t(isBn, app.eligibility, app.eligibilityBn)}</p></div>{app.officialSource ? <a className="setup-source-link" href={app.officialSource.url} target="_blank" rel="noreferrer"><ShieldCheck size={15}/>{t(isBn, app.officialSource.label, app.officialSource.labelBn)} <ArrowRight size={14}/></a> : <button className="setup-source-link" type="button" onClick={onOpenOfficialFinder}><ShieldCheck size={15}/>{t(isBn, 'Find the official provider in Services & schemes', 'পরিষেবা ও যোজনায় সরকারি প্রদানকারী খুঁজুন')} <ArrowRight size={14}/></button>}</article>
        </div>
        <div className="setup-source-notice"><ShieldCheck size={17}/><p>{t(isBn, app.sourceNote, app.sourceNoteBn)}</p></div>
      </>}

      {draft.stage === 2 && <>
        <div className="setup-section-heading"><span className="setup-section-icon"><FileCheck2 size={19}/></span><div><span className="eyebrow">{t(isBn, 'STAGE 2', 'ধাপ ২')}</span><h2>{t(isBn, 'Review your document list', 'নথির তালিকা দেখুন')}</h2><p>{t(isBn, 'These are starter categories. Only the provider can confirm what is mandatory for your case.', 'এগুলি প্রাথমিক বিভাগ। আপনার ক্ষেত্রে কী বাধ্যতামূলক তা শুধু প্রদানকারী নিশ্চিত করতে পারে।')}</p></div></div>
        <div className="setup-source-notice"><CircleAlert size={17}/><p>{t(isBn, app.sourceNote, app.sourceNoteBn)}</p></div>
        <DocumentGroup title={t(isBn, 'Common starter documents', 'সাধারণ প্রাথমিক নথি')} items={coreDocuments} app={app} isBn={isBn} statuses={statuses} onStatusChange={changeDocumentStatus} onOpenToolkit={onOpenToolkit}/>
        {conditionalDocuments.length > 0 && <DocumentGroup title={t(isBn, 'May be requested', 'চাওয়া হতে পারে')} items={conditionalDocuments} app={app} isBn={isBn} statuses={statuses} onStatusChange={changeDocumentStatus} onOpenToolkit={onOpenToolkit}/>}
        <div className="setup-stage-actions"><button className="outline-btn" onClick={() => changeStage(1)}><ArrowLeft size={16}/>{t(isBn, 'Back', 'পেছনে')}</button><button className="primary-cta" onClick={() => changeStage(3)}>{t(isBn, 'Check document readiness', 'নথির প্রস্তুতি যাচাই করুন')} <ArrowRight size={16}/></button></div>
      </>}

      <div className="setup-checker-stage" hidden={draft.stage !== 3}>
        <DocumentChecker
          key={app.id}
          isBn={isBn}
          initialApplicationId={app.id}
          applicationLocked
          onBack={() => changeStage(2)}
          onOpenToolkit={onOpenToolkit}
          onReadinessChange={setReadiness}
          onContinueToReport={() => changeStage(4)}
        />
      </div>

      {draft.stage === 4 && <>
        <div className="setup-section-heading"><span className="setup-section-icon"><BadgeCheck size={19}/></span><div><span className="eyebrow">{t(isBn, 'STAGE 4', 'ধাপ ৪')}</span><h2>{t(isBn, 'Your readiness report', 'আপনার প্রস্তুতির রিপোর্ট')}</h2><p>{t(isBn, 'A local summary of the checklist and basic file checks completed in this session.', 'এই সেশনে তালিকা ও সাধারণ ফাইল যাচাইয়ের স্থানীয় সারাংশ।')}</p></div></div>
        <div className="setup-final-summary"><div className="setup-report-head"><div><span className="setup-card-kicker">{t(isBn, 'APPLICATION', 'আবেদন')}</span><h3>{t(isBn, app.label, app.labelBn)}</h3></div><span className="setup-report-badge"><CheckCircle2 size={15}/>{t(isBn, 'On this device', 'এই ডিভাইসে')}</span></div>
          <div className="setup-report-grid"><ReportMetric label={t(isBn, 'Starter items', 'প্রাথমিক নথি')} value={currentReadiness.starterCount}/><ReportMetric label={t(isBn, 'Available', 'আছে')} value={currentReadiness.availableCount}/><ReportMetric label={t(isBn, 'Missing', 'নেই')} value={currentReadiness.missingCount}/><ReportMetric label={t(isBn, 'Needs correction', 'সংশোধন দরকার')} value={currentReadiness.correctionCount}/><ReportMetric label={t(isBn, 'Manual review', 'নিজে যাচাই')} value={currentReadiness.manualCount}/></div>
          <div className="setup-report-next"><h3>{t(isBn, 'Next steps', 'পরবর্তী ধাপ')}</h3><ul><li>{t(isBn, 'Use the current provider notice to confirm which documents are actually required.', 'কোন নথি সত্যিই বাধ্যতামূলক তা বর্তমান প্রদানকারীর বিজ্ঞপ্তিতে যাচাই করুন।')}</li>{currentReadiness.missingCount > 0 && <li>{t(isBn, `${currentReadiness.missingCount} common starter item(s) are still missing in the file checker.`, `ফাইল যাচাইয়ে ${currentReadiness.missingCount}টি সাধারণ প্রাথমিক নথি এখনও নেই।`)}</li>}{currentReadiness.correctionCount > 0 && <li>{t(isBn, 'Replace or update files marked with a warning or failure.', 'সতর্কতা বা ব্যর্থ দেখানো ফাইল বদলান বা আপডেট করুন।')}</li>}{currentReadiness.manualCount > 0 && <li>{t(isBn, 'Compare manual-review items with the original documents.', 'নিজে যাচাইয়ের নথিগুলি মূল কপির সঙ্গে মিলিয়ে নিন।')}</li>}{setupPrepared > 0 && <li>{t(isBn, `${setupPrepared} item(s) were marked prepared in the checklist.`, `তালিকায় ${setupPrepared}টি নথি প্রস্তুত বলে চিহ্নিত হয়েছে।`)}</li>}</ul></div>
          <p className="setup-final-disclaimer"><ShieldCheck size={16}/>{t(isBn, 'Automated checks review basic file properties only. They cannot establish authenticity, official eligibility, or acceptance.', 'স্বয়ংক্রিয় যাচাই শুধু ফাইলের সাধারণ বৈশিষ্ট্য দেখে। সত্যতা, সরকারি যোগ্যতা বা গ্রহণযোগ্যতা নিশ্চিত করতে পারে না।')}</p>
        </div>
        <div className="setup-stage-actions"><button className="outline-btn" onClick={() => changeStage(3)}><ArrowLeft size={16}/>{t(isBn, 'Back to document check', 'নথি যাচাইয়ে ফিরুন')}</button>{app.officialSource ? <a className="primary-cta" href={app.officialSource.url} target="_blank" rel="noreferrer">{t(isBn, 'Open official application portal', 'সরকারি আবেদন পোর্টাল খুলুন')} <ArrowRight size={16}/></a> : <button className="primary-cta" onClick={onOpenOfficialFinder}>{t(isBn, 'Find official application portal', 'সরকারি আবেদন পোর্টাল খুঁজুন')} <ArrowRight size={16}/></button>}</div>
      </>}
    </section>
  </main>
}

function DocumentGroup({ title, items, app, isBn, statuses, onStatusChange, onOpenToolkit }: {
  title: string
  items: readonly DocumentRequirement[]
  app: ApplicationRequirementSet
  isBn: boolean
  statuses: Record<string, PreparationStatus>
  onStatusChange: (id: string, status: PreparationStatus) => void
  onOpenToolkit: (file?: File) => void
}) {
  return <section className="setup-doc-group"><h3>{title}<span>{items.length}</span></h3><div className="setup-doc-grid">{items.map(item => <article className="setup-document-card" key={item.id}>
    <div className="setup-document-top"><span className="setup-doc-icon">{item.id === 'photo' || item.id === 'signature' ? <FileImage size={17}/> : <FileText size={17}/>}</span><span className={`setup-prep-badge prep-${statuses[item.id] || 'not-ready'}`}>{t(isBn, ({ 'not-ready': 'Not prepared', prepared: 'Prepared', update: 'Needs updating', 'not-needed': 'Not needed' } as const)[statuses[item.id] || 'not-ready'], ({ 'not-ready': 'প্রস্তুত নয়', prepared: 'প্রস্তুত', update: 'আপডেট দরকার', 'not-needed': 'প্রয়োজন নেই' } as const)[statuses[item.id] || 'not-ready'])}</span></div>
    <h4>{t(isBn, item.label, item.labelBn)}</h4><p className="setup-doc-hint">{t(isBn, item.hint, item.hintBn)}</p>
    <details className="setup-doc-details"><summary><BookOpen size={15}/>{t(isBn, 'Why and how to prepare', 'কেন দরকার ও কীভাবে প্রস্তুত করবেন')}</summary><div><b>{t(isBn, 'Why it may be needed', 'কেন লাগতে পারে')}</b><p>{t(isBn, item.guidance.why, item.guidance.whyBn)}</p><b>{t(isBn, 'How to obtain it', 'কীভাবে পাবেন')}</b><p>{t(isBn, item.guidance.how, item.guidance.howBn)}</p><b>{t(isBn, 'Preparation tips', 'প্রস্তুতির পরামর্শ')}</b><p>{t(isBn, item.guidance.prepare, item.guidance.prepareBn)}</p><dl className="setup-doc-facts"><div><dt>{t(isBn, 'Formats in FormSathi checker', 'FormSathi যাচাইয়ে ফরম্যাট')}</dt><dd>{item.formats.join(', ')} · {t(isBn, 'Provider may differ', 'প্রদানকারীর নিয়ম আলাদা হতে পারে')}</dd></div><div><dt>{t(isBn, 'File size', 'ফাইলের মাপ')}</dt><dd>{t(isBn, `Checker limit: ${item.checkerMaxMb} MB. Provider-specific limit is not verified.`, `যাচাইয়ের সীমা: ${item.checkerMaxMb} MB। প্রদানকারীর নির্দিষ্ট সীমা যাচাই করা হয়নি।`)}</dd></div><div><dt>{t(isBn, 'Validity', 'মেয়াদ')}</dt><dd>{item.verifiedFileRule?.validity || t(isBn, 'No verified validity rule is configured. Check the current notice.', 'যাচাই করা মেয়াদের নিয়ম নেই। বর্তমান বিজ্ঞপ্তি দেখুন।')}</dd></div></dl>{app.officialSource ? <a className="setup-doc-official" href={app.officialSource.url} target="_blank" rel="noreferrer"><ShieldCheck size={14}/>{t(isBn, app.officialSource.label, app.officialSource.labelBn)}</a> : <span className="setup-no-source"><CircleAlert size={14}/>{t(isBn, 'Select the exact provider to get its official link.', 'সরকারি লিংক পেতে নির্দিষ্ট প্রদানকারী বেছে নিন।')}</span>}</div></details>
    <label className="setup-doc-status">{t(isBn, 'Preparation status', 'প্রস্তুতির অবস্থা')}<select value={statuses[item.id] || 'not-ready'} onChange={event => onStatusChange(item.id, event.target.value as PreparationStatus)}><option value="not-ready">{t(isBn, 'Not prepared', 'প্রস্তুত নয়')}</option><option value="prepared">{t(isBn, 'Prepared', 'প্রস্তুত')}</option><option value="update">{t(isBn, 'Needs updating', 'আপডেট দরকার')}</option><option value="not-needed">{t(isBn, 'Not needed for my case', 'আমার ক্ষেত্রে লাগবে না')}</option></select></label>
    <button className="setup-prepare-button" onClick={() => onOpenToolkit()}><FileImage size={15}/>{t(isBn, 'Prepare with toolkit', 'টুলকিটে প্রস্তুত করুন')} <ArrowRight size={14}/></button>
  </article>)}</div></section>
}

function ReportMetric({ label, value }: { label: string; value: number }) { return <div className="setup-report-metric"><strong>{value}</strong><span>{label}</span></div> }

