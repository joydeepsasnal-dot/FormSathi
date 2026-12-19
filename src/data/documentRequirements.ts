export type ApplicationKind = 'scholarship' | 'government' | 'college' | 'examination' | 'employment'

export type DocumentRequirement = {
  id: string
  label: string
  labelBn: string
  hint: string
  hintBn: string
  required: boolean
  maxMb: number
  formats: readonly string[]
  /** Add only when the provider publishes a clear, verified validity rule. */
  validityRule?: { description: string; sourceUrl: string; checkedOn: string }
}

export type ApplicationRequirementSet = {
  id: ApplicationKind
  label: string
  labelBn: string
  description: string
  descriptionBn: string
  sourceNote: string
  sourceNoteBn: string
  documents: readonly DocumentRequirement[]
}

const imageOrPdf = ['PDF', 'JPG', 'JPEG', 'PNG'] as const

const document = (id: string, label: string, labelBn: string, hint: string, hintBn: string, required = true): DocumentRequirement => ({
  id, label, labelBn, hint, hintBn, required, maxMb: 10, formats: imageOrPdf,
})

/**
 * These are configurable starter checklists, not provider-issued requirements.
 * Keep validityRule unset until an official source and date have been verified.
 */
export const applicationRequirements: readonly ApplicationRequirementSet[] = [
  {
    id: 'scholarship', label: 'Scholarship application', labelBn: 'বৃত্তির আবেদন',
    description: 'A common starting checklist for scholarship applications.', descriptionBn: 'বৃত্তির আবেদনের জন্য একটি সাধারণ প্রাথমিক তালিকা।',
    sourceNote: 'Requirements vary by scholarship and academic year. Check the official notice before applying.',
    sourceNoteBn: 'বৃত্তি ও শিক্ষাবর্ষ অনুযায়ী নিয়ম বদলায়। আবেদনের আগে সরকারি বিজ্ঞপ্তি দেখুন।',
    documents: [
      document('photo', 'Recent photograph', 'সাম্প্রতিক ছবি', 'Use the size and background required by the official form.', 'সরকারি ফর্মে চাওয়া মাপ ও পটভূমি ব্যবহার করুন।'),
      document('marksheet', 'Latest marksheet', 'সর্বশেষ নম্বরপত্র', 'Keep all pages and marks clearly visible.', 'সব পাতা ও নম্বর স্পষ্ট রাখুন।'),
      document('income', 'Income certificate', 'আয়ের শংসাপত্র', 'Check the issuing authority and date rules in the notice.', 'বিজ্ঞপ্তিতে প্রদানকারী কর্তৃপক্ষ ও তারিখের নিয়ম দেখুন।'),
      document('bank', 'Bank account proof', 'ব্যাঙ্ক অ্যাকাউন্টের প্রমাণ', 'Use a page that clearly shows the account holder and bank details.', 'অ্যাকাউন্টধারী ও ব্যাঙ্কের তথ্য স্পষ্ট থাকা পাতা দিন।'),
      document('identity', 'Identity or address proof', 'পরিচয় বা ঠিকানার প্রমাণ', 'The accepted proof depends on the scholarship.', 'কোন প্রমাণ গ্রহণযোগ্য তা বৃত্তির নিয়মে দেখুন।'),
      document('caste', 'Category certificate', 'শ্রেণির শংসাপত্র', 'Optional unless your application category requires it.', 'আপনার আবেদন শ্রেণিতে প্রয়োজন না হলে ঐচ্ছিক।', false),
    ],
  },
  {
    id: 'government', label: 'Government service or scheme', labelBn: 'সরকারি পরিষেবা বা যোজনা',
    description: 'A general preparation list for a government application.', descriptionBn: 'সরকারি আবেদনের প্রস্তুতির সাধারণ তালিকা।',
    sourceNote: 'Each service has its own rules and accepted proof. Use the official portal checklist as final.',
    sourceNoteBn: 'প্রতিটি পরিষেবার নিয়ম ও গ্রহণযোগ্য প্রমাণ আলাদা। সরকারি পোর্টালের তালিকাই চূড়ান্ত।',
    documents: [
      document('identity', 'Identity proof', 'পরিচয়পত্র', 'Use only a proof accepted by the selected service.', 'নির্বাচিত পরিষেবায় গ্রহণযোগ্য পরিচয়পত্র দিন।'),
      document('address', 'Address proof', 'ঠিকানার প্রমাণ', 'Check whether the form asks for current or permanent address proof.', 'বর্তমান না স্থায়ী ঠিকানার প্রমাণ লাগবে তা দেখুন।'),
      document('photo', 'Photograph', 'ছবি', 'Match the official size and file instructions.', 'সরকারি মাপ ও ফাইল নির্দেশনা মেনে চলুন।'),
      document('bank', 'Bank details or proof', 'ব্যাঙ্কের তথ্য বা প্রমাণ', 'Only include this when the service asks for it.', 'পরিষেবায় চাইলে তবেই দিন।', false),
      document('supporting', 'Supporting certificate', 'সহায়ক শংসাপত্র', 'Add the certificate named in the official application.', 'সরকারি আবেদনে যে শংসাপত্র চেয়েছে সেটি দিন।', false),
    ],
  },
  {
    id: 'college', label: 'College admission', labelBn: 'কলেজে ভর্তি',
    description: 'A general checklist for preparing admission documents.', descriptionBn: 'ভর্তির নথি তৈরির একটি সাধারণ তালিকা।',
    sourceNote: 'Admission requirements differ by college, course and admission round. Confirm with the institution.',
    sourceNoteBn: 'কলেজ, কোর্স ও ভর্তি পর্ব অনুযায়ী নথি বদলায়। প্রতিষ্ঠানের নির্দেশনা যাচাই করুন।',
    documents: [
      document('class10', 'Class 10 marksheet or certificate', 'দশম শ্রেণির নম্বরপত্র বা শংসাপত্র', 'Keep the name and date of birth readable.', 'নাম ও জন্মতারিখ পড়ার মতো রাখুন।'),
      document('class12', 'Latest qualifying marksheet', 'সর্বশেষ যোগ্যতার নম্বরপত্র', 'Include every page requested by the college.', 'কলেজে চাওয়া প্রতিটি পাতা দিন।'),
      document('photo', 'Recent photograph', 'সাম্প্রতিক ছবি', 'Use the current admission instructions for dimensions.', 'বর্তমান ভর্তি নির্দেশনার মাপ ব্যবহার করুন।'),
      document('transfer', 'Transfer or school leaving certificate', 'ট্রান্সফার বা স্কুল ছাড়ার শংসাপত্র', 'Check whether the college needs the original at a later stage.', 'পরে মূল কপি লাগবে কি না কলেজে দেখুন।', false),
      document('category', 'Category or reservation certificate', 'শ্রেণি বা সংরক্ষণ শংসাপত্র', 'Optional unless you are applying under that category.', 'সেই শ্রেণিতে আবেদন না করলে ঐচ্ছিক।', false),
    ],
  },
  {
    id: 'examination', label: 'Examination application', labelBn: 'পরীক্ষার আবেদন',
    description: 'A general preparation list for an examination form.', descriptionBn: 'পরীক্ষার ফর্মের জন্য সাধারণ প্রস্তুতির তালিকা।',
    sourceNote: 'The exam notice controls photo, signature, eligibility and upload rules. Check it before submission.',
    sourceNoteBn: 'ছবি, স্বাক্ষর, যোগ্যতা ও আপলোডের নিয়ম পরীক্ষার বিজ্ঞপ্তিতে দেখুন।',
    documents: [
      document('photo', 'Recent photograph', 'সাম্প্রতিক ছবি', 'Follow the exam notice for file size and dimensions.', 'ফাইলের মাপ ও সাইজের জন্য পরীক্ষার বিজ্ঞপ্তি দেখুন।'),
      document('signature', 'Scanned signature', 'স্ক্যান করা স্বাক্ষর', 'Use a clear image of your own signature.', 'নিজের স্বাক্ষরের স্পষ্ট ছবি ব্যবহার করুন।'),
      document('identity', 'Identity proof', 'পরিচয়পত্র', 'Check which identity documents the exam accepts.', 'পরীক্ষায় কোন পরিচয়পত্র গ্রহণযোগ্য দেখুন।'),
      document('qualification', 'Qualification certificate or marksheet', 'যোগ্যতার শংসাপত্র বা নম্বরপত্র', 'Use the qualification named in the eligibility notice.', 'যোগ্যতার বিজ্ঞপ্তিতে উল্লেখিত নথি দিন।'),
      document('category', 'Category or disability certificate', 'শ্রেণি বা প্রতিবন্ধিতার শংসাপত্র', 'Optional unless you claim the relevant benefit.', 'সংশ্লিষ্ট সুবিধা দাবি না করলে ঐচ্ছিক।', false),
    ],
  },
  {
    id: 'employment', label: 'Job application', labelBn: 'চাকরির আবেদন',
    description: 'A general checklist for preparing job application files.', descriptionBn: 'চাকরির আবেদনের ফাইল তৈরির সাধারণ তালিকা।',
    sourceNote: 'The employer’s vacancy notice defines required documents, accepted formats and validity.',
    sourceNoteBn: 'কোন নথি, ফরম্যাট ও মেয়াদ লাগবে তা নিয়োগকর্তার বিজ্ঞপ্তিতে দেখুন।',
    documents: [
      document('resume', 'Resume or CV', 'রিজিউমে বা CV', 'Check whether the employer requests PDF or another format.', 'নিয়োগকর্তা PDF না অন্য ফরম্যাট চেয়েছে দেখুন।'),
      document('photo', 'Photograph', 'ছবি', 'Add one only when requested by the employer.', 'নিয়োগকর্তা চাইলে দিন।', false),
      document('education', 'Education certificates', 'শিক্ষাগত শংসাপত্র', 'Prepare the certificates relevant to the role.', 'পদের সঙ্গে সম্পর্কিত শংসাপত্র তৈরি রাখুন।'),
      document('identity', 'Identity proof', 'পরিচয়পত্র', 'Share it through the employer’s verified application channel.', 'যাচাই করা নিয়োগ চ্যানেলেই দিন।'),
      document('experience', 'Experience proof', 'অভিজ্ঞতার প্রমাণ', 'Optional unless the job notice asks for it.', 'চাকরির বিজ্ঞপ্তিতে চাইলে দিন।', false),
    ],
  },
]
