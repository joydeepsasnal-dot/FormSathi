import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, ClipboardCheck, FileCheck2, FileImage, FileText, RefreshCw, ShieldCheck, Trash2, Upload, X } from 'lucide-react'
import { applicationRequirements, type ApplicationKind, type DocumentRequirement } from './data/documentRequirements'

type ChecklistStatus = 'available' | 'missing' | 'updating' | 'review'
type ValidationStatus = 'passed' | 'warning' | 'failed' | 'manual'
type FieldCheck = { name: boolean | null; dateOfBirth: boolean | null; readableText: boolean }
type ValidationResult = { status: ValidationStatus; reason: string; fix: string; pageCount?: number; dimensions?: string; blurScore?: number }
export type DocumentReadiness = {
  applicationId: ApplicationKind
  starterCount: number
  availableCount: number
  missingCount: number
  correctionCount: number
  manualCount: number
  inspectedCount: number
}
type FileRecord = {
  file: File
  previewUrl: string
  status: ChecklistStatus
  result: ValidationResult
  fieldCheck: FieldCheck
  checkedName: string
  checkedDob: string
  ocrBusy?: boolean
  ocrProgress?: number
  error?: string
}
type TesseractWorker = { recognize: (source: CanvasImageSource) => Promise<{ data: { text: string } }>; terminate: () => Promise<void> }
type TesseractApi = { createWorker: (language: string, oem?: number, options?: Record<string, unknown>) => Promise<TesseractWorker> }
declare global { interface Window { Tesseract?: TesseractApi } }

const allowedExtensions = new Set(['pdf', 'jpg', 'jpeg', 'png'])
const tr = (isBn: boolean, en: string, bn: string) => isBn ? bn : en

let tesseractPromise: Promise<TesseractApi> | undefined
function loadTesseract(): Promise<TesseractApi> {
  if (window.Tesseract) return Promise.resolve(window.Tesseract)
  if (!tesseractPromise) tesseractPromise = new Promise<TesseractApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-formsathi-ocr]')
    const script = existing || document.createElement('script')
    const onLoad = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('The OCR engine did not load. Check your internet connection and try again.'))
    const onError = () => reject(new Error('Could not download the on-device OCR engine. Your file was not sent anywhere.'))
    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })
    if (!existing) {
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'
      script.async = true
      script.dataset.formsathiOcr = 'true'
      document.head.appendChild(script)
    }
    if (existing && window.Tesseract) onLoad()
  }).catch(error => { tesseractPromise = undefined; throw error })
  return tesseractPromise
}

function normaliseName(value: string) { return value.normalize('NFKD').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ') }
function findDateKey(value: string): string | null {
  value = value.replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))
  const patterns = [/(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})/g, /(\d{4})[/.\- ](\d{1,2})[/.\- ](\d{1,2})/g]
  for (let index = 0; index < patterns.length; index++) {
    for (const match of value.matchAll(patterns[index])) {
      const parts = match.slice(1).map(Number)
      const [year, month, day] = index === 0 ? [parts[2], parts[1], parts[0]] : parts
      const date = new Date(Date.UTC(year, month - 1, day))
      if (date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    }
  }
  return null
}
function compareFields(text: string, expectedName: string, expectedDob: string): FieldCheck {
  const normalText = normaliseName(text)
  const name = normaliseName(expectedName)
  const extractedDate = findDateKey(text)
  const expectedDate = expectedDob ? findDateKey(expectedDob.replace(/-/g, '/')) : null
  return {
    name: name ? normalText.includes(name) : null,
    dateOfBirth: expectedDate ? extractedDate === expectedDate : null,
    readableText: normalText.length > 12,
  }
}
function fileExtension(name: string) { return name.split('.').pop()?.toLocaleLowerCase() || '' }
async function measureCanvas(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context || canvas.width < 1 || canvas.height < 1) return { inkRatio: 0, blurScore: 0 }
  const maxEdge = 640
  const scale = Math.min(1, maxEdge / Math.max(canvas.width, canvas.height))
  const width = Math.max(1, Math.round(canvas.width * scale))
  const height = Math.max(1, Math.round(canvas.height * scale))
  const sample = document.createElement('canvas')
  sample.width = width; sample.height = height
  const sampleContext = sample.getContext('2d', { willReadFrequently: true })
  if (!sampleContext) return { inkRatio: 0, blurScore: 0 }
  sampleContext.drawImage(canvas, 0, 0, width, height)
  const pixels = sampleContext.getImageData(0, 0, width, height).data
  const gray = new Uint8Array(width * height)
  let ink = 0
  for (let p = 0, i = 0; p < pixels.length; p += 4, i++) {
    const value = Math.round(pixels[p] * .299 + pixels[p + 1] * .587 + pixels[p + 2] * .114)
    gray[i] = value
    if (value < 232) ink++
  }
  let sum = 0, sumSquares = 0, count = 0
  for (let y = 1; y < height - 1; y += 2) for (let x = 1; x < width - 1; x += 2) {
    const i = y * width + x
    const laplacian = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - width] - gray[i + width]
    sum += laplacian; sumSquares += laplacian * laplacian; count++
  }
  const average = count ? sum / count : 0
  const blurScore = count ? sumSquares / count - average * average : 0
  return { inkRatio: ink / (width * height), blurScore }
}
function makeResult(status: ValidationStatus, reason: string, fix: string, extras: Partial<ValidationResult> = {}): ValidationResult {
  return { status, reason, fix, ...extras }
}
function analyseFieldResult(base: ValidationResult, fieldCheck: FieldCheck, expectedName: string, expectedDob: string): ValidationResult {
  if (base.status === 'failed') return base
  if (!expectedName && !expectedDob) return base
  const metrics = { pageCount: base.pageCount, dimensions: base.dimensions, blurScore: base.blurScore }
  if (!fieldCheck.readableText) return makeResult('manual', 'The file did not contain enough readable text to compare your details.', 'Check the name and date yourself, or use the on-device OCR button for a scan.', metrics)
  const mismatchedName = !!expectedName && fieldCheck.name === false
  const mismatchedDob = !!expectedDob && fieldCheck.dateOfBirth === false
  if (mismatchedName || mismatchedDob) return makeResult('warning', 'Text recognition could not find one or more details exactly as entered. This can happen because of scan quality or different spelling.', 'Compare the document with the application. Correct the typed details or replace the file if it is the wrong document.', metrics)
  return base
}

async function inspectFile(file: File, requirement: DocumentRequirement, expectedName: string, expectedDob: string): Promise<{ result: ValidationResult; fieldCheck: FieldCheck }> {
  if (file.size === 0) return { result: makeResult('failed', 'This file is empty (0 bytes).', 'Choose the original document again and confirm it opens on your device.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
  if (file.size > requirement.checkerMaxMb * 1024 * 1024) return { result: makeResult('failed', `The file is larger than FormSathi's ${requirement.checkerMaxMb} MB checker limit.`, 'Use the Document tools to reduce the file size, then replace it. The provider may have a different upload limit.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
  const ext = fileExtension(file.name)
  if (!allowedExtensions.has(ext)) return { result: makeResult('failed', 'This file format is not supported.', 'Choose a PDF, JPG, JPEG or PNG file.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const pdfSignature = new TextDecoder().decode(bytes).startsWith('%PDF-')
  const jpgSignature = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  const pngSignature = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  if ((ext === 'pdf' && !pdfSignature) || (['jpg', 'jpeg'].includes(ext) && !jpgSignature) || (ext === 'png' && !pngSignature)) return { result: makeResult('failed', 'The file name and file contents do not match, or the file is damaged.', 'Re-export the original as PDF, JPG or PNG and upload it again.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }

  if (pdfSignature) {
    try {
      const pdfjs = await import('pdfjs-dist')
      const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
      pdfjs.GlobalWorkerOptions.workerSrc = worker
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
      if (!pdf.numPages) return { result: makeResult('failed', 'No pages were found in this PDF.', 'Export the document again with at least one page.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
      const chunks: string[] = []
      for (let pageNumber = 1; pageNumber <= Math.min(pdf.numPages, 3); pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const textContent = await page.getTextContent()
        chunks.push(textContent.items.map(item => 'str' in item ? item.str : '').join(' '))
        if (pageNumber === 1) {
          const baseViewport = page.getViewport({ scale: 1 })
          if (baseViewport.width * baseViewport.height > 12_000_000) return { result: makeResult('manual', 'This PDF page is too large for a safe preview check on this device.', 'Open the document in a PDF reader and confirm that the page is readable.'), fieldCheck: { name: null, dateOfBirth: null, readableText: normaliseName(chunks[0]).length > 12 } }
          const viewport = page.getViewport({ scale: 1.1 })
          const canvas = document.createElement('canvas')
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height)
          const context = canvas.getContext('2d')
          if (!context) throw new Error('Could not read the first page.')
          await page.render({ canvasContext: context, viewport }).promise
          const quality = await measureCanvas(canvas)
          const fieldCheck = compareFields(chunks[0], expectedName, expectedDob)
          if (quality.inkRatio < .001) return { result: makeResult('failed', 'The first page looks blank or empty.', 'Check that the right pages were scanned, then export the PDF again.', { pageCount: pdf.numPages, dimensions: `${Math.round(viewport.width / 1.25)} × ${Math.round(viewport.height / 1.25)} pt` }), fieldCheck }
          const result = quality.blurScore < 18
            ? makeResult('warning', 'This PDF opens, but its first page may be blurry or faint.', 'Zoom in and check names, numbers and seals. Scan it again if details are hard to read.', { pageCount: pdf.numPages, dimensions: `${Math.round(viewport.width / 1.25)} × ${Math.round(viewport.height / 1.25)} pt`, blurScore: quality.blurScore })
            : makeResult('passed', `The PDF opens and contains ${pdf.numPages} page${pdf.numPages === 1 ? '' : 's'}. The first page has visible content.`, 'Check every page and confirm the provider accepts this document and file size.', { pageCount: pdf.numPages, dimensions: `${Math.round(viewport.width / 1.25)} × ${Math.round(viewport.height / 1.25)} pt`, blurScore: quality.blurScore })
          const combined = chunks.join(' ')
          const allFieldChecks = compareFields(combined, expectedName, expectedDob)
          return { result: analyseFieldResult(result, allFieldChecks, expectedName, expectedDob), fieldCheck: { ...allFieldChecks, readableText: normaliseName(combined).length > 12 } }
        }
      }
      return { result: makeResult('manual', 'The PDF opened, but its first page could not be checked.', 'Open the preview and confirm all pages are readable.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    } catch {
      return { result: makeResult('failed', 'This PDF could not be opened. It may be damaged, encrypted or incomplete.', 'Open it in a PDF reader. If it does not open, download or scan it again.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    }
  }
  try {
    const image = await createImageBitmap(file)
    if (image.width * image.height > 40_000_000) {
      const dimensions = `${image.width} × ${image.height} px`
      image.close()
      return { result: makeResult('manual', `This image is too large (${dimensions}) for a safe automatic quality check on this device.`, 'Open it in an image viewer and check it manually, or use a smaller scan.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    }
    const canvas = document.createElement('canvas')
    canvas.width = image.width; canvas.height = image.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Could not inspect this image.')
    context.drawImage(image, 0, 0)
    image.close()
    const quality = await measureCanvas(canvas)
    if (quality.inkRatio < .001) return { result: makeResult('failed', 'This image looks blank or empty.', 'Choose the photo or scan that shows the complete document.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    if (canvas.width < 300 || canvas.height < 300) return { result: makeResult('warning', `The image is small (${canvas.width} × ${canvas.height} pixels).`, 'Use a higher-resolution scan if text or photo details look unclear.', { dimensions: `${canvas.width} × ${canvas.height} px`, blurScore: quality.blurScore }), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    if (quality.blurScore < 18) return { result: makeResult('warning', 'The image may be blurry or faint. This is an automated estimate.', 'Zoom in and check the printed details. Take a clearer photo if any text is difficult to read.', { dimensions: `${canvas.width} × ${canvas.height} px`, blurScore: quality.blurScore }), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
    return { result: makeResult('passed', `The image opens and measures ${canvas.width} × ${canvas.height} pixels. It does not look blank.`, 'Check that the full document is visible and the provider accepts this image size.', { dimensions: `${canvas.width} × ${canvas.height} px`, blurScore: quality.blurScore }), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
  } catch {
    return { result: makeResult('failed', 'This image could not be opened or decoded.', 'Choose another copy or export the image again as JPG or PNG.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false } }
  }
}

const statusLabels: Record<ChecklistStatus, [string, string]> = {
  available: ['Available', 'আছে'], missing: ['Missing', 'নেই'], updating: ['Needs updating', 'আপডেট দরকার'], review: ['Needs review', 'যাচাই দরকার'],
}
const resultLabels: Record<ValidationStatus, [string, string]> = {
  passed: ['Passed', 'পাস'], warning: ['Warning', 'সতর্কতা'], failed: ['Failed', 'ব্যর্থ'], manual: ['Manual verification required', 'নিজে যাচাই দরকার'],
}

export default function DocumentChecker({ isBn, onBack, onOpenToolkit, initialApplicationId = 'scholarship', applicationLocked = false, onReadinessChange, onContinueToReport }: { isBn: boolean; onBack: () => void; onOpenToolkit: (file?: File) => void; initialApplicationId?: ApplicationKind; applicationLocked?: boolean; onReadinessChange?: (report: DocumentReadiness) => void; onContinueToReport?: () => void }) {
  const [applicationId, setApplicationId] = useState<ApplicationKind>(initialApplicationId)
  const [records, setRecords] = useState<Record<string, FileRecord>>({})
  const [expectedName, setExpectedName] = useState('')
  const [expectedDob, setExpectedDob] = useState('')
  const [message, setMessage] = useState('')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [ocrLanguage, setOcrLanguage] = useState<'eng' | 'ben'>('eng')
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const objectUrls = useRef(new Set<string>())
  const app = useMemo(() => applicationRequirements.find(item => item.id === applicationId)!, [applicationId])
  const coreDocuments = app.documents.filter(item => item.common)
  const availableCount = coreDocuments.filter(item => records[item.id]?.status === 'available' && records[item.id]?.result.status === 'passed').length
  const missingCount = coreDocuments.filter(item => !records[item.id] || records[item.id].status === 'missing').length
  const correctionCount = coreDocuments.filter(item => records[item.id]?.status === 'updating' || ['warning', 'failed'].includes(records[item.id]?.result.status || '')).length
  const manualCount = coreDocuments.filter(item => records[item.id]?.status === 'review' || records[item.id]?.result.status === 'manual').length
  const addressedCount = coreDocuments.length - missingCount
  const progress = coreDocuments.length ? Math.round(availableCount / coreDocuments.length * 100) : 0
  const readiness: DocumentReadiness = { applicationId, starterCount: coreDocuments.length, availableCount, missingCount, correctionCount, manualCount, inspectedCount: Object.values(records).filter(record => !!record.file.name).length }
  const nameChecks = Object.values(records).map(record => record.fieldCheck.name).filter((value): value is boolean => value !== null)
  const dateChecks = Object.values(records).map(record => record.fieldCheck.dateOfBirth).filter((value): value is boolean => value !== null)
  const possibleNameMismatch = !!expectedName && nameChecks.includes(true) && nameChecks.includes(false)
  const possibleDateMismatch = !!expectedDob && dateChecks.includes(true) && dateChecks.includes(false)

  useEffect(() => () => { objectUrls.current.forEach(url => URL.revokeObjectURL(url)); objectUrls.current.clear() }, [])
  useEffect(() => { onReadinessChange?.(readiness) }, [applicationId, availableCount, missingCount, correctionCount, manualCount, readiness.inspectedCount, onReadinessChange])
  const createPreview = (file: File) => { const url = URL.createObjectURL(file); objectUrls.current.add(url); return url }
  const releasePreview = (url: string) => { URL.revokeObjectURL(url); objectUrls.current.delete(url) }

  async function addFile(requirement: DocumentRequirement, file?: File) {
    if (!file) return
    if (!allowedExtensions.has(fileExtension(file.name))) { setMessage(tr(isBn, 'Choose a PDF, JPG, JPEG or PNG file.', 'PDF, JPG, JPEG অথবা PNG ফাইল বেছে নিন।')); return }
    const previewUrl = createPreview(file)
    const initial: FileRecord = {
      file, previewUrl, status: 'available', result: makeResult('manual', 'Checking this file on your device…', 'Keep this page open while the check finishes.'),
      fieldCheck: { name: null, dateOfBirth: null, readableText: false }, checkedName: expectedName, checkedDob: expectedDob,
    }
    setRecords(previous => {
      const prior = previous[requirement.id]
      if (prior) releasePreview(prior.previewUrl)
      return { ...previous, [requirement.id]: initial }
    })
    setMessage('')
    const inspection = await inspectFile(file, requirement, expectedName, expectedDob)
    setRecords(previous => previous[requirement.id]?.file === file ? { ...previous, [requirement.id]: { ...previous[requirement.id], ...inspection } } : previous)
  }

  function removeFile(id: string) {
    setRecords(previous => {
      const item = previous[id]
      if (item) releasePreview(item.previewUrl)
      const next = { ...previous }; delete next[id]; return next
    })
    if (previewId === id) setPreviewId(null)
  }

  async function recheck(requirement: DocumentRequirement) {
    const record = records[requirement.id]
    if (!record) return
    setRecords(previous => ({ ...previous, [requirement.id]: { ...previous[requirement.id], result: makeResult('manual', 'Checking this file on your device…', 'Keep this page open while the check finishes.') } }))
    const inspection = await inspectFile(record.file, requirement, expectedName, expectedDob)
    setRecords(previous => previous[requirement.id]?.file === record.file ? { ...previous, [requirement.id]: { ...previous[requirement.id], ...inspection, checkedName: expectedName, checkedDob: expectedDob } } : previous)
  }

  async function runOcr(requirement: DocumentRequirement) {
    const record = records[requirement.id]
    if (!record) return
    setRecords(previous => ({ ...previous, [requirement.id]: { ...previous[requirement.id], ocrBusy: true, ocrProgress: 0, error: undefined } }))
    let worker: TesseractWorker | undefined
    try {
      const api = await loadTesseract()
      const language = ocrLanguage
      worker = await api.createWorker(language, 1, {
        workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
        corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.0.0',
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        logger: (event: { status?: string; progress?: number }) => {
          if (typeof event.progress === 'number') setRecords(previous => previous[requirement.id]?.file === record.file ? { ...previous, [requirement.id]: { ...previous[requirement.id], ocrProgress: Math.round(event.progress! * 100) } } : previous)
        },
      })
      let source: CanvasImageSource
      if (fileExtension(record.file.name) === 'pdf') {
        const pdfjs = await import('pdfjs-dist')
        const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
        const pdf = await pdfjs.getDocument({ data: new Uint8Array(await record.file.arrayBuffer()) }).promise
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 2 })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height)
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Could not prepare the first page for OCR.')
        await page.render({ canvasContext: context, viewport }).promise
        source = canvas
      } else source = await createImageBitmap(record.file)
      const recognised = await worker.recognize(source)
      if (source instanceof ImageBitmap) source.close()
      const fieldCheck = compareFields(recognised.data.text || '', expectedName, expectedDob)
      setRecords(previous => {
        if (previous[requirement.id]?.file !== record.file) return previous
        const current = previous[requirement.id]
        let nextResult = current.result
        if (!fieldCheck.readableText) nextResult = makeResult('manual', 'OCR could not read enough text to compare the details.', 'Check the document manually. A clearer scan may help.')
        else if ((expectedName && fieldCheck.name === false) || (expectedDob && fieldCheck.dateOfBirth === false)) nextResult = makeResult('warning', 'OCR could not find one or more entered details exactly. Recognition can miss text or spelling variations.', 'Compare the visible document yourself and correct any typing errors before continuing.')
        else if (expectedName || expectedDob) nextResult = makeResult('passed', 'OCR found the entered name and/or date on the first page. This is a text match only.', 'Confirm the details visually; a text match does not prove authenticity or acceptance.')
        else nextResult = makeResult('manual', 'OCR ran on the first page. No comparison details were entered.', 'Check the name and dates against your application yourself.')
        return { ...previous, [requirement.id]: { ...current, result: nextResult, fieldCheck, checkedName: expectedName, checkedDob: expectedDob, ocrBusy: false, ocrProgress: 100 } }
      })
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'OCR could not run.'
      setRecords(previous => previous[requirement.id]?.file === record.file ? { ...previous, [requirement.id]: { ...previous[requirement.id], error: detail, ocrBusy: false } } : previous)
    } finally { await worker?.terminate().catch(() => undefined) }
  }

  function changeApplication(next: ApplicationKind) {
    if (next === applicationId) return
    if (Object.keys(records).length && !window.confirm(tr(isBn, 'Changing the application clears the files from this checklist. Continue?', 'আবেদন বদলালে এই তালিকার ফাইলগুলি মুছে যাবে। এগোবেন?'))) return
    Object.values(records).forEach(record => releasePreview(record.previewUrl))
    setRecords({}); setPreviewId(null); setApplicationId(next); setMessage('')
  }

  return <main className="page-wrap inner-page document-checker" aria-labelledby="document-checker-title">
    <button className="back-link" onClick={onBack}><ArrowLeft size={16}/>{tr(isBn, 'Back to FormSathi', 'FormSathi-তে ফিরুন')}</button>
    <div className="inner-heading checker-heading">
      <span className="eyebrow"><span className="eyebrow-dot"/>{tr(isBn, 'YOUR FILES STAY ON THIS DEVICE', 'আপনার ফাইল এই ডিভাইসেই থাকে')}</span>
      <h1 id="document-checker-title">{tr(isBn, 'Check your documents', 'আপনার নথি যাচাই করুন')} <em>{tr(isBn, 'before you apply.', 'আবেদনের আগে।')}</em></h1>
      <p>{tr(isBn, 'Check file quality, organise the requirements and review details before you open an official application.', 'সরকারি আবেদন খোলার আগে ফাইলের মান ও প্রয়োজনীয় নথি গুছিয়ে নিন।')}</p>
    </div>

    <section className="checker-privacy" aria-label={tr(isBn, 'Privacy information', 'গোপনীয়তার তথ্য')}>
      <span className="checker-privacy-icon"><ShieldCheck size={20}/></span>
      <div><strong>{tr(isBn, 'Private, on-device checks', 'ব্যক্তিগত, ডিভাইসেই যাচাই')}</strong><p>{tr(isBn, 'Files are processed in this browser and are not saved by FormSathi. OCR downloads its engine and language data; your document stays on this device. Automated checks cannot confirm authenticity or guarantee official acceptance.', 'ফাইল এই ব্রাউজারেই যাচাই হয়, FormSathi-তে সংরক্ষিত হয় না। OCR-এর ইঞ্জিন ও ভাষার তথ্য ডাউনলোড হয়; আপনার নথি এই ডিভাইসেই থাকে। স্বয়ংক্রিয় যাচাই নথির সত্যতা বা সরকারি গ্রহণযোগ্যতার নিশ্চয়তা দেয় না।')}</p></div>
    </section>

    <section className="checker-application checker-panel">
      <div className="checker-step-heading"><span className="checker-step-number">1</span><div><h2>{tr(isBn, 'Choose your application', 'আবেদন বেছে নিন')}</h2><p>{tr(isBn, 'We will make a starter checklist for this type.', 'এই ধরনের জন্য একটি প্রাথমিক তালিকা তৈরি হবে।')}</p></div></div>
      <label className="form-label checker-app-select">{tr(isBn, 'Application type', 'আবেদনের ধরন')}<select value={applicationId} disabled={applicationLocked} onChange={event => changeApplication(event.target.value as ApplicationKind)}>{applicationRequirements.map(item => <option key={item.id} value={item.id}>{tr(isBn, item.label, item.labelBn)}</option>)}</select></label>
      <p className="checker-source-note"><CircleAlert size={16}/>{tr(isBn, app.sourceNote, app.sourceNoteBn)}</p>
    </section>

    <section className="checker-identity checker-panel">
      <div className="checker-step-heading"><span className="checker-step-number checker-step-soft"><FileCheck2 size={17}/></span><div><h2>{tr(isBn, 'Optional detail comparison', 'ঐচ্ছিক তথ্য মিলিয়ে দেখা')}</h2><p>{tr(isBn, 'Enter details as printed on your application. They are compared in memory only.', 'আবেদনে যেমন আছে তেমন লিখুন। তথ্য শুধু ডিভাইসের মেমরিতে মিলিয়ে দেখা হবে।')}</p></div></div>
      <div className="checker-identity-fields">
        <label className="form-label">{tr(isBn, 'Applicant name', 'আবেদনকারীর নাম')}<input type="text" autoComplete="off" value={expectedName} onChange={event => setExpectedName(event.target.value)} placeholder={tr(isBn, 'Name as on the application (optional)', 'আবেদনে থাকা নাম (ঐচ্ছিক)')}/></label>
        <label className="form-label">{tr(isBn, 'Date of birth', 'জন্মতারিখ')}<input type="date" value={expectedDob} onChange={event => setExpectedDob(event.target.value)}/></label>
      </div>
      <small className="checker-no-id">{tr(isBn, 'Do not enter Aadhaar, PAN, bank numbers, passwords or OTPs here.', 'এখানে আধার, PAN, ব্যাঙ্ক নম্বর, পাসওয়ার্ড বা OTP লিখবেন না।')}</small>
    </section>

    <section className="checker-list-section" aria-labelledby="checker-documents-title">
      <div className="checker-list-title"><div><span className="eyebrow"><span className="eyebrow-dot"/>{tr(isBn, 'YOUR CHECKLIST', 'আপনার তালিকা')}</span><h2 id="checker-documents-title">{tr(isBn, 'Documents to prepare', 'যে নথি তৈরি রাখবেন')}</h2><p>{tr(isBn, 'Add a file to check if it opens and looks readable. You can set a status yourself.', 'ফাইল খুলছে ও পড়া যাচ্ছে কি না দেখুন। চাইলে নিজেই অবস্থা বেছে নিন।')}</p></div><span className="checker-count-pill">{tr(isBn, `${availableCount} of ${coreDocuments.length} common items ready`, `${coreDocuments.length}টি সাধারণ নথির মধ্যে ${availableCount}টি তৈরি`)}</span></div>
      <div className="checker-progress" role="progressbar" aria-label={tr(isBn, 'Common starter documents available', 'সাধারণ প্রাথমিক নথি তৈরি')} aria-valuemin={0} aria-valuemax={coreDocuments.length} aria-valuenow={availableCount}><span style={{ width: `${progress}%` }}/></div>
      <p className="checker-progress-caption">{tr(isBn, `${addressedCount} checked · ${missingCount} missing`, `${addressedCount}টি দেখা হয়েছে · ${missingCount}টি নেই`)}</p>

      {message && <div className="checker-message" role="alert"><CircleAlert size={17}/>{message}<button onClick={() => setMessage('')} aria-label={tr(isBn, 'Dismiss', 'বন্ধ করুন')}><X size={15}/></button></div>}
      <div className="checker-doc-groups">
        {([true, false] as const).map(common => <div className="checker-doc-group" key={String(common)}>
          <h3>{common ? tr(isBn, 'Common starter documents', 'সাধারণ প্রাথমিক নথি') : tr(isBn, 'May be requested', 'চাওয়া হতে পারে')}<span>{app.documents.filter(item => item.common === common).length}</span></h3>
          <div className="checker-doc-grid">{app.documents.filter(item => item.common === common).map((item, index) => {
            const record = records[item.id]
            const status = record?.status || 'missing'
            const needsRecheck = !!record && (record.checkedName !== expectedName || record.checkedDob !== expectedDob)
            const isDragging = draggingId === item.id
            return <article key={item.id} className={`checker-doc-card ${isDragging ? 'dragging' : ''} ${record?.result.status === 'failed' ? 'has-failure' : ''}`} onDragOver={event => { event.preventDefault(); setDraggingId(item.id) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDraggingId(null) }} onDrop={event => { event.preventDefault(); setDraggingId(null); void addFile(item, event.dataTransfer.files[0]) }}>
              <div className="checker-doc-card-top"><span className="checker-doc-icon">{item.label.toLowerCase().includes('photo') ? <FileImage size={18}/> : <FileText size={18}/>}</span><span className={`checker-status status-${status}`}>{tr(isBn, statusLabels[status][0], statusLabels[status][1])}</span></div>
              <h4>{index + 1}. {tr(isBn, item.label, item.labelBn)}</h4>
              <p>{tr(isBn, item.hint, item.hintBn)}</p>
              <label className="form-label checker-status-select">{tr(isBn, 'Checklist status', 'তালিকার অবস্থা')}<select value={status} onChange={event => setRecords(previous => ({ ...previous, [item.id]: previous[item.id] ? { ...previous[item.id], status: event.target.value as ChecklistStatus } : { file: new File([], ''), previewUrl: '', status: event.target.value as ChecklistStatus, result: makeResult('manual', 'No file was uploaded for automatic checks.', 'Add the document to inspect it.'), fieldCheck: { name: null, dateOfBirth: null, readableText: false }, checkedName: '', checkedDob: '' } }))}>{(['available', 'missing', 'updating', 'review'] as ChecklistStatus[]).map(value => <option key={value} value={value}>{tr(isBn, statusLabels[value][0], statusLabels[value][1])}</option>)}</select></label>
              {record?.file.name && <div className="checker-file-line"><span className="checker-file-name" title={record.file.name}><FileCheck2 size={15}/>{record.file.name}</span><span>{(record.file.size / 1024).toFixed(1)} KB</span></div>}
              {!record?.file.name && status === 'missing' && <div className="checker-result result-failed"><strong>{tr(isBn, resultLabels.failed[0], resultLabels.failed[1])}</strong><p>{tr(isBn, 'No file is attached, so this document could not be checked.', 'ফাইল যোগ করা নেই, তাই নথি যাচাই করা যায়নি।')}</p><small>{tr(isBn, 'Choose a file to run the local checks.', 'ডিভাইসে যাচাই করতে একটি ফাইল বেছে নিন।')}</small></div>}
              {!record?.file.name && status !== 'missing' && <div className="checker-result result-manual"><strong>{tr(isBn, resultLabels.manual[0], resultLabels.manual[1])}</strong><p>{tr(isBn, 'You marked this item, but no file is attached for an automatic check.', 'আপনি অবস্থা চিহ্নিত করেছেন, কিন্তু স্বয়ংক্রিয় যাচাইয়ের জন্য ফাইল যোগ করা নেই।')}</p><small>{tr(isBn, 'Add the file to inspect it in this browser.', 'এই ব্রাউজারে যাচাই করতে ফাইল যোগ করুন।')}</small></div>}
              <div className="checker-upload-row"><label className="checker-upload-label"><Upload size={16}/>{record?.file.name ? tr(isBn, 'Replace file', 'ফাইল বদলান') : tr(isBn, 'Choose file', 'ফাইল বেছে নিন')}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={event => { void addFile(item, event.target.files?.[0]); event.currentTarget.value = '' }}/></label><small>{tr(isBn, `${item.formats.join(', ')} · checker limit ${item.checkerMaxMb} MB`, `${item.formats.join(', ')} · যাচাইয়ের সীমা ${item.checkerMaxMb} MB`)}</small></div>
              {record?.file.name && <>
                <div className={`checker-result result-${record.result.status}`} role="status"><strong>{tr(isBn, resultLabels[record.result.status][0], resultLabels[record.result.status][1])}</strong><p>{record.result.reason}</p><small>{record.result.fix}</small>{(record.result.pageCount || record.result.dimensions) && <small className="checker-file-metrics">{record.result.pageCount ? `${tr(isBn, 'Pages', 'পাতা')}: ${record.result.pageCount}` : ''}{record.result.pageCount && record.result.dimensions ? ' · ' : ''}{record.result.dimensions ? `${tr(isBn, 'Size', 'মাপ')}: ${record.result.dimensions}` : ''}</small>}{record.fieldCheck.name !== null && expectedName && <small>{tr(isBn, 'Name text match', 'নামের লেখা মিল')}: {record.fieldCheck.name ? tr(isBn, 'Found', 'পাওয়া গেছে') : tr(isBn, 'Not found', 'পাওয়া যায়নি')}</small>}{record.fieldCheck.dateOfBirth !== null && expectedDob && <small>{tr(isBn, 'Date text match', 'তারিখের লেখা মিল')}: {record.fieldCheck.dateOfBirth ? tr(isBn, 'Found', 'পাওয়া গেছে') : tr(isBn, 'Not found', 'পাওয়া যায়নি')}</small>}</div>
                {record.error && <div className="checker-message compact" role="alert">{record.error}</div>}
                {needsRecheck && <button className="checker-inline-action" onClick={() => void recheck(item)}><RefreshCw size={14}/>{tr(isBn, 'Recheck with updated details', 'নতুন তথ্য দিয়ে আবার যাচাই করুন')}</button>}
                <div className="checker-file-actions"><button onClick={() => setPreviewId(previewId === item.id ? null : item.id)}><FileImage size={15}/>{tr(isBn, previewId === item.id ? 'Hide preview' : 'Preview', previewId === item.id ? 'প্রিভিউ বন্ধ' : 'প্রিভিউ')}</button><button onClick={() => void runOcr(item)} disabled={record.ocrBusy}><RefreshCw size={15} className={record.ocrBusy ? 'checker-spin' : ''}/>{record.ocrBusy ? `${tr(isBn, 'Reading', 'পড়ছে')} ${record.ocrProgress || 0}%` : tr(isBn, 'Run on-device OCR', 'ডিভাইসে OCR চালান')}</button><button className="checker-remove" onClick={() => removeFile(item.id)} aria-label={tr(isBn, `Remove ${item.label}`, `${item.labelBn} সরান`)}><Trash2 size={15}/>{tr(isBn, 'Remove', 'সরান')}</button></div>
                {record.ocrBusy && <div className="checker-progress checker-ocr-progress"><span style={{ width: `${record.ocrProgress || 0}%` }}/></div>}
              </>}
            </article>
          })}</div>
        </div>)}
      </div>
      {(possibleNameMismatch || possibleDateMismatch) && <div className="checker-consistency" role="status"><CircleAlert size={18}/><div><strong>{tr(isBn, 'Possible differences between files', 'ফাইলগুলির মধ্যে সম্ভাব্য অমিল')}</strong><p>{tr(isBn, 'Text recognition found your entered detail in some files but not others. This may be an OCR limitation, different document content or a spelling variation. Compare the originals yourself.', 'কিছু ফাইলে আপনার লেখা তথ্য পাওয়া গেছে, অন্যগুলিতে পাওয়া যায়নি। OCR-এর সীমাবদ্ধতা, নথির তথ্যের পার্থক্য বা বানানের ভিন্নতা হতে পারে। মূল কপিগুলি নিজে মিলিয়ে দেখুন।')}</p><small>{[possibleNameMismatch && tr(isBn, 'Name', 'নাম'), possibleDateMismatch && tr(isBn, 'date of birth', 'জন্মতারিখ')].filter(Boolean).join(' · ')}</small></div></div>}
      {previewId && records[previewId]?.file.name && <section className="checker-preview" aria-label={tr(isBn, 'Local document preview', 'ডিভাইসে নথির প্রিভিউ')}><div className="checker-preview-heading"><div><span className="eyebrow">{tr(isBn, 'LOCAL PREVIEW', 'ডিভাইসে প্রিভিউ')}</span><h3>{records[previewId].file.name}</h3></div><button onClick={() => setPreviewId(null)} aria-label={tr(isBn, 'Close preview', 'প্রিভিউ বন্ধ করুন')}><X size={18}/></button></div>{fileExtension(records[previewId].file.name) === 'pdf' ? <iframe src={records[previewId].previewUrl} title={`${records[previewId].file.name} local preview`}/> : <img src={records[previewId].previewUrl} alt={tr(isBn, 'Preview of the selected document stored on this device', 'এই ডিভাইসে থাকা বেছে নেওয়া নথির প্রিভিউ')}/>}<p>{tr(isBn, 'Preview is created locally in your browser.', 'প্রিভিউ আপনার ব্রাউজারেই তৈরি হয়।')}</p></section>}
      <p className="checker-drag-hint"><Upload size={15}/>{tr(isBn, 'You can also drag a file onto its document card. Expiry checks are only shown when a verified rule is configured; no expiry rule is assumed here.', 'নথির কার্ডে ফাইল টেনে আনতে পারেন। যাচাই করা নিয়ম থাকলেই মেয়াদ দেখা হয়; এখানে কোনো নিয়ম অনুমান করা হয়নি।')}</p>
    </section>

    <section className="checker-report checker-panel" aria-labelledby="checker-report-title">
      <div className="checker-step-heading"><span className="checker-step-number checker-step-soft"><ClipboardCheck size={17}/></span><div><h2 id="checker-report-title">{tr(isBn, 'Your document report', 'আপনার নথির রিপোর্ট')}</h2><p>{tr(isBn, 'A readiness summary for this device only.', 'শুধু এই ডিভাইসের জন্য প্রস্তুতির সারাংশ।')}</p></div></div>
      <div className="checker-report-grid">
        <ReportStat label={tr(isBn, 'Common items', 'সাধারণ নথি')} value={coreDocuments.length}/><ReportStat label={tr(isBn, 'Available', 'আছে')} value={availableCount}/><ReportStat label={tr(isBn, 'Missing', 'নেই')} value={missingCount}/><ReportStat label={tr(isBn, 'Needs correction', 'সংশোধন দরকার')} value={correctionCount}/><ReportStat label={tr(isBn, 'Manual verification', 'নিজে যাচাই')} value={manualCount}/>
      </div>
      <div className="checker-next-steps"><h3>{tr(isBn, 'Recommended next steps', 'পরবর্তী করণীয়')}</h3><ol>{missingCount > 0 && <li>{tr(isBn, `${missingCount} common starter item(s) are missing or not marked available.`, `${missingCount}টি সাধারণ প্রাথমিক নথি নেই বা তৈরি বলে চিহ্নিত নয়।`)}</li>}{correctionCount > 0 && <li>{tr(isBn, 'Replace or update documents marked with a warning or failure.', 'সতর্কতা বা ব্যর্থ দেখানো নথি বদলান বা আপডেট করুন।')}</li>}{manualCount > 0 && <li>{tr(isBn, 'Review items marked for manual verification against the original.', 'মূল কপির সঙ্গে নিজে যাচাই করার নথিগুলি মিলিয়ে দেখুন।')}</li>}{missingCount === 0 && correctionCount === 0 && manualCount === 0 && <li>{tr(isBn, 'Review every page and compare it with the official application instructions.', 'সব পাতা দেখে সরকারি আবেদনের নির্দেশনার সঙ্গে মিলিয়ে নিন।')}</li>}<li>{tr(isBn, 'Confirm current requirements, expiry rules and accepted file sizes on the official provider website.', 'সরকারি প্রদানকারীর ওয়েবসাইটে বর্তমান নিয়ম, মেয়াদ ও ফাইল সাইজ যাচাই করুন।')}</li></ol></div>
      <div className="checker-report-actions"><button className="outline-btn" onClick={() => onOpenToolkit()}><FileImage size={16}/>{tr(isBn, 'Prepare a document', 'নথি তৈরি করুন')}</button><button className="primary-cta" onClick={onBack}>{tr(isBn, 'Return to checklist', 'তালিকায় ফিরুন')} <ArrowRight size={15}/></button>{onContinueToReport && <button className="primary-cta checker-continue-report" onClick={onContinueToReport}>{tr(isBn, 'Generate final readiness report', 'শেষ প্রস্তুতি রিপোর্ট তৈরি করুন')} <ArrowRight size={15}/></button>}</div>
      <p className="checker-report-disclaimer"><CheckCircle2 size={15}/>{tr(isBn, 'A “Passed” result means only that a basic file check succeeded. It does not verify identity, authenticity, eligibility or acceptance.', '“পাস” মানে শুধু সাধারণ ফাইল যাচাই সফল। এটি পরিচয়, সত্যতা, যোগ্যতা বা গ্রহণযোগ্যতা যাচাই করে না।')}</p>
    </section>
  </main>
}

function ReportStat({ label, value }: { label: string; value: number }) { return <div className="checker-report-stat"><strong>{value}</strong><span>{label}</span></div> }

