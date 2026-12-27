import rawRequirements from './documentRequirements.json'

export type ApplicationKind = 'scholarship' | 'government' | 'college' | 'examination' | 'employment'

export type DocumentGuidance = {
  why: string
  whyBn: string
  how: string
  howBn: string
  prepare: string
  prepareBn: string
}

export type VerifiedFileRule = {
  maxMb?: number
  formats?: readonly string[]
  validity?: string
  sourceUrl: string
  checkedOn: string
}

export type DocumentRequirement = {
  id: string
  label: string
  labelBn: string
  hint: string
  hintBn: string
  guidance: DocumentGuidance
  common: boolean
  checkerMaxMb: number
  formats: readonly string[]
  verifiedFileRule?: VerifiedFileRule
}

export type ApplicationRequirementSet = {
  id: ApplicationKind
  label: string
  labelBn: string
  description: string
  descriptionBn: string
  overview: string
  overviewBn: string
  eligibility: string
  eligibilityBn: string
  sourceNote: string
  sourceNoteBn: string
  officialSource: { label: string; labelBn: string; url: string } | null
  documents: readonly DocumentRequirement[]
}

type RawGuidance = Record<string, DocumentGuidance>
type RawRequirement = Omit<ApplicationRequirementSet, 'documents'> & {
  documents: Array<Omit<DocumentRequirement, 'guidance' | 'checkerMaxMb' | 'formats' | 'verifiedFileRule'> & { guidanceId: string }>
}
type RawRequirements = { guidance: RawGuidance; applications: RawRequirement[] }

const configuration = rawRequirements as RawRequirements
const checkerFormats = ['PDF', 'JPG', 'JPEG', 'PNG'] as const
const checkerMaxMb = 10

export const applicationRequirements: readonly ApplicationRequirementSet[] = configuration.applications.map(application => ({
  ...application,
  documents: application.documents.map(({ guidanceId, ...document }) => ({
    ...document,
    guidance: configuration.guidance[guidanceId],
    checkerMaxMb,
    formats: checkerFormats,
  })),
}))

