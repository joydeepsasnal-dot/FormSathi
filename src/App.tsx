import { type FormEvent, useEffect, useRef, useState } from 'react'
import DocumentChecker from './DocumentChecker'
import GuidedApplicationSetup from './GuidedApplicationSetup'
import { type ApplicationKind } from './data/documentRequirements'
import { type LucideIcon, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Atom, Award, BadgeCheck, Bell, BookOpen, Building2, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, CircleAlert, CircleHelp, ClipboardCheck, Download, FileCheck2, FileImage, FileText, Flame, Globe2, GraduationCap, Hammer, HandCoins, HeartHandshake, HeartPulse, House, ImagePlus, Languages, Leaf, Menu, MoreHorizontal, Moon, PiggyBank, Plus, Search, ShieldCheck, Sparkles, Sprout, Store, Sun, Trash2, Upload, Utensils, WalletCards, Wheat, X } from 'lucide-react'

type Page = 'home' | 'portals' | 'portal-detail' | 'scholarships' | 'guide' | 'setup' | 'toolkit' | 'ssc' | 'tracker' | 'checker'
type GuideTab = 'steps' | 'eligibility' | 'review'
type Scholarship = { id: string; title: string; provider: string; category: string; state: string; course: string; level: string; year: string; status: string; eligible: string; deadline?: string; url: string; eligibilityUrl?: string; color: string; icon: string }

const checkedOn = '26 Nov 2026'
const checkedOnISO = '2026-11-26'
const bengaliUI: Record<string, string> = {
  'YOUR APPLICATIONS': 'আপনার আবেদনগুলি', 'Keep your next': 'পরবর্তী ধাপটি রাখুন হাতের কাছে',
  'Track application stages and deadlines on this device. Use a nickname or a short reference hint, never a password, OTP or full identity number.': 'এই ডিভাইসে আবেদনের ধাপ ও শেষ তারিখ রাখুন। নামের বদলে ডাকনাম বা সংক্ষিপ্ত রেফারেন্স ব্যবহার করুন; পাসওয়ার্ড, OTP বা সম্পূর্ণ পরিচয় নম্বর দেবেন না।',
  'Watch for application scams.': 'আবেদন-সংক্রান্ত প্রতারণা থেকে সাবধান।', 'Use the official domain shown in FormSathi. No agent can guarantee approval for a fee; never share passwords, OTPs or full Aadhaar details.': 'FormSathi-তে দেখানো সরকারি ডোমেইন ব্যবহার করুন। টাকার বিনিময়ে অনুমোদনের নিশ্চয়তা কেউ দিতে পারে না; পাসওয়ার্ড, OTP বা সম্পূর্ণ আধার তথ্য কাউকে দেবেন না।',
  'Add an application': 'একটি আবেদন যোগ করুন', 'Only this browser stores these notes.': 'এই নোট শুধু এই ব্রাউজারেই সংরক্ষিত থাকে।',
  'Application or scheme name': 'আবেদন বা যোজনার নাম', 'Example: NSP scholarship': 'উদাহরণ: NSP বৃত্তি', 'Official provider': 'সরকারি প্রদানকারী', 'Example: National Scholarship Portal': 'উদাহরণ: National Scholarship Portal',
  'Short reference hint (optional)': 'সংক্ষিপ্ত রেফারেন্স (ঐচ্ছিক)', 'Example: ends in 42 — no full ID': 'উদাহরণ: শেষে ৪২ — সম্পূর্ণ ID নয়', 'Do not enter an Aadhaar number, password or OTP.': 'আধার নম্বর, পাসওয়ার্ড বা OTP লিখবেন না।',
  'Current stage': 'বর্তমান ধাপ', 'Deadline from provider': 'প্রদানকারীর দেওয়া শেষ তারিখ', 'Use the date shown on the official page.': 'সরকারি পাতায় দেখানো তারিখ ব্যবহার করুন।', 'Save application': 'আবেদন সংরক্ষণ করুন', 'SAVED ON THIS DEVICE': 'এই ডিভাইসে সংরক্ষিত', 'Application tracker': 'আবেদনের অগ্রগতি', 'Enable reminders': 'রিমাইন্ডার চালু করুন', 'Alerts enabled': 'সতর্কতা চালু আছে', 'Stage': 'ধাপ', 'No applications saved yet': 'এখনও কোনো আবেদন সংরক্ষিত নেই', 'Add one above to keep your progress and deadlines together.': 'অগ্রগতি ও শেষ তারিখ একসঙ্গে রাখতে উপরে একটি আবেদন যোগ করুন।', 'Data stays in this browser’s local storage. It is not sent to FormSathi.': 'তথ্য এই ব্রাউজারেই থাকে; FormSathi-তে পাঠানো হয় না।',
  'Smart field check': 'ফিল্ডের তথ্য যাচাই', 'Try a fictional value to catch common formatting mistakes before using the official form.': 'সরকারি ফর্ম ব্যবহারের আগে কাল্পনিক তথ্য দিয়ে সাধারণ ফরম্যাটের ভুল যাচাই করুন।', 'Field type': 'ফিল্ডের ধরন', 'Fictional example': 'কাল্পনিক উদাহরণ', 'Check format': 'ফরম্যাট যাচাই করুন', 'Format looks okay. Confirm the official form’s rules too.': 'ফরম্যাটটি ঠিক মনে হচ্ছে। সরকারি ফর্মের নিয়মও মিলিয়ে নিন।', 'Check this value against the field instructions and try again.': 'ফিল্ডের নির্দেশনার সঙ্গে মিলিয়ে আবার চেষ্টা করুন।', 'Use fictional values here. This practice check is not saved or sent.': 'এখানে কাল্পনিক তথ্য ব্যবহার করুন। এই যাচাই সংরক্ষণ বা পাঠানো হয় না।',
  'Name': 'নাম', 'Use letters and spaces, as shown on your document.': 'নথিতে যেমন আছে, অক্ষর ও ফাঁক ব্যবহার করুন।', 'Email': 'ইমেল', 'Check for one @ sign and a complete domain.': 'একটি @ চিহ্ন ও সম্পূর্ণ ডোমেইন আছে কি না দেখুন।', 'Mobile number': 'মোবাইল নম্বর', 'Example format only: 10 digits starting 6–9. Never share an OTP.': 'শুধু উদাহরণ: ৬–৯ দিয়ে শুরু ১০টি সংখ্যা। OTP কাউকে দেবেন না।', 'IFSC': 'IFSC', 'Pattern: 4 letters, zero, then 6 letters or digits.': 'ফরম্যাট: ৪টি অক্ষর, শূন্য, তারপর ৬টি অক্ষর বা সংখ্যা।', 'Percentage': 'শতাংশ', 'Enter a number from 0 to 100.': '০ থেকে ১০০-এর মধ্যে সংখ্যা লিখুন।',
  'Eligibility checker': 'যোগ্যতা যাচাই', 'Compare your study details with this listing’s broad profile. This is a first check, not a promise of eligibility.': 'আপনার পড়াশোনার তথ্যের সঙ্গে তালিকার সাধারণ শর্ত মিলিয়ে দেখুন। এটি প্রাথমিক যাচাই, যোগ্যতার নিশ্চয়তা নয়।', 'Official criteria · last checked': 'সরকারি শর্ত · সর্বশেষ যাচাই', 'Check official eligibility': 'সরকারি যোগ্যতার নিয়ম দেখুন', 'Use the official eligibility checker': 'সরকারি যোগ্যতা যাচাই ব্যবহার করুন',
  'Opportunity region': 'সুযোগের অঞ্চল', 'Choose region': 'অঞ্চল বেছে নিন', 'Study level': 'পড়াশোনার স্তর', 'Choose level': 'স্তর বেছে নিন', 'Course area': 'বিষয়ের ক্ষেত্র', 'Choose course': 'বিষয় বেছে নিন', 'Check listing fit': 'তালিকার সঙ্গে মিল দেখুন', 'Your answers match this listing’s broad region, level and course tags.': 'আপনার উত্তর তালিকার অঞ্চল, স্তর ও বিষয়ের সাধারণ তথ্যের সঙ্গে মেলে।', 'At least one answer differs from this listing’s tags. Recheck the official rules before deciding.': 'অন্তত একটি উত্তর তালিকার তথ্যের সঙ্গে মেলেনি। সিদ্ধান্তের আগে সরকারি নিয়ম আবার দেখুন।', 'The provider may apply other rules such as income, marks or category.': 'প্রদানকারী আয়, নম্বর বা শ্রেণির মতো অন্য নিয়মও প্রয়োগ করতে পারে।',
'Official page checked': 'সরকারি পাতা যাচাই করা হয়েছে', 'Review due': 'তথ্য পুনরায় যাচাই দরকার', 'Current portal lists 2025–26 instructions.': 'বর্তমান পোর্টালে ২০২৫–২৬ সালের নির্দেশনা আছে।', 'Rules, dates and availability can change. The official listing is the final source. When a date or eligibility rule is not confirmed there, we say so instead of guessing.': 'নিয়ম, তারিখ ও সুযোগ বদলাতে পারে। সরকারি তালিকাই চূড়ান্ত সূত্র। তারিখ বা যোগ্যতা নিশ্চিত না হলে আমরা অনুমান করি না।',
  'YOUR APPLICATION GUIDE': 'আপনার আবেদন নির্দেশিকা', 'YOUR PROGRESS': 'আপনার অগ্রগতি', 'complete': 'সম্পন্ন', 'Step-by-step': 'ধাপে ধাপে', 'Eligibility check': 'যোগ্যতা যাচাই', 'Final review': 'শেষবার যাচাই', 'Before you begin': 'শুরু করার আগে', 'A little preparation makes the form feel much easier.': 'আগে থেকে প্রস্তুতি নিলে ফর্ম পূরণ সহজ হয়।', 'Field-by-field tips': 'প্রতিটি ফিল্ডের পরামর্শ', 'Use these fictional examples as a guide. Never copy someone else’s details.': 'এই কাল্পনিক উদাহরণকে নির্দেশনা হিসেবে নিন। অন্যের তথ্য কপি করবেন না।', 'Take it one step at a time': 'একবারে একটি ধাপ করুন', 'Check off each step as you finish. Your progress stays on this device.': 'প্রতিটি ধাপ শেষে টিক দিন। অগ্রগতি এই ডিভাইসেই থাকবে।', 'Already submitted? Correction options by stage': 'জমা দিয়েছেন? ধাপ অনুযায়ী সংশোধনের উপায়', 'Read the provider’s official instructions': 'প্রদানকারীর সরকারি নির্দেশনা পড়ুন', 'Continue to final review': 'শেষ যাচাইয়ে যান', 'BEFORE YOU SUBMIT': 'জমা দেওয়ার আগে', 'One last, careful look.': 'শেষবার ভালো করে দেখে নিন।', 'Use this checklist to review your details before leaving FormSathi.': 'FormSathi ছাড়ার আগে এই তালিকা দিয়ে তথ্য যাচাই করুন।', 'Open official portal': 'সরকারি পোর্টাল খুলুন', 'Open official website': 'সরকারি ওয়েবসাইট খুলুন', 'Show me the steps': 'ধাপগুলো দেখান', 'Check official scheme info': 'সরকারি যোজনা তথ্য দেখুন', 'Search forms, schemes, portals and scholarships': 'ফর্ম, যোজনা, পোর্টাল ও বৃত্তি খুঁজুন', 'All services': 'সব পরিষেবা', 'Exams': 'পরীক্ষা', 'Government schemes': 'সরকারি যোজনা', 'Identity & other services': 'পরিচয় ও অন্যান্য পরিষেবা', 'Find your portal.': 'আপনার পোর্টাল খুঁজুন।', 'OPPORTUNITIES, MADE CLEAR': 'সুযোগ খুঁজুন সহজে', 'Find your scholarship.': 'আপনার বৃত্তি খুঁজুন।', 'Your filters': 'আপনার ফিল্টার', 'Clear all': 'সব মুছুন', 'Any state': 'যেকোনো রাজ্য', 'Any course': 'যেকোনো বিষয়', 'Any level': 'যেকোনো স্তর', 'Fresh or renewal': 'নতুন বা নবীকরণ', 'Fresh application': 'নতুন আবেদন', 'Renewal': 'নবীকরণ', 'Open guide': 'নির্দেশিকা খুলুন', 'Official source': 'সরকারি সূত্র', 'Start with a few details. Every listing links to its official source.': 'কিছু তথ্য দিয়ে শুরু করুন। প্রতিটি তালিকায় সরকারি সূত্রের লিংক আছে।',
  'DOCUMENT TOOLKIT · ON YOUR DEVICE': 'ডকুমেন্ট টুল · আপনার ডিভাইসে', 'Get your files form-ready.': 'ফাইল ফর্মের জন্য প্রস্তুত করুন।', 'Compress image': 'ছবি ছোট করুন', 'JPG ↔ PNG': 'JPG ↔ PNG', 'Photos to PDF': 'ছবি থেকে PDF', 'PDF page to image': 'PDF পাতা থেকে ছবি', 'Your files stay on this device.': 'আপনার ফাইল এই ডিভাইসেই থাকে।', 'Your preview': 'আপনার প্রিভিউ', 'Download': 'ডাউনলোড',
}
const uxBengali: Record<string, string> = {
  'Back to scholarships': 'বৃত্তির তালিকায় ফিরুন', 'Back home': 'হোমে ফিরুন',
  'Progress saved on this device': 'অগ্রগতি এই ডিভাইসে সংরক্ষিত',
  'Academic year': 'শিক্ষাবর্ষ', 'Official source': 'সরকারি সূত্র', 'Last checked': 'সর্বশেষ যাচাই',
  'Open guide': 'গাইড খুলুন', 'Track an application': 'আবেদনের অগ্রগতি দেখুন',
  'Official page checked': 'সরকারি পৃষ্ঠা যাচাই', 'Review due': 'আবার যাচাই করা প্রয়োজন',
  'Return to saved checklist': 'সংরক্ষিত তালিকায় ফিরুন',
  'Clear steps, every time': 'প্রতিটি ধাপে স্পষ্ট নির্দেশনা',
  'English & বাংলা · Your files stay yours': 'ইংরেজি ও বাংলা · আপনার ফাইল আপনারই',
}
const tr = (text: string, isBn: boolean) => isBn ? bengaliUI[text] || uxBengali[text] || text : text
const freshnessDays = Math.floor((Date.now() - new Date(`${checkedOnISO}T00:00:00`).getTime()) / 86400000)
const freshnessLabel = freshnessDays > 30 ? 'Review due' : 'Official page checked'
const scholarships: Scholarship[] = [
  { id: 'nsp', title: 'National Scholarship Portal', provider: 'Government of India', category: 'National', state: 'All India', course: 'All courses', level: 'School, UG, PG', year: '2026–27', status: 'Portal open · scheme dates differ', eligible: 'The portal is open for 2026–27. Eligibility and closing dates belong to each individual scheme; some schemes have already closed while others remain open.', url: 'https://scholarships.gov.in/Students', eligibilityUrl: 'https://scholarships.gov.in/scholarshipEligibility/', color: 'sage', icon: '✳' },
  { id: 'svmcm', title: 'Swami Vivekananda Merit-cum-Means', provider: 'Government of West Bengal', category: 'State', state: 'West Bengal', course: 'All courses', level: 'School, UG, PG, Research', year: '2025–26', status: 'Portal shows 2025–26 · no closing date listed', eligible: 'Official FAQ: West Bengal domicile; annual family income at most ₹2.5 lakh (income rule does not apply to K3). School/UG applicants generally need 60% with no year gap; PG thresholds differ by course. Check the exact course rule.', url: 'https://svmcm.wb.gov.in/', eligibilityUrl: 'https://svmcm.wb.gov.in/page/faq.php', color: 'lavender', icon: '✳' },
  { id: 'aikyashree', title: 'Aikyashree', provider: 'WBMDFC, West Bengal', category: 'State', state: 'West Bengal', course: 'All courses', level: 'School, UG, PG', year: 'Not confirmed on portal', status: 'Current session not confirmed', eligible: 'The currently accessible official material does not confirm one current-year rule set for every Aikyashree scheme. Select the specific scheme and confirm its current notice before relying on eligibility or dates.', url: 'https://wbmdfcscholarship.in/main/student_panel', eligibilityUrl: 'https://wbmdfcscholarship.in/main/student_panel', color: 'peach', icon: '✳' },
  { id: 'oasis', title: 'OASIS Post-matric & Pre-matric', provider: 'BCW Department, West Bengal', category: 'State', state: 'West Bengal', course: 'All courses', level: 'School, UG, PG', year: '2026–27', status: '2026–27 applications open', eligible: 'The official portal lists pre-matric and post-matric applications for SC, ST and OBC students. Exact class, income and document rules depend on the component; read its current notice.', url: 'https://www.oasis.wb.gov.in/', eligibilityUrl: 'https://www.oasis.wb.gov.in/', color: 'blue', icon: '✳' },
  { id: 'reliance', title: 'Reliance Foundation Undergraduate', provider: 'Reliance Foundation', category: 'Private', state: 'All India', course: 'All courses', level: 'UG', year: '2026–27', status: '2026–27 applications closed', eligible: 'Official 2026–27 criteria: resident Indian citizen; passed Class 12 with at least 60%; first-year regular full-time degree in any stream; household income below ₹15 lakh; mandatory aptitude test. Some course modes and degree lengths are excluded.', url: 'https://www.scholarships.reliancefoundation.org/UG_Scholarship', eligibilityUrl: 'https://www.scholarships.reliancefoundation.org/UG_Scholarship', color: 'yellow', icon: '✦' },
  { id: 'ashoka', title: 'Ashoka University Scholarships', provider: 'Ashoka University', category: 'University', state: 'Haryana', course: 'Arts, Science', level: 'UG', year: '2027–28 intake', status: '2027 undergraduate admission open', eligible: 'Ashoka lists merit and need-based awards for students admitted to its 2027 undergraduate class. Scholarship type and amount depend on the award; review the university’s current process.', url: 'https://www.ashoka.edu.in/admissions/scholarships/', eligibilityUrl: 'https://www.ashoka.edu.in/admissions/scholarships/', color: 'lavender', icon: '✳' },
  { id: 'reliance-pg', title: 'Reliance Foundation Postgraduate', provider: 'Reliance Foundation', category: 'Research', state: 'All India', course: 'Engineering, Science', level: 'PG, Research', year: '2026–27', status: '2026–27 applications closed', eligible: 'The provider says the 2026–27 cycle is closed. Check the official programme page for next-cycle dates and the current subject and academic criteria.', url: 'https://scholarships.reliancefoundation.org/PG_Scholarship.aspx', eligibilityUrl: 'https://scholarships.reliancefoundation.org/PG_Scholarship.aspx', color: 'blue', icon: '✦' },
  { id: 'chevening', title: 'Chevening Scholarship for India', provider: 'UK Government', category: 'Study abroad', state: 'United Kingdom', course: 'All courses', level: 'PG', year: '2027–28', status: '2027–28 applications closed', eligible: 'The official India page says the 2027–28 application round is closed. Read the next cycle’s criteria and dates when the provider publishes them.', url: 'https://www.chevening.org/scholarship/india/', eligibilityUrl: 'https://www.chevening.org/scholarship/india/', color: 'sage', icon: '✦' },
]

type Portal = { name: string; aliases: string; domain: string; href: string; icon: string; tag: string; kind: 'service' | 'exam' | 'scheme'; brand?: 'aadhaar' | 'pan' | 'digilocker' | 'voter' }
type PortalCategory = 'identity' | 'education' | 'welfare' | 'farming' | 'finance'

const portalMarkMap: Record<string, { Icon: LucideIcon; tone: string }> = {
  'scholarship portals': { Icon: GraduationCap, tone: 'scholarship' },
  'ssc exams': { Icon: BadgeCheck, tone: 'ssc' },
  'jee main': { Icon: Atom, tone: 'jee' },
  'wbjee': { Icon: BookOpen, tone: 'wbjee' },
  'annapurna yojana': { Icon: Wheat, tone: 'annapurna' },
  'pradhan mantri garib kalyan anna yojana': { Icon: Utensils, tone: 'food' },
  'sukanya samriddhi yojana': { Icon: PiggyBank, tone: 'sukanya' },
  'ayushman bharat pm-jay': { Icon: HeartPulse, tone: 'ayushman' },
  'pm ujjwala yojana': { Icon: Flame, tone: 'ujjwala' },
  'pm-kisan samman nidhi': { Icon: Sprout, tone: 'kisan' },
  'pm fasal bima yojana': { Icon: ShieldCheck, tone: 'fasal' },
  'pm awas yojana (urban)': { Icon: Building2, tone: 'awas-urban' },
  'pm awas yojana–gramin': { Icon: House, tone: 'awas-gramin' },
  'pm svanidhi': { Icon: Store, tone: 'svanidhi' },
  'pm mudra yojana': { Icon: HandCoins, tone: 'mudra' },
  'pm vishwakarma': { Icon: Hammer, tone: 'vishwakarma' },
  'pm surya ghar muft bijli yojana': { Icon: Sun, tone: 'surya' },
  'atal pension yojana': { Icon: CalendarDays, tone: 'pension' },
  'lakshmir bhandar': { Icon: WalletCards, tone: 'lakshmir' },
  'krishak bandhu': { Icon: Leaf, tone: 'krishak' },
  'yogyashree': { Icon: Award, tone: 'yogyashree' },
  'mukhyamantri abhyudaya yojana': { Icon: BookOpen, tone: 'abhyudaya' },
}
const portalCategories: { id: PortalCategory; en: string; bn: string }[] = [
  { id: 'identity', en: 'Identity & documents', bn: 'পরিচয় ও নথি' },
  { id: 'education', en: 'Exams & education', bn: 'পরীক্ষা ও শিক্ষা' },
  { id: 'welfare', en: 'Benefits & welfare', bn: 'সুবিধা ও কল্যাণ' },
  { id: 'farming', en: 'Farming', bn: 'কৃষি' },
  { id: 'finance', en: 'Housing & finance', bn: 'বাসস্থান ও অর্থ' },
]
function portalCategory(portal: Portal): PortalCategory {
  const name = portal.name.toLowerCase()
  if (portal.kind === 'exam' || ['scholarship portals', 'yogyashree', 'abhyudaya'].some(value => name.includes(value))) return 'education'
  if (portal.brand || ['digilocker', 'voter services', 'driving licence'].some(value => name.includes(value))) return 'identity'
  if (['pm-kisan', 'fasal bima', 'krishak bandhu'].some(value => name.includes(value))) return 'farming'
  if (['awas', 'svanidhi', 'mudra', 'sukanya', 'surya ghar', 'pension'].some(value => name.includes(value))) return 'finance'
  return 'welfare'
}
const portalCategoryLabel = (category: PortalCategory, isBn: boolean) => {
  const item = portalCategories.find(value => value.id === category)!
  return isBn ? item.bn : item.en
}

const portals: Portal[] = [
  { name: 'Aadhaar services', aliases: 'aadhar adhar aadhaar uidai আধার আধার কার্ড', domain: 'uidai.gov.in', href: 'https://myaadhaar.uidai.gov.in/', icon: '▤', tag: 'Identity', kind: 'service', brand: 'aadhaar' },
  { name: 'PAN services', aliases: 'pan card income tax প্যান প্যান কার্ড', domain: 'incometax.gov.in', href: 'https://www.incometax.gov.in/iec/foportal/', icon: '▱', tag: 'Tax', kind: 'service', brand: 'pan' },
  { name: 'DigiLocker', aliases: 'digilock digilocker digi locker ডিজিলকার ডিজি লকার', domain: 'digilocker.gov.in', href: 'https://www.digilocker.gov.in/', icon: '▧', tag: 'Documents', kind: 'service', brand: 'digilocker' },
  { name: 'Voter services', aliases: 'voter id voter card election ভোটার ভোটার কার্ড', domain: 'voters.eci.gov.in', href: 'https://voters.eci.gov.in/', icon: '▰', tag: 'Identity', kind: 'service', brand: 'voter' },
  { name: 'Driving licence', aliases: 'driving license driving licence parivahan sarathi লাইসেন্স ড্রাইভিং', domain: 'parivahan.gov.in', href: 'https://parivahan.gov.in/', icon: '▰', tag: 'Transport', kind: 'service' },
  { name: 'Scholarship portals', aliases: 'scholarship nsp svmcm aikyashree oasis বৃত্তি স্কলারশিপ', domain: 'scholarships.gov.in', href: 'https://scholarships.gov.in/', icon: '✳', tag: 'Education', kind: 'service' },
  { name: 'SSC exams', aliases: 'ssc staff selection commission cgl chsl mts gd constable cpo je selection post চাকরি পরীক্ষা', domain: 'ssc.gov.in', href: 'https://ssc.gov.in/for-candidates/examination-calendar', icon: '◈', tag: 'Exams', kind: 'exam' },
  { name: 'JEE Main', aliases: 'jee jee main engineering entrance joint entrance exam nta জেইই', domain: 'jeemain.nta.nic.in', href: 'https://jeemain.nta.nic.in/', icon: '◈', tag: 'Exams', kind: 'exam' },
  { name: 'WBJEE', aliases: 'wbjee west bengal joint entrance engineering pharmacy architecture পশ্চিমবঙ্গ জেইই', domain: 'wbjeeb.nic.in', href: 'https://wbjeeb.nic.in/wbjee/', icon: '◈', tag: 'Exams', kind: 'exam' },
  { name: 'Annapurna Yojana', aliases: 'annapurna anna purna yojana অন্নপূর্ণা যোজনা', domain: 'bsk.wb.gov.in', href: 'https://bsk.wb.gov.in/all-schemes.html', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'Pradhan Mantri Garib Kalyan Anna Yojana', aliases: 'pmgkay garib kalyan anna food ration খাদ্য রেশন', domain: 'dfpd.gov.in', href: 'https://dfpd.gov.in/faqs/en', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'Sukanya Samriddhi Yojana', aliases: 'sukanya samriddhi ssy girl child savings সুকন্যা সমৃদ্ধি', domain: 'indiapost.gov.in', href: 'https://www.indiapost.gov.in/banking-services/savings', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'Ayushman Bharat PM-JAY', aliases: 'ayushman bharat pm jay pm-jay health card আয়ুষ্মান ভারত', domain: 'pmjay.gov.in', href: 'https://pmjay.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Ujjwala Yojana', aliases: 'ujjwala pmuy gas cylinder উজ্জ্বলা', domain: 'pmuy.gov.in', href: 'https://pmuy.gov.in/index.aspx', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM-Kisan Samman Nidhi', aliases: 'pm kisan pm-kisan farmer কৃষক কিষান', domain: 'pmkisan.gov.in', href: 'https://pmkisan.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Fasal Bima Yojana', aliases: 'pmfby fasal bima crop insurance ফসল বীমা', domain: 'pmfby.gov.in', href: 'https://pmfby.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Awas Yojana (Urban)', aliases: 'pmay awas housing urban আবাস যোজনা', domain: 'pmaymis.gov.in', href: 'https://pmaymis.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Awas Yojana–Gramin', aliases: 'pmayg pm awas gramin rural housing গ্রামীণ আবাস যোজনা', domain: 'pmayg.dord.gov.in', href: 'https://pmayg.dord.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM SVANidhi', aliases: 'svanidhi street vendor pmsvanidhi ক্ষুদ্র ব্যবসা', domain: 'pmsvanidhi.mohua.gov.in', href: 'https://pmsvanidhi.mohua.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Mudra Yojana', aliases: 'mudra pm mudra loan মুদ্রা ঋণ', domain: 'mudra.org.in', href: 'https://www.mudra.org.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Vishwakarma', aliases: 'vishwakarma artisan pm vishwakarma কারিগর', domain: 'pmvishwakarma.gov.in', href: 'https://pmvishwakarma.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'PM Surya Ghar Muft Bijli Yojana', aliases: 'surya ghar solar rooftop electricity সূর্য ঘর', domain: 'pmsuryaghar.gov.in', href: 'https://pmsuryaghar.gov.in/', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'Atal Pension Yojana', aliases: 'atal pension apy pension scheme অটল পেনশন', domain: 'financialservices.gov.in', href: 'https://financialservices.gov.in/atal-pension-yojana', icon: '✿', tag: 'Government scheme', kind: 'scheme' },
  { name: 'Lakshmir Bhandar', aliases: 'lokkhi lokkhir bhandar lakshmir bandhar লক্ষ্মীর ভান্ডার', domain: 'socialsecurity.wb.gov.in', href: 'https://socialsecurity.wb.gov.in/', icon: '✿', tag: 'West Bengal scheme', kind: 'scheme' },
  { name: 'Krishak Bandhu', aliases: 'krishak bondhu krishakbandhu farmer কৃষক বন্ধু', domain: 'krishakbandhu.wb.gov.in', href: 'https://krishakbandhu.wb.gov.in/', icon: '✿', tag: 'West Bengal scheme', kind: 'scheme' },
  { name: 'Yogyashree', aliases: 'jogyashree yogyashree west bengal coaching যোগ্যশ্রী', domain: 'wb.gov.in', href: 'https://wb.gov.in/government-schemes.aspx', icon: '✿', tag: 'West Bengal scheme', kind: 'scheme' },
  { name: 'Mukhyamantri Abhyudaya Yojana', aliases: 'mukhyamantri abhyudaya yojana up free coaching মুখ্যমন্ত্রী অভ্যুদয়', domain: 'meerutdivision.nic.in', href: 'https://meerutdivision.nic.in/scheme/mukhyamantri-abhyuday-yojana/', icon: '✿', tag: 'Uttar Pradesh scheme', kind: 'scheme' },
]

function PortalMark({ portal, className }: { portal: Portal; className: string }) {
  if (portal.brand === 'aadhaar') {
    return <span className={`${className} portal-mark aadhaar-mark`} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4.3 4.3m15.4 15.4L32 32M32 8l-4.3 4.3M12.3 27.7 8 32" stroke="#ef6a37" strokeWidth="2.5" strokeLinecap="round"/><path d="M15 25c1.7-3 8.3-3 10 0M14.5 21.5c2.5-4 8.5-4 11 0M16 18.5c1.5-2.2 6.5-2.2 8 0M17.5 16.5c1.2-1.5 3.8-1.5 5 0" stroke="#7e2431" strokeWidth="1.8" strokeLinecap="round"/><circle cx="20" cy="20" r="15.2" stroke="#eaaa4b" strokeWidth="1.2"/></svg></span>
  }
  if (portal.brand === 'pan') {
    return <span className={`${className} portal-mark pan-mark`} aria-hidden="true"><span className="pan-lettering">PAN</span><span className="pan-rule"/><span className="pan-caption">INCOME TAX</span></span>
  }
  if (portal.brand === 'digilocker') {
    return <span className={className + ' portal-mark digilocker-mark'} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M10 5.5h13l7 7V32a2.8 2.8 0 0 1-2.8 2.8H10A2.8 2.8 0 0 1 7.2 32V8.3A2.8 2.8 0 0 1 10 5.5Z" fill="#F7FBFF" stroke="#2868C8" strokeWidth="1.8" strokeLinejoin="round"/><path d="M23 5.8v7h6.7M12 18h12M12 22h9" stroke="#2868C8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><rect x="21.5" y="23.3" width="11.5" height="9.2" rx="2.5" fill="#81D4B1" stroke="#1767B7" strokeWidth="1.5"/><path d="M24.2 23.3v-1.7a3.05 3.05 0 0 1 6.1 0v1.7" stroke="#1767B7" strokeWidth="1.5" strokeLinecap="round"/></svg></span>
  }
  if (portal.brand === 'voter') {
    return <span className={className + ' portal-mark voter-mark'} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><rect x="8" y="8" width="24" height="27" rx="4" fill="#FFFEFA" stroke="#22745D" strokeWidth="1.8"/><path d="M13 15.5h14M13 21h8M13 27h7" stroke="#92A49A" strokeWidth="1.6" strokeLinecap="round"/><path d="m23 25.5 2.5 2.5 5-6" stroke="#D8773B" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 8V5.5M26 8V5.5" stroke="#22745D" strokeWidth="1.8" strokeLinecap="round"/></svg></span>
  }
  if (portal.name.toLowerCase().includes('driving licence')) {
    return <span className={className + ' portal-mark driving-mark'} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><rect x="4.5" y="4.5" width="31" height="31" rx="9" fill="#18364A" stroke="#4D8A90" strokeWidth="1.3"/><path d="m9 23.8 1.6-6.1c.3-1.1 1.1-1.8 2.2-1.8h14.4c1.1 0 1.9.7 2.2 1.8l1.6 6.1v4.6H9v-4.6Z" fill="#A5EED3" stroke="#DDFBF0" strokeWidth="1.4" strokeLinejoin="round"/><path d="m12.1 16 1.4-3.7c.3-.8 1.1-1.3 2-1.3h8.9c.9 0 1.7.5 2 1.3l1.4 3.7M9.8 21h20.4M12.5 25.1h.1m14.8 0h.1" stroke="#18364A" strokeWidth="1.6" strokeLinecap="round"/><rect x="23.7" y="23.4" width="10.6" height="10.2" rx="3" fill="#FFFDF8" stroke="#80CFB4" strokeWidth="1.2"/><path d="m26.2 28.4 1.8 1.7 3.6-3.8" stroke="#278869" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
  }
  const mark = portalMarkMap[portal.name.toLowerCase()] ?? { Icon: portal.kind === 'exam' ? BadgeCheck : portal.kind === 'scheme' ? HeartHandshake : Globe2, tone: 'general' }
  const MarkIcon = mark.Icon
  return <span className={`${className} portal-mark portal-symbol-mark portal-symbol-${mark.tone}`} aria-hidden="true"><MarkIcon size={22} strokeWidth={1.8}/></span>
}

function PortalGuide({ portal, isBn, onBack, onOpenToolkit, onOpenChecker }: { portal: Portal; isBn: boolean; onBack: () => void; onOpenToolkit: () => void; onOpenChecker: () => void }) {
  const key = `formsathi-portal-guide:${portal.domain}`
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem(key) || '{}'))
  const [stepsVisible, setStepsVisible] = useState(false)
  useEffect(() => { localStorage.setItem(key, JSON.stringify(checkedItems)) }, [checkedItems, key])
  const scheme = portal.kind === 'scheme'
  const exam = portal.kind === 'exam'
  const documents = scheme
    ? isBn
      ? [
        { title: 'এই যোজনার সরকারি নথির তালিকা', detail: 'বর্তমান বিজ্ঞপ্তিতে কোন নথি চাওয়া হয়েছে এবং কোন আবেদনকারীর জন্য তা পড়ুন।' },
        { title: 'পরিচয় বা পরিবারের প্রমাণ', detail: 'নথিটি কাকে বা কোন পরিবারের সদস্যকে প্রমাণ করে এবং কোন ধরনের প্রমাণ গ্রহণযোগ্য তা মিলিয়ে নিন।' },
        { title: 'যোজনার জন্য বিশেষ প্রমাণ', detail: 'জমি, আয়, শ্রেণি বা পরিবারের নথি শুধু সরকারি তালিকায় চাওয়া হলে দিন।' },
        { title: 'ব্যাঙ্কের তথ্য, ছবি বা শংসাপত্র', detail: 'ফর্মে চাওয়া নির্দিষ্ট ধরন ও ফাইলের নিয়ম দেখে প্রস্তুত করুন।' },
      ]
      : [
        { title: `Official document list for ${portal.name}`, detail: 'Read the current notice to see which documents apply to your applicant type.' },
        { title: 'Identity or household proof', detail: 'Check what the record proves and which document types the provider accepts.' },
        { title: 'Scheme-specific proof', detail: 'Use land, income, category, or family records only when the current notice asks for them.' },
        { title: 'Bank details, photo, or certificates', detail: 'Prepare the specific type and file format named in the application.' },
      ]
    : exam
      ? isBn
        ? [
          { title: 'পরীক্ষার বর্তমান বিজ্ঞপ্তি', detail: 'বিজ্ঞপ্তির নথি, ছবি, স্বাক্ষর ও ফাইলের নিয়ম পড়ুন।' },
          { title: 'গ্রহণযোগ্য পরিচয়পত্র', detail: 'পরীক্ষার দিনে ও আবেদনে কোন পরিচয়পত্র গ্রহণযোগ্য তা মিলিয়ে নিন।' },
          { title: 'যোগ্যতার শংসাপত্র বা নম্বরপত্র', detail: 'এই পরীক্ষার যোগ্যতায় যে শিক্ষাগত প্রমাণ চাওয়া হয়েছে সেটি রাখুন।' },
          { title: 'ছবি, স্বাক্ষর বা শ্রেণির শংসাপত্র', detail: 'আবেদন বা সুবিধার জন্য চাইলে বিজ্ঞপ্তির মাপ ও ফরম্যাট মেনে দিন।' },
        ]
        : [
          { title: 'Current exam notice', detail: 'Read the notice for document, photo, signature, and file rules.' },
          { title: 'Accepted identity document', detail: 'Confirm which identity proof is accepted for the application and exam day.' },
          { title: 'Qualification certificate or marksheet', detail: 'Prepare the education proof required for this exam’s eligibility.' },
          { title: 'Photo, signature, or category certificate', detail: 'Follow the notice’s size and format when these are requested.' },
        ]
      : isBn
        ? [
          { title: 'এই পরিষেবার সরকারি নির্দেশনা', detail: 'কোন নথি ও কোন আবেদন পদ্ধতি চাওয়া হয়েছে তা দেখুন।' },
          { title: 'পরিচয় বা ঠিকানার প্রমাণ', detail: 'পরিষেবার নিয়মে গ্রহণযোগ্য নথির ধরনটি বুঝে নিন।' },
          { title: 'ছবি, শংসাপত্র বা ব্যাঙ্কের প্রমাণ', detail: 'এই পরিষেবায় চাওয়া হলে তবেই প্রস্তুত করুন।' },
        ]
        : [
          { title: 'Official instructions for this service', detail: 'Check which documents and application route are requested.' },
          { title: 'Identity or address proof', detail: 'Understand which record types this service accepts.' },
          { title: 'Photo, certificate, or bank proof', detail: 'Prepare these only when this service asks for them.' },
        ]
  const steps = isBn
    ? ['প্রথমে সরকারি বিজ্ঞপ্তি থেকে আপনার ক্ষেত্রে প্রয়োজনীয় নথির তালিকা দেখুন।', 'তালিকার প্রতিটি নথি কী প্রমাণ করে এবং কোন ধরনটি গ্রহণযোগ্য তা বুঝুন।', 'প্রয়োজনীয় নথিগুলি প্রস্তুত করুন; স্ক্যান, ফরম্যাট ও ফাইলের মাপ মিলিয়ে নিন।', 'প্রস্তুত নথি Smart Document Checker-এ আপলোড করুন।', 'আপলোড হলে ফাইলের ধরন, খোলা যাচ্ছে কি না এবং পড়ার মানের স্বয়ংক্রিয় পরীক্ষা চলবে।', 'প্রতিটি ফলাফল দেখুন; সতর্কতা বা ব্যর্থতা থাকলে ঠিক করে আবার যাচাই করুন।']
    : ['First, view the documents required for your case in the official notice.', 'Understand what each document proves and which type the provider accepts.', 'Prepare the required documents; check scan quality, format, and file size.', 'Upload the prepared documents to Smart Document Checker.', 'After upload, automatic checks review file type, whether it opens, and readable quality.', 'Review each result. Fix warnings or failures, then check the file again.']
  const toggle = (id: string) => setCheckedItems(current => ({ ...current, [id]: !current[id] }))
  const done = Object.values(checkedItems).filter(Boolean).length
  const total = documents.length + steps.length
  return <main className="page-wrap inner-page portal-detail-page">
    <button className="back-link" onClick={onBack}><ArrowLeft size={16}/>{isBn ? 'পরিষেবার তালিকায় ফিরুন' : 'Back to services'}</button>
    <div className="inner-heading portal-detail-heading"><span className="eyebrow"><span className="eyebrow-dot"/>{isBn ? 'সহজ ধাপে আবেদন নির্দেশিকা' : 'A SIMPLE APPLICATION GUIDE'}</span><h1>{portal.name}</h1><p>{isBn ? 'প্রথমে নথি মিলিয়ে নিন, তারপর এক ধাপ করে এগোন।' : 'Check your documents first, then follow the steps one at a time.'}</p><span className="official-domain"><ShieldCheck size={14}/>{isBn ? 'সরকারি ডোমেইন' : 'Official domain'} · {portal.domain}</span></div>
    <div className="portal-detail-actions"><a className="official-btn" href={portal.href} target="_blank" rel="noreferrer">{isBn ? 'সরকারি ওয়েবসাইট খুলুন' : 'Open official website'} <ArrowUpRight size={15}/></a><button type="button" className="steps-btn" aria-expanded={stepsVisible} aria-controls="portal-guide-steps" onClick={() => setStepsVisible(value => !value)}><BookOpen size={16}/>{stepsVisible ? (isBn ? 'ধাপগুলো লুকান' : 'Hide the steps') : (isBn ? 'ধাপগুলো দেখান' : 'Show me the steps')} <ArrowDown size={14}/></button></div>
    <div className="portal-guide-note"><CircleHelp size={19}/><span>{isBn ? 'নথির নিয়ম যোজনা, রাজ্য এবং আবেদনকারীর ধরন অনুযায়ী বদলাতে পারে। নিচের তালিকা সরকারি বিজ্ঞপ্তির সঙ্গে মিলিয়ে নিন—FormSathi অনুমান করে কোনো নথিকে বাধ্যতামূলক বলে না।' : 'Document rules can vary by scheme, state, and applicant. Confirm this checklist against the current official notice. FormSathi does not guess which documents are mandatory.'}</span></div>
    <div className="portal-guide-progress"><span>{isBn ? 'আপনার অগ্রগতি' : 'Your progress'}</span><strong>{done} / {total} {isBn ? 'সম্পন্ন' : 'checked'}</strong><div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><i style={{ width: `${total ? Math.round(done / total * 100) : 0}%` }}/></div></div>
    <div className="portal-guide-grid"><section className="guide-card portal-guide-card"><div className="guide-card-heading"><span className="number-dot">1</span><div><h2>{isBn ? 'নথি বুঝে নিন' : 'Understand each document'}</h2><p>{isBn ? 'সরকারি বিজ্ঞপ্তি দেখে কোন নথি আপনার ক্ষেত্রে লাগবে মিলিয়ে নিন।' : 'Use the official notice to confirm which documents apply to you.'}</p></div></div><div className="steps-list">{documents.map((item, i) => <label className="step-row" key={item.title}><input type="checkbox" checked={!!checkedItems[`doc-${i}`]} onChange={() => toggle(`doc-${i}`)}/><span className="step-check"><Check size={14}/></span><span><b>{item.title}</b><small>{item.detail}</small></span></label>)}</div></section>
      {stepsVisible && <section className="guide-card portal-guide-card portal-steps-card" id="portal-guide-steps"><div className="guide-card-heading"><span className="number-dot lavender-num">2</span><div><h2>{isBn ? 'ধাপে ধাপে এগোন' : 'Follow these six steps'}</h2><p>{isBn ? 'প্রস্তুতি থেকে ফলাফল দেখা পর্যন্ত ক্রম ধরে এগোন।' : 'Follow the order from preparation through results.'}</p></div></div><div className="steps-list">{steps.map((item, i) => <label className="step-row" key={item}><input type="checkbox" checked={!!checkedItems[`step-${i}`]} onChange={() => toggle(`step-${i}`)}/><span className="step-check"><Check size={14}/></span><span><b>{isBn ? `ধাপ ${i + 1}` : `Step ${i + 1}`}</b><small>{item}</small></span></label>)}</div><div className="portal-guide-actions"><button type="button" className="outline-btn" onClick={onOpenToolkit}><FileImage size={16}/>{isBn ? 'নথি প্রস্তুত করুন' : 'Prepare a document'}</button><button type="button" className="primary-cta" onClick={onOpenChecker}><Upload size={16}/>{isBn ? 'নথি আপলোড ও পরীক্ষা' : 'Upload & check documents'}</button></div></section>}</div>
    <div className="portal-guide-footer"><span><ShieldCheck size={17}/>{isBn ? 'পাসওয়ার্ড, পরিচয় নম্বর ও OTP শুধু সরকারি পোর্টালেই লিখুন।' : 'Enter passwords, identity numbers, and OTPs only on the official portal.'}</span></div>
  </main>
}

const sscExams = [
  { name: 'SSC CGL', full: 'Combined Graduate Level Examination', level: 'Graduate-level recruitment', aliases: 'cgl graduate group b group c', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC CHSL', full: 'Combined Higher Secondary (10+2) Level Examination', level: 'Higher secondary (10+2)', aliases: 'chsl 12th ldc jsa deo', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC MTS', full: 'Multi-Tasking (Non-Technical) Staff Examination', level: 'Matriculation-level recruitment', aliases: 'mts havaldar multi tasking', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC GD Constable', full: 'Constable (GD) in CAPFs, SSF and Rifleman (GD) in Assam Rifles', level: 'Constable recruitment', aliases: 'gd general duty capf ssf rifleman', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC CPO', full: 'Sub-Inspector in Delhi Police and Central Armed Police Forces Examination', level: 'Sub-Inspector recruitment', aliases: 'cpo si sub inspector police', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC JE', full: 'Junior Engineer (Civil, Mechanical & Electrical) Examination', level: 'Technical recruitment', aliases: 'je junior engineer civil mechanical electrical', href: 'https://ssc.gov.in/for-candidates/scheme-of-examination' },
  { name: 'SSC Selection Post', full: 'Selection Post Examination', level: 'Posts with varied qualifications', aliases: 'selection post phase', href: 'https://ssc.gov.in/for-candidates/examination-calendar' },
]

const listedOfficialSites = Array.from(new Map([
  ...portals.map(item => ({ name: item.name, url: item.href })),
  ...scholarships.map(item => ({ name: item.title, url: item.url })),
  ...sscExams.map(item => ({ name: item.name, url: item.href })),
].flatMap(item => {
  try {
    const host = new URL(item.url).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
    return [[host, { ...item, host }]]
  } catch { return [] }
})).values())

type SiteCheckResult = { kind: 'match' | 'unknown' | 'warning' | 'invalid'; host?: string; source?: { name: string; url: string; host: string }; message: string }

function SiteSafetyChecker({ isBn }: { isBn: boolean }) {
  const [address, setAddress] = useState('')
  const [result, setResult] = useState<SiteCheckResult | null>(null)
  const checkAddress = (event: FormEvent) => {
    event.preventDefault()
    const raw = address.trim()
    if (!raw || raw.length > 2048 || /\s/.test(raw)) {
      setResult({ kind: 'invalid', message: isBn ? 'একটি সম্পূর্ণ ওয়েব ঠিকানা লিখুন।' : 'Enter one complete website address.' })
      return
    }
    try {
      const parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
      if (!host || parsed.username || parsed.password || !['https:', 'http:'].includes(parsed.protocol)) throw new Error('invalid address')
      const source = listedOfficialSites.find(item => host === item.host || host.endsWith(`.${item.host}`))
      if (!source) {
        setResult({ kind: 'unknown', host, message: isBn ? 'এই ডোমেইনটি FormSathi-র তালিকাভুক্ত সরকারি পোর্টালের সঙ্গে মেলেনি। এর মানে এটি জাল—এমন নয়; তবে নিশ্চিত না হওয়া পর্যন্ত এখানে পাসওয়ার্ড, OTP বা পরিচয় নম্বর দেবেন না।' : 'This domain does not match an official portal listed by FormSathi. That does not prove it is fake. Until you confirm it, do not enter a password, OTP, or identity number.' })
      } else if (parsed.protocol !== 'https:') {
        setResult({ kind: 'warning', host, source, message: isBn ? 'ডোমেইনটি তালিকাভুক্ত ঠিকানার সঙ্গে মেলে, কিন্তু এই লিংকে HTTPS নেই। নিরাপদ HTTPS লিংকের জন্য নিচের সরকারি সূত্র খুলুন।' : 'The domain matches a listed source, but this link does not use HTTPS. Open the listed official source below for its secure address.' })
      } else {
        setResult({ kind: 'match', host, source, message: isBn ? 'ডোমেইনটি FormSathi-র তালিকাভুক্ত সূত্রের সঙ্গে মেলে। এটি ডোমেইন মিলিয়েছে—পুরো ফর্ম বা পেজ যাচাই করেনি।' : 'This domain matches a source listed by FormSathi. This checks the domain only; it does not verify the whole form or page.' })
      }
    } catch {
      setResult({ kind: 'invalid', message: isBn ? 'ওয়েব ঠিকানাটি পড়া যাচ্ছে না। ডোমেইনটি আবার পরীক্ষা করুন।' : 'We could not read that website address. Check the domain and try again.' })
    }
  }

  return <section className="site-checker page-wrap" aria-labelledby="site-checker-title">
    <div className="site-checker-intro"><span className="site-checker-icon"><ShieldCheck size={21}/></span><div><span className="section-kicker">{isBn ? 'আবেদন করার আগে যাচাই করুন' : 'CHECK BEFORE YOU APPLY'}</span><h2 id="site-checker-title">{isBn ? 'এই ফর্মের ওয়েবসাইটটি সরকারি কি?' : 'Is this form website official?'}</h2><p>{isBn ? 'লিংকটি পেস্ট করুন। আমরা পরিচিত সরকারি সূত্রের তালিকার সঙ্গে ডোমেইন মিলিয়ে দেখব।' : 'Paste the link to compare its domain with FormSathi’s list of official portals.'}</p></div></div>
    <form className="site-checker-form" onSubmit={checkAddress}><label className="sr-only" htmlFor="official-site-url">{isBn ? 'ওয়েবসাইটের ঠিকানা' : 'Website address'}</label><input id="official-site-url" type="text" inputMode="url" autoComplete="url" maxLength={2048} value={address} onChange={event => { setAddress(event.target.value); setResult(null) }} placeholder={isBn ? 'ওয়েবসাইটের লিংক পেস্ট করুন' : 'Paste a website URL to check'} aria-describedby="site-checker-hint"/><button type="submit"><Search size={16}/>{isBn ? 'ওয়েবসাইট যাচাই' : 'Check website'}</button></form>
    <p id="site-checker-hint" className="site-checker-hint">{isBn ? 'আপনার লিংক কোথাও পাঠানো বা খোলা হয় না। অচেনা মানে জাল নয়—সরকারি পোর্টাল ফাইন্ডারে মিলিয়ে নিন।' : 'Your link is checked on this device and is not opened or sent anywhere. “Not listed” does not mean fake; compare it with the portal finder.'}</p>
    {result && <div className={`site-check-result ${result.kind}`} role="status" aria-live="polite"><span className="site-result-mark">{result.kind === 'match' ? <CheckCircle2 size={19}/> : <CircleAlert size={19}/>}</span><div><strong>{result.kind === 'match' ? (isBn ? 'তালিকাভুক্ত ডোমেইনের সঙ্গে মিলেছে' : 'Matches a listed domain') : result.kind === 'warning' ? (isBn ? 'নিরাপদ সংযোগ যাচাই করুন' : 'Check the secure address') : result.kind === 'invalid' ? (isBn ? 'ঠিকানাটি যাচাই করা যায়নি' : 'Address could not be checked') : (isBn ? 'FormSathi-তে তালিকাভুক্ত নয়' : 'Not listed by FormSathi')}</strong><p>{result.message}</p>{result.host && <code>{result.host}</code>}{result.source && <a href={result.source.url} target="_blank" rel="noreferrer">{isBn ? 'তালিকাভুক্ত সরকারি সূত্র খুলুন' : `Open listed source: ${result.source.name}`} <ArrowUpRight size={14}/></a>}</div></div>}
    <a className="site-checker-browse" href="#portal-finder" onClick={event => { event.preventDefault(); const target = document.querySelector('.portal-band'); if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' }) }}>{isBn ? 'সরকারি পোর্টাল ফাইন্ডারে যান' : 'Browse official portals'} <ArrowRight size={14}/></a>
  </section>
}

const guideCopy: Record<string, { title: string; subtitle: string; portal: string; steps: string[]; docs: string[]; fields: { label: string; hint: string; example: string }[]; official: string; correction: string }> = {
  nsp: { title: 'Start your NSP application', subtitle: 'A calm, step-by-step guide for the National Scholarship Portal.', portal: 'scholarships.gov.in', steps: ['Create or retrieve your One Time Registration (OTR) on NSP.', 'Choose the correct academic year and scheme. Read that scheme’s guidelines.', 'Enter your personal, academic and bank details exactly as they appear on your documents.', 'Upload clear, readable files in the formats and size limits shown on the portal.', 'Review every section, submit, and save your application ID and acknowledgement.'], docs: ['Recent photograph', 'Aadhaar / OTR details', 'Previous examination marksheet', 'Institute enrolment details', 'Bank passbook or account proof', 'Income / category certificate if your scheme asks for it'], fields: [{ label: 'Name', hint: 'Match the name on your Aadhaar and academic records.', example: 'Ananya Das (fictional)' }, { label: 'Course & year', hint: 'Select the current course and year of study.', example: 'B.A. Year 1 (fictional)' }, { label: 'Bank account', hint: 'Use an active account in your own name; verify the IFSC carefully.', example: 'XXXX 1234 (fictional)' }], official: 'https://scholarships.gov.in/Students', correction: 'Before final submission, edit the draft in your account. After submission, check the application status and scheme instructions for a “defective” return or institute verification. Contact your institute or NSP helpdesk if the record is locked; correction options depend on verification stage.' },
  svmcm: { title: 'Apply for SVMCM', subtitle: 'Follow the portal’s current instructions and confirm the session before starting.', portal: 'svmcm.wb.gov.in', steps: ['Check the official portal for the current session, category and eligibility notice.', 'Register with a mobile number and email you can access.', 'Fill in course, institution and marks details from your records.', 'Upload the required certificates and bank proof in the portal’s stated format.', 'Preview the form, submit it, and keep your Applicant ID and acknowledgement.'], docs: ['Recent photograph', 'Last qualifying examination marksheet', 'Income certificate if required', 'Admission / fee receipt', 'Bank passbook', 'Domicile or category proof if requested'], fields: [{ label: 'Applicant name', hint: 'Use the spelling shown on your marksheet.', example: 'Riya Sen (fictional)' }, { label: 'Institution', hint: 'Choose the correct institution and course from the list.', example: 'North City College (fictional)' }, { label: 'Annual family income', hint: 'Enter the amount from the valid income certificate.', example: '₹1,80,000 (fictional)' }], official: 'https://svmcm.wb.gov.in/', correction: 'Save and edit the draft before final submission. After submitting, use the applicant login and grievance/helpdesk options shown by SVMCM. If an application is sent back for correction, follow the portal’s status and deadline. Editing availability depends on the application stage.' },
  oasis: { title: 'Apply through OASIS', subtitle: 'West Bengal’s official scholarship portal for listed SC, ST and OBC schemes.', portal: 'oasis.wb.gov.in', steps: ['Confirm that your scheme and study level are listed for the current academic session.', 'Register as a fresh applicant or use renewal if you received the scholarship before.', 'Enter personal and institute details exactly as shown in your certificates.', 'Upload the documents requested for your scheme; the current notice may require NSP OTR.', 'Review, submit and download the acknowledgement for your records.'], docs: ['Recent photograph', 'Caste certificate', 'Income certificate if requested', 'Previous examination marksheet', 'Admission / fee proof', 'Bank passbook and NSP OTR where the notice requires it'], fields: [{ label: 'Academic session', hint: 'Select the session shown in the live portal.', example: '2026–27 (check portal)' }, { label: 'Category', hint: 'Choose the category that matches your official certificate.', example: 'SC (fictional)' }, { label: 'Bank IFSC', hint: 'Copy the IFSC from your passbook or bank confirmation.', example: 'ABCD0123456 (fictional)' }], official: 'https://www.oasis.wb.gov.in/', correction: 'For an unsubmitted form, edit the saved application. After submission, check the application tracking and portal notice for whether it can be edited or returned for correction. Ask your institute or district office about locked records; the available action depends on verification stage.' },
  reliance: { title: 'Reliance Foundation UG scholarship', subtitle: 'Prepare for the online application and mandatory aptitude test.', portal: 'scholarships.reliancefoundation.org', steps: ['Read the official eligibility criteria and confirm you are a first-year full-time UG student.', 'Create your applicant account on the Reliance Foundation scholarship site.', 'Enter personal, academic and achievements information.', 'Upload supporting documents and complete the online aptitude test.', 'Review details and submit before the official deadline shown on the application page.'], docs: ['Class 12 marksheet', 'Current college enrolment proof', 'Household income proof', 'Recent photograph', 'Any achievement details you choose to report'], fields: [{ label: 'Course mode', hint: 'The official criteria require a regular full-time degree course.', example: 'B.Sc. full-time (fictional)' }, { label: 'Class 12 result', hint: 'Enter your marks exactly as on your marksheet.', example: '78% (fictional)' }, { label: 'Household income', hint: 'Report the total household income and keep proof available.', example: '₹4,80,000 (fictional)' }], official: 'https://www.scholarships.reliancefoundation.org/UG_Scholarship', correction: 'Update the application while it remains editable in your account. After submission, use the official FAQ/contact channel to ask about corrections; published options may vary by application stage.' },
  aikyashree: { title: 'Prepare for an Aikyashree application', subtitle: 'Use the official WBMDFC portal to confirm the current scheme and session.', portal: 'wbmdfcscholarship.in', steps: ['Open the official portal and check the latest notice for your study level.', 'Choose the correct scheme and fresh or renewal application type.', 'Enter student and institute details exactly as on your records.', 'Prepare the documents listed for that specific scheme and year.', 'Review the application, submit it on the official portal and save the acknowledgement.'], docs: ['Recent photograph', 'Previous examination marksheet', 'Institute admission proof', 'Bank passbook', 'Income or minority certificate if requested by the scheme'], fields: [{ label: 'Scheme', hint: 'Choose only a scheme you qualify for according to its current official guideline.', example: 'Post-matric (fictional example)' }, { label: 'Institution', hint: 'Select the exact institute and course from the official list.', example: 'North City College (fictional)' }, { label: 'Application type', hint: 'Choose fresh or renewal based on your earlier application history.', example: 'Fresh (fictional)' }], official: 'https://wbmdfcscholarship.in/main/student_panel', correction: 'For a saved draft, edit details in the applicant account. Once submitted, follow the portal’s application status and current WBMDFC notices for correction or resubmission options. Contact WBMDFC or your institute if the application is locked.' },
  ashoka: { title: 'Explore Ashoka scholarships', subtitle: 'Scholarship steps depend on the admission round and your offer status.', portal: 'ashoka.edu.in', steps: ['Review the current admission and scholarship information on the university site.', 'Complete the undergraduate admission application for the relevant intake.', 'If invited, submit the need-based scholarship form and supporting details.', 'Read your offer carefully for award amount, conditions and next steps.', 'Contact the university scholarships team if you need to correct submitted details.'], docs: ['Academic transcripts', 'Admission application details', 'Family financial documents if applying for need-based support', 'Any achievement records requested by the university'], fields: [{ label: 'Intake', hint: 'Select the admission year that matches your application.', example: '2027 intake (example)' }, { label: 'Scholarship type', hint: 'Review the university’s current merit and need-based options.', example: 'Need-based support (example)' }, { label: 'Financial information', hint: 'Use the official scholarship form and supporting records.', example: 'Fictional household details' }], official: 'https://www.ashoka.edu.in/admissions/scholarships/', correction: 'Ask the university admissions or scholarships team how to correct information already submitted. The options depend on whether the application or award decision is still in progress.' },
  'reliance-pg': { title: 'Explore Reliance Foundation PG scholarships', subtitle: 'The 2026–27 application cycle is closed. Review official guidance for the next cycle.', portal: 'scholarships.reliancefoundation.org', steps: ['Read the official PG scholarship programme page and FAQ.', 'Check eligible subject areas and academic requirements for the next cycle.', 'Prepare your academic records, essays and reference contacts early.', 'When the next application opens, create an account and complete each section.', 'Submit and save the acknowledgement before the deadline shown by the provider.'], docs: ['Academic transcripts', 'CV and publication list if applicable', 'Two reference contacts', 'Personal statement and statement of purpose', 'Supporting documents listed in the next cycle’s guidelines'], fields: [{ label: 'Programme area', hint: 'Choose from the eligible fields in the current official guidelines.', example: 'Engineering (fictional)' }, { label: 'Academic record', hint: 'Report completed qualifications and results accurately.', example: 'M.Sc. (fictional)' }, { label: 'References', hint: 'The official FAQ lists reference letters for the application.', example: 'Two referees (fictional)' }], official: 'https://scholarships.reliancefoundation.org/PG_Scholarship.aspx', correction: 'The 2026–27 cycle is closed. For any submitted application, contact the Foundation using the official programme contact details and follow the official FAQ.' },
  chevening: { title: 'Explore Chevening for study in the UK', subtitle: 'The 2027–28 application cycle is closed; use official resources to prepare for a future cycle.', portal: 'chevening.org', steps: ['Read the Chevening India page and current applicant guidance.', 'Check the eligibility criteria and required work experience for the next cycle.', 'Research eligible UK courses and prepare your application essays.', 'When applications reopen, complete the online form and references.', 'Use the official application portal to review and submit your application.'], docs: ['Academic records', 'Employment history details', 'Chosen UK courses', 'Essay drafts and reference contacts', 'Passport details when requested on the official portal'], fields: [{ label: 'Course choices', hint: 'Use the official course eligibility guidance for the application year.', example: 'Three eligible UK courses (fictional)' }, { label: 'Work experience', hint: 'Follow the current official guidance for qualifying experience.', example: 'Fictional experience summary' }, { label: 'Essay response', hint: 'Write in your own words and follow the official prompts.', example: 'Your own story (fictional prompt)' }], official: 'https://www.chevening.org/scholarship/india/', correction: 'For an application already submitted, use the official applicant resources or support contact. Correction and withdrawal options depend on the cycle and stage.' },
  aadhaar: { title: 'Update Aadhaar details', subtitle: 'Get your documents ready, then continue on UIDAI’s official portal.', portal: 'myaadhaar.uidai.gov.in', steps: ['Choose the service you need on the official UIDAI site.', 'Check whether your update can be completed online or needs an Aadhaar Seva Kendra visit.', 'Prepare the supporting document listed for that update.', 'Enter identity details only on the official UIDAI portal.', 'Review the request and save the Update Request Number (URN) if issued.'], docs: ['Aadhaar number (enter only on UIDAI)', 'Supporting proof for the detail you want to update', 'Registered mobile access for OTP, if required'], fields: [{ label: 'Service', hint: 'Select only the update you intend to request.', example: 'Address update (example)' }, { label: 'Proof document', hint: 'Choose a current document accepted by UIDAI.', example: 'Utility bill (check accepted list)' }, { label: 'OTP', hint: 'Enter OTP only on UIDAI’s official site.', example: 'Never share your OTP' }], official: 'https://myaadhaar.uidai.gov.in/', correction: 'Check the request status using the URN. If the request is rejected, read the reason and UIDAI instructions before submitting a new request or visiting a centre.' },
}

const actionCards = [
  { key: 'guide', title: 'Fill a form', desc: 'Simple, field-by-field help', icon: FileText, tint: 'mint' },
  { key: 'guide', title: 'Fix a mistake', desc: 'Know what to do next', icon: FileCheck2, tint: 'peach' },
  { key: 'scholarships', title: 'Find a scholarship', desc: 'Explore verified opportunities', icon: GraduationCap, tint: 'lav' },
  { key: 'toolkit', title: 'Prepare a document', desc: 'Resize, convert or combine', icon: ImagePlus, tint: 'sand' },
]

type TrackedApplication = { id: string; name: string; provider: string; reference: string; status: string; deadline: string }
const trackerKey = 'formsathi-applications'
const trackerStatuses = ['Draft', 'Submitted', 'Under review', 'Returned for correction', 'Approved', 'Not approved']

function daysUntil(date: string) {
  if (!date) return null
  const target = new Date(`${date}T00:00:00`)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - today.getTime()) / 86400000)
}

function calendarText(value: string) { return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;') }
function downloadCalendarReminder(app: TrackedApplication) {
  const date = app.deadline.replace(/-/g, '')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const description = calendarText(`${app.provider}. Confirm the deadline on the official provider page. FormSathi does not verify personal application status.`)
  const summary = calendarText(`FormSathi deadline: ${app.name}`)
  const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//FormSathi//Deadline Reminder//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:${app.id}@formsathi\r\nDTSTAMP:${stamp}\r\nDTSTART:${date}T090000\r\nSUMMARY:${summary}\r\nDESCRIPTION:${description}\r\nBEGIN:VALARM\r\nTRIGGER:-P3D\r\nACTION:DISPLAY\r\nDESCRIPTION:Deadline in three days. Confirm the official date.\r\nEND:VALARM\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:Deadline tomorrow. Confirm the official date.\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = `${app.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-deadline.ics`; link.click(); URL.revokeObjectURL(url)
}

function ApplicationTracker({ isBn }: { isBn: boolean }) {
  const [applications, setApplications] = useState<TrackedApplication[]>(() => {
    try { return JSON.parse(localStorage.getItem(trackerKey) || '[]') as TrackedApplication[] } catch { return [] }
  })
  const [name, setName] = useState('')
  const [provider, setProvider] = useState('')
  const [reference, setReference] = useState('')
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('Draft')
  const [alertsEnabled, setAlertsEnabled] = useState(localStorage.getItem('formsathi-deadline-alerts') === 'true')
  const [notice, setNotice] = useState('')

  useEffect(() => { localStorage.setItem(trackerKey, JSON.stringify(applications)) }, [applications])
  useEffect(() => {
    if (!alertsEnabled || !('Notification' in window) || Notification.permission !== 'granted') return
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    applications.forEach(app => {
      const days = daysUntil(app.deadline)
      const key = `formsathi-reminder-${app.id}-${today}`
      if (days !== null && days >= 0 && days <= 3 && !localStorage.getItem(key)) {
        new Notification(tr('FormSathi deadline reminder', isBn), { body: isBn ? `${app.name}: শেষ তারিখ আর ${days} দিন। সরকারি পোর্টালে তারিখটি মিলিয়ে নিন।` : `${app.name}: deadline in ${days} day${days === 1 ? '' : 's'}. Confirm the date on the official portal.` })
        localStorage.setItem(key, 'sent')
      }
    })
  }, [applications, alertsEnabled, isBn])

  const addApplication = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !provider.trim()) return
    setApplications(prev => [{ id: crypto.randomUUID(), name: name.trim(), provider: provider.trim(), reference: reference.trim(), status, deadline }, ...prev])
    setName(''); setProvider(''); setReference(''); setDeadline(''); setStatus('Draft')
    setNotice(tr('Saved on this device. You can update its status whenever you return.', isBn))
  }
  const enableAlerts = async () => {
    if (!('Notification' in window)) { setNotice(tr('This browser does not support reminders. Your in-page deadline list still works.', isBn)); return }
    const permission = await Notification.requestPermission()
    if (permission === 'granted') { setAlertsEnabled(true); localStorage.setItem('formsathi-deadline-alerts', 'true'); setNotice(tr('Browser reminders are on for deadlines within 3 days when you visit this tracker.', isBn)) }
    else setNotice(tr('Notifications were not enabled. Deadlines will still appear here when you visit.', isBn))
  }

  return <main className="page-wrap inner-page tracker-page">
    <div className="inner-heading"><span className="eyebrow"><span className="eyebrow-dot"/> {tr('YOUR APPLICATIONS', isBn)}</span><h1>{isBn ? <>পরবর্তী ধাপটি <em>হাতের কাছে রাখুন।</em></> : <>Keep your next <em>step close.</em></>}</h1><p>{tr('Track application stages and deadlines on this device. Use a nickname or a short reference hint, never a password, OTP or full identity number.', isBn)}</p></div>
    <div className="scam-alert"><CircleAlert size={20}/><span><b>{tr('Watch for application scams.', isBn)}</b> {tr('Use the official domain shown in FormSathi. No agent can guarantee approval for a fee; never share passwords, OTPs or full Aadhaar details.', isBn)}</span></div>
    <div className="tracker-grid">
      <section className="tracker-card"><div className="tool-card-heading"><span className="number-dot"><Plus size={15}/></span><div><h2>{tr('Add an application', isBn)}</h2><p>{tr('Only this browser stores these notes.', isBn)}</p></div></div>
        <form className="tracker-form" onSubmit={addApplication}>
          <label className="form-label">{tr('Application or scheme name', isBn)}<input required maxLength={70} value={name} onChange={e => setName(e.target.value)} placeholder={tr('Example: NSP scholarship', isBn)}/></label>
          <label className="form-label">{tr('Official provider', isBn)}<input required maxLength={80} value={provider} onChange={e => setProvider(e.target.value)} placeholder={tr('Example: National Scholarship Portal', isBn)}/></label>
          <label className="form-label">{tr('Short reference hint (optional)', isBn)}<input maxLength={24} value={reference} onChange={e => setReference(e.target.value)} placeholder={tr('Example: ends in 42 — no full ID', isBn)}/><small>{tr('Do not enter an Aadhaar number, password or OTP.', isBn)}</small></label>
          <div className="tracker-form-row"><label className="form-label">{tr('Current stage', isBn)}<select value={status} onChange={e => setStatus(e.target.value)}>{trackerStatuses.map(item => <option key={item}>{tr(item, isBn)}</option>)}</select></label><label className="form-label">{tr('Deadline from provider', isBn)}<input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}/><small>{tr('Use the date shown on the official page.', isBn)}</small></label></div>
          <button className="primary-cta tracker-save" type="submit">{tr('Save application', isBn)} <Check size={16}/></button>
        </form>
      </section>
      <section className="tracker-card"><div className="tracker-list-heading"><div><span className="section-kicker">{tr('SAVED ON THIS DEVICE', isBn)}</span><h2>{tr('Application tracker', isBn)}</h2></div><button className="reminder-toggle" type="button" onClick={enableAlerts}><Bell size={15}/>{alertsEnabled ? tr('Alerts enabled', isBn) : tr('Enable reminders', isBn)}</button></div>
        {notice && <p className="tracker-notice" role="status">{notice}</p>}
        {applications.length ? <div className="tracker-list">{applications.map(app => { const days = daysUntil(app.deadline); return <article className="tracker-entry" key={app.id}><div className="tracker-entry-top"><span className="tracker-entry-icon"><FileCheck2 size={18}/></span><div className="tracker-entry-copy"><h3>{app.name}</h3><p>{app.provider}{app.reference ? ` · ${app.reference}` : ''}</p></div><button className="remove-device-file" type="button" aria-label={`Remove ${app.name}`} onClick={() => setApplications(prev => prev.filter(item => item.id !== app.id))}><Trash2 size={14}/></button></div>
          <div className="tracker-entry-bottom"><label className="tracker-status-label">{tr('Stage', isBn)}<select value={app.status} onChange={e => setApplications(prev => prev.map(item => item.id === app.id ? { ...item, status: e.target.value } : item))}>{trackerStatuses.map(item => <option key={item}>{tr(item, isBn)}</option>)}</select></label>{app.deadline && <div className="tracker-reminder-actions"><span className={days !== null && days < 0 ? 'reminder-badge overdue' : days !== null && days <= 3 ? 'reminder-badge soon' : 'reminder-badge'}><CalendarDays size={14}/>{days === null ? app.deadline : days < 0 ? (isBn ? `${Math.abs(days)} দিন পেরিয়েছে` : `${Math.abs(days)} days past deadline`) : days === 0 ? tr('Deadline today', isBn) : isBn ? `${days} দিন বাকি` : `${days} days left`}</span><button type="button" className="calendar-export" onClick={() => downloadCalendarReminder(app)}><CalendarDays size={14}/>{tr('Add to calendar', isBn)}</button></div>}</div>
        </article> })}</div> : <div className="tracker-empty"><CalendarDays size={24}/><b>{tr('No applications saved yet', isBn)}</b><span>{tr('Add one above to keep your progress and deadlines together.', isBn)}</span></div>}
        <p className="tracker-privacy"><ShieldCheck size={15}/> {tr('Data stays in this browser’s local storage. It is not sent to FormSathi.', isBn)}</p>
      </section>
    </div>
  </main>
}

function SmartFieldCheck({ isBn }: { isBn: boolean }) {
  const [fieldType, setFieldType] = useState('name')
  const [value, setValue] = useState('')
  const [checked, setChecked] = useState(false)
  const rules: Record<string, { label: string; hint: string; valid: (text: string) => boolean }> = {
    name: { label: tr('Name', isBn), hint: tr('Use letters and spaces, as shown on your document.', isBn), valid: text => /^\p{L}[\p{L}\s.'-]{1,59}$/u.test(text.trim()) },
    email: { label: tr('Email', isBn), hint: tr('Check for one @ sign and a complete domain.', isBn), valid: text => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim()) },
    mobile: { label: tr('Mobile number', isBn), hint: tr('Example format only: 10 digits starting 6–9. Never share an OTP.', isBn), valid: text => /^[6-9]\d{9}$/.test(text.trim()) },
    ifsc: { label: tr('IFSC', isBn), hint: tr('Pattern: 4 letters, zero, then 6 letters or digits.', isBn), valid: text => /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(text.trim()) },
    percentage: { label: tr('Percentage', isBn), hint: tr('Enter a number from 0 to 100.', isBn), valid: text => /^(100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/.test(text.trim()) },
  }
  const rule = rules[fieldType]
  return <div className="guide-card smart-field-check"><div className="guide-card-heading"><span className="number-dot peach-num"><CheckCircle2 size={16}/></span><div><h2>{tr('Smart field check', isBn)}</h2><p>{tr('Try a fictional value to catch common formatting mistakes before using the official form.', isBn)}</p></div></div><div className="smart-check-controls"><label className="form-label">{tr('Field type', isBn)}<select value={fieldType} onChange={e => { setFieldType(e.target.value); setChecked(false) }}>{Object.entries(rules).map(([key, item]) => <option value={key} key={key}>{item.label}</option>)}</select></label><label className="form-label">{tr('Fictional example', isBn)}<input value={value} onChange={e => { setValue(e.target.value); setChecked(false) }} placeholder={fieldType === 'name' ? 'Ananya Das' : fieldType === 'email' ? 'student@example.com' : fieldType === 'mobile' ? '9876543210' : fieldType === 'ifsc' ? 'ABCD0123456' : '78.5'}/><small>{rule.hint}</small></label><button className="outline-btn" type="button" onClick={() => setChecked(true)}>{tr('Check format', isBn)}</button></div>{checked && <p className={rule.valid(value) ? 'validation-result valid' : 'validation-result invalid'} role="status">{tr(rule.valid(value) ? 'Format looks okay. Confirm the official form’s rules too.' : 'Check this value against the field instructions and try again.', isBn)}</p>}<p className="privacy-strip"><ShieldCheck size={15}/> {tr('Use fictional values here. This practice check is not saved or sent.', isBn)}</p></div>
}

function EligibilityChecker({ scholarship, official, isBn }: { scholarship: Scholarship | null; official: string; isBn: boolean }) {
  const [region, setRegion] = useState('')
  const [level, setLevel] = useState('')
  const [course, setCourse] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [marks, setMarks] = useState('')
  const [income, setIncome] = useState('')
  const [domicile, setDomicile] = useState('')
  const [yearGap, setYearGap] = useState('')
  const [k3, setK3] = useState('')
  const [citizen, setCitizen] = useState('')
  const [firstYear, setFirstYear] = useState('')
  const [fullTime, setFullTime] = useState('')
  const [aptitude, setAptitude] = useState('')
  const specialized = scholarship?.id === 'svmcm' || scholarship?.id === 'reliance'
  const broadMatch = !!scholarship && (!region || scholarship.state === 'All India' || scholarship.state === region) && (!level || scholarship.level.toLowerCase().includes(level.toLowerCase())) && (!course || scholarship.course === 'All courses' || scholarship.course.toLowerCase().includes(course.toLowerCase()))
  const check = () => {
    if (scholarship?.id === 'reliance') setResult(citizen === 'yes' && firstYear === 'yes' && fullTime === 'yes' && aptitude === 'yes' && Number(marks) >= 60 && Number(income) < 1500000)
    else if (scholarship?.id === 'svmcm') {
      const k3Applicant = k3 === 'yes'
      const threshold = k3Applicant ? 45 : level === 'PG' ? (course === 'Engineering' ? 55 : 53) : 60
      const incomePass = k3Applicant || Number(income) <= 250000
      setResult(domicile === 'yes' && yearGap === 'no' && incomePass && Number(marks) >= threshold)
    } else setResult(broadMatch)
  }
  const clearResult = () => setResult(null)
  const yesNo = <><option value="">{isBn ? 'বেছে নিন' : 'Choose one'}</option><option value="yes">{isBn ? 'হ্যাঁ' : 'Yes'}</option><option value="no">{isBn ? 'না' : 'No'}</option></>
  return <div className="guide-card eligibility-checker"><div className="guide-card-heading"><span className="number-dot"><CheckCircle2 size={16}/></span><div><h2>{tr('Eligibility checker', isBn)}</h2><p>{tr('Compare your study details with this listing’s broad profile. This is a first check, not a promise of eligibility.', isBn)}</p></div></div>{scholarship ? <><div className="eligibility-source"><b>{scholarship.title}</b><span>{scholarship.eligible}</span><small>{tr('Official criteria · last checked', isBn)} {checkedOn}</small></div>
    {scholarship.id === 'reliance' ? <div className="eligibility-controls detailed-check"><label className="form-label">{isBn ? 'ভারতীয় নাগরিক?' : 'Resident Indian citizen?'}<select value={citizen} onChange={e => { setCitizen(e.target.value); clearResult() }}>{yesNo}</select></label><label className="form-label">{isBn ? '২০২৬–২৭-এ প্রথম বর্ষ?' : 'First year in 2026–27?'}<select value={firstYear} onChange={e => { setFirstYear(e.target.value); clearResult() }}>{yesNo}</select></label><label className="form-label">{isBn ? 'নিয়মিত পূর্ণকালীন ডিগ্রি?' : 'Regular full-time degree?'}<select value={fullTime} onChange={e => { setFullTime(e.target.value); clearResult() }}>{yesNo}</select></label><label className="form-label">{isBn ? 'দ্বাদশ শ্রেণির শতাংশ' : 'Class 12 percentage'}<input type="number" min="0" max="100" value={marks} onChange={e => { setMarks(e.target.value); clearResult() }} inputMode="decimal"/></label><label className="form-label">{isBn ? 'পরিবারের বার্ষিক আয় (₹)' : 'Annual household income (₹)'}<input type="number" min="0" value={income} onChange={e => { setIncome(e.target.value); clearResult() }} inputMode="numeric"/></label><label className="form-label">{isBn ? 'আবশ্যিক aptitude test দেবেন?' : 'Will you take the required aptitude test?'}<select value={aptitude} onChange={e => { setAptitude(e.target.value); clearResult() }}>{yesNo}</select></label></div> : scholarship.id === 'svmcm' ? <div className="eligibility-controls detailed-check"><label className="form-label">{isBn ? 'পশ্চিমবঙ্গের স্থায়ী বাসিন্দা?' : 'West Bengal domicile?'}<select value={domicile} onChange={e => { setDomicile(e.target.value); clearResult() }}>{yesNo}</select></label><label className="form-label">{tr('Study level', isBn)}<select value={level} onChange={e => { setLevel(e.target.value); clearResult() }}><option value="">{tr('Choose level', isBn)}</option><option value="School">{isBn ? 'স্কুল' : 'School'}</option><option value="UG">{isBn ? 'স্নাতক' : 'UG'}</option><option value="PG">{isBn ? 'স্নাতকোত্তর' : 'PG'}</option></select></label>{level === 'PG' && <label className="form-label">{tr('Course area', isBn)}<select value={course} onChange={e => { setCourse(e.target.value); clearResult() }}><option value="">{tr('Choose course', isBn)}</option><option value="Other">{isBn ? 'অন্যান্য / সাধারণ' : 'Other / general'}</option><option value="Engineering">{isBn ? 'ইঞ্জিনিয়ারিং' : 'Engineering'}</option></select></label>}<label className="form-label">{isBn ? 'বার্ষিক পরিবারের আয় (₹)' : 'Annual family income (₹)'}<input type="number" min="0" value={income} onChange={e => { setIncome(e.target.value); clearResult() }} inputMode="numeric"/><small>{isBn ? 'K3 প্রার্থীদের ক্ষেত্রে আয়ের শর্ত প্রযোজ্য নয়।' : 'Income criterion does not apply to K3 applicants.'}</small></label><label className="form-label">{isBn ? 'শেষ পরীক্ষার নম্বর (%)' : 'Last qualifying marks (%)'}<input type="number" min="0" max="100" value={marks} onChange={e => { setMarks(e.target.value); clearResult() }} inputMode="decimal"/></label><label className="form-label">{isBn ? 'পড়াশোনায় বছর বিরতি আছে?' : 'Any year gap in study?'}<select value={yearGap} onChange={e => { setYearGap(e.target.value); clearResult() }}><option value="">{isBn ? 'বেছে নিন' : 'Choose one'}</option><option value="yes">{isBn ? 'হ্যাঁ' : 'Yes'}</option><option value="no">{isBn ? 'না' : 'No'}</option></select></label><label className="form-label">{isBn ? 'Kanyashree K3 আবেদন?' : 'Kanyashree K3 applicant?'}<select value={k3} onChange={e => { setK3(e.target.value); clearResult() }}>{yesNo}</select></label></div> : <div className="eligibility-controls"><label className="form-label">{tr('Opportunity region', isBn)}<select value={region} onChange={e => { setRegion(e.target.value); clearResult() }}><option value="">{tr('Choose region', isBn)}</option><option>West Bengal</option><option>Haryana</option><option>United Kingdom</option><option>All India</option></select></label><label className="form-label">{tr('Study level', isBn)}<select value={level} onChange={e => { setLevel(e.target.value); clearResult() }}><option value="">{tr('Choose level', isBn)}</option>{['School', 'UG', 'PG', 'Research'].map(item => <option key={item}>{item}</option>)}</select></label><label className="form-label">{tr('Course area', isBn)}<select value={course} onChange={e => { setCourse(e.target.value); clearResult() }}><option value="">{tr('Choose course', isBn)}</option>{['Arts', 'Science', 'Engineering'].map(item => <option key={item}>{item}</option>)}</select></label></div>}
    <button type="button" className="primary-cta eligibility-submit" disabled={scholarship.id === 'reliance' ? !citizen || !firstYear || !fullTime || !aptitude || !marks || !income : scholarship.id === 'svmcm' ? !domicile || !level || !marks || !yearGap || !k3 || (level === 'PG' && !course) || (k3 !== 'yes' && !income) : !region || !level || !course} onClick={check}>{tr('Check listing fit', isBn)} <ArrowRight size={15}/></button>{result !== null && <p className={result ? 'eligibility-result match' : 'eligibility-result review'} role="status">{result ? (isBn ? 'আপনার উত্তরগুলি প্রকাশিত প্রধান শর্তগুলির সঙ্গে মেলে। নথি ও বাকি শর্ত সরকারি সূত্রে যাচাই করুন।' : 'Your answers meet the published criteria checked here. Confirm documents and any remaining conditions on the official source.') : (isBn ? 'আপনার উত্তরের একটি বা একাধিক প্রকাশিত শর্তের সঙ্গে মেলেনি। সরকারি সূত্রে যাচাই করুন—এই টুল আবেদন প্রত্যাখ্যান করে না।' : 'One or more answers do not meet the published criteria shown here. Confirm on the official source; this tool does not decide your application.')}</p>}{!specialized && <p className="eligibility-result review">{isBn ? 'এই তালিকার যাচাইটি শুধু সাধারণ অঞ্চল, স্তর ও বিষয়ের ট্যাগ মেলায়; এটি পূর্ণ যোগ্যতার সিদ্ধান্ত নয়।' : 'This listing check only compares broad region, level and course tags. It is not a full eligibility decision.'}</p>}<a className="instructions-link" href={scholarship.eligibilityUrl || official} target="_blank" rel="noreferrer">{tr('Check official eligibility', isBn)} <ArrowUpRight size={13}/></a></> : <><p>{isBn ? 'ফর্মের নির্দিষ্ট নিয়ম জানতে সরকারি প্রদানকারীর নির্দেশনা দেখুন।' : 'For a form’s exact criteria, use the official provider’s instructions.'}</p><a className="instructions-link" href={official} target="_blank" rel="noreferrer">{tr('Check official eligibility', isBn)} <ArrowUpRight size={13}/></a></>}</div>
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [toolkitReturnPage, setToolkitReturnPage] = useState<Page>('guide')
  const [lang, setLang] = useState<'en' | 'bn'>('en')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => localStorage.getItem('formsathi-theme') === 'light' ? 'light' : 'dark')
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [portalFilter, setPortalFilter] = useState<'all' | PortalCategory>('all')
  const [sscQuery, setSscQuery] = useState('')
  const [homeSearch, setHomeSearch] = useState('')
  const [showHomeResults, setShowHomeResults] = useState(false)
  const [deviceFiles, setDeviceFiles] = useState<File[]>([])
  const [activeDeviceFile, setActiveDeviceFile] = useState<File | null>(null)
  const [guideId, setGuideId] = useState(() => localStorage.getItem('formsathi-guide') || 'nsp')
  const [guideTab, setGuideTab] = useState<GuideTab>('steps')
  const [applicationStage, setApplicationStage] = useState('draft')
  const [filterState, setFilterState] = useState('Any state')
  const [filterCourse, setFilterCourse] = useState('Any course')
  const [filterLevel, setFilterLevel] = useState('Any level')
  const [filterType, setFilterType] = useState('Fresh or renewal')
  const [selectedScholar, setSelectedScholar] = useState<Scholarship | null>(null)
  const [selectedPortal, setSelectedPortal] = useState<Portal | null>(null)
  const [checkerApplicationId, setCheckerApplicationId] = useState<ApplicationKind>('scholarship')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [targetKb, setTargetKb] = useState('100')
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const [toolMode, setToolMode] = useState<'compress' | 'convert' | 'pdf' | 'export' | 'pdf-compress' | 'merge-pdf'>('compress')
  const [toolFiles, setToolFiles] = useState<File[]>([])
  const [previewUrl, setPreviewUrl] = useState('')
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null)
  const [outputPdfUrl, setOutputPdfUrl] = useState('')
  const [outputName, setOutputName] = useState('')
  const [toolMessage, setToolMessage] = useState('')
  const [pdfPage, setPdfPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const uploadRef = useRef<HTMLInputElement>(null)
  const deviceFilesRef = useRef<HTMLInputElement>(null)
  const isBn = lang === 'bn'
  const currentGuide = guideCopy[guideId] || guideCopy.nsp
  const stageAdvice: Record<string, string> = {
    draft: 'Before final submission, open the saved draft and edit the incorrect field. Check the document against the field and save your changes.',
    submitted: 'Open the application status on the provider portal. Follow any edit link, verification notice or institute instruction shown there. If no correction action is offered, contact the provider or institute.',
    returned: 'If the provider has returned the application for correction, update only the flagged fields and resubmit within the date shown on the official portal. Save the new acknowledgement.',
    verified: 'After verification, the application may be locked. Check the provider’s published helpdesk or grievance process before taking another step; do not submit a duplicate unless the provider directs you to.'
  }
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem('formsathi-checks') || '{}'))

  useEffect(() => { document.documentElement.lang = lang === 'bn' ? 'bn' : 'en' }, [lang])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('formsathi-theme', theme) }, [theme])
  useEffect(() => { if (!photoFile) { setPreviewUrl(''); return }; const url = URL.createObjectURL(photoFile); setPreviewUrl(url); return () => URL.revokeObjectURL(url) }, [photoFile])
  useEffect(() => { if (outputBlob?.type === 'application/pdf') { const url = URL.createObjectURL(outputBlob); setOutputPdfUrl(url); return () => URL.revokeObjectURL(url) } setOutputPdfUrl('') }, [outputBlob])

  const go = (next: Page) => { if (next === 'toolkit' && page !== 'toolkit') setToolkitReturnPage(page); if (!['portal-detail', 'toolkit', 'checker'].includes(next)) setSelectedPortal(null); setPage(next); setMobileMenu(false); setMoreOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openGuide = (id: string, tab: GuideTab = 'steps') => { setGuideId(id); localStorage.setItem('formsathi-guide', id); setSelectedScholar(scholarships.find(s => s.id === id) || null); setGuideTab(tab); go('guide') }
  const openPortalGuide = (portal: Portal) => { setSelectedPortal(portal); go('portal-detail') }
  const openPortalChecker = () => { setCheckerApplicationId(selectedPortal?.kind === 'exam' ? 'examination' : 'government'); go('checker') }
  const toggleCheck = (key: string) => { const all = { ...checkedKeys, [`${guideId}:${key}`]: !checkedKeys[`${guideId}:${key}`] }; setCheckedKeys(all); localStorage.setItem('formsathi-checks', JSON.stringify(all)) }
  const checked = (key: string) => !!checkedKeys[`${guideId}:${key}`]
  const guideTaskCount = currentGuide.steps.length + currentGuide.docs.length
  const guideDoneCount = [...currentGuide.steps, ...currentGuide.docs].filter((_, i) => checked(`item-${i}`)).length
  const guideProgressPercent = guideTaskCount ? Math.round(guideDoneCount / guideTaskCount * 100) : 0
  const filteredScholarships = scholarships.filter(s => (filterState === 'Any state' || s.state === filterState || s.state === 'All India') && (filterCourse === 'Any course' || s.course === 'All courses' || s.course.includes(filterCourse)) && (filterLevel === 'Any level' || s.level.includes(filterLevel)) && (filterType === 'Fresh or renewal' || (filterType === 'Fresh application' ? !['reliance-pg', 'chevening'].includes(s.id) : ['nsp', 'svmcm', 'aikyashree', 'oasis'].includes(s.id))))
  const filteredPortals = portals.filter(p => (portalFilter === 'all' || portalCategory(p) === portalFilter) && `${p.name} ${p.aliases} ${p.domain} ${p.tag}`.toLowerCase().includes(query.toLowerCase().trim()))
  const filteredSscExams = sscExams.filter(e => `${e.name} ${e.full} ${e.level} ${e.aliases}`.toLowerCase().includes(sscQuery.toLowerCase().trim()))
  const homeHits = (() => {
    const q = homeSearch.toLowerCase().trim()
    if (!q) return []
    const portalHits = portals.filter(p => `${p.name} ${p.aliases} ${p.domain}`.toLowerCase().includes(q)).map(p => ({ kind: 'portal' as const, id: p.name, label: p.name, detail: `Official · ${p.domain}` }))
    const scholarshipHits = scholarships.filter(s => `${s.id} ${s.title} ${s.provider} ${s.category} ${s.state}`.toLowerCase().includes(q)).map(s => ({ kind: 'scholarship' as const, id: s.id, label: s.title, detail: `${s.category} · ${s.year}` }))
    return [...portalHits, ...scholarshipHits].slice(0, 5)
  })()
  const readyToolkit = (file?: File) => { setPhotoFile(file || null); setToolFiles([]); setOutputBlob(null); setFormat('image/jpeg'); setTargetKb('100'); setToolMode('compress'); setToolkitReturnPage(selectedPortal ? 'portal-detail' : 'guide'); go('toolkit') }
  const openSetupToolkit = (file?: File) => { setPhotoFile(file || null); setToolFiles([]); if (file) { setFormat('image/jpeg'); setTargetKb('100') }; setToolMode('compress'); setOutputBlob(null); setToolkitReturnPage('setup'); go('toolkit') }
  const routeHomeSearch = (hit?: { kind: 'portal' | 'scholarship'; id: string }) => {
    const target = hit || homeHits[0]
    if (target?.kind === 'scholarship') { openGuide(target.id); setShowHomeResults(false); return }
    if (target?.kind === 'portal') { const portal = portals.find(item => item.name === target.id); if (portal) openPortalGuide(portal); else { setQuery(target.id); setPortalFilter('all'); go('portals') }; setShowHomeResults(false); return }
    const normalized = homeSearch.toLowerCase()
    if (/form|mistake|application|ফর্ম|ভুল/.test(normalized)) openGuide('nsp')
    else { setQuery(homeSearch); go('portals') }
    setShowHomeResults(false)
  }
  const addDeviceFiles = (files: FileList | null) => {
    if (!files) return
    const supported = Array.from(files).filter(file => file.type.startsWith('image/') || file.type === 'application/pdf')
    setDeviceFiles(prev => [...prev, ...supported.filter(file => !prev.some(existing => existing.name === file.name && existing.size === file.size))])
  }
  const prepareDeviceFile = (file: File) => {
    if (file.type === 'application/pdf') { setToolFiles([file]); setToolMode('export'); setOutputBlob(null); go('toolkit') }
    else readyToolkit(file)
  }
  const useDeviceFileInGuide = (file: File) => { setActiveDeviceFile(file); openGuide('nsp') }
  const possibleDocType = (file: File) => {
    const name = file.name.toLowerCase()
    if (/photo|passport|image|pic/.test(name)) return 'Possible photograph'
    if (/mark|result|grade|transcript/.test(name)) return 'Possible marksheet'
    if (/bank|passbook|ifsc/.test(name)) return 'Possible bank proof'
    if (/aadhaar|aadhar|pan|identity|idcard/.test(name)) return 'Possible identity proof'
    if (/income|certificate|caste/.test(name)) return 'Possible certificate'
    return 'Unclassified file'
  }
  const isPdfFile = (file: File) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  const sourceFiles = toolMode === 'export' || toolMode === 'pdf-compress' || toolMode === 'merge-pdf' ? toolFiles.filter(isPdfFile) : toolFiles.filter(f => f.type.startsWith('image/'))
  const accept = toolMode === 'export' || toolMode === 'pdf-compress' || toolMode === 'merge-pdf' ? 'application/pdf,.pdf' : toolMode === 'pdf' ? 'image/jpeg,image/png' : 'image/*'
  const addToolFiles = (files: FileList | null) => {
    if (!files) return
    const selected = Array.from(files)
    const isPdfMode = toolMode === 'export' || toolMode === 'pdf-compress' || toolMode === 'merge-pdf'
    let rejected = false
    const valid = selected.filter(file => {
      const ext = file.name.toLowerCase().split('.').pop()
      const isJpegOrPng = file.type === 'image/jpeg' || file.type === 'image/png' || ext === 'jpg' || ext === 'jpeg' || ext === 'png'
      const okay = isPdfMode ? isPdfFile(file) : toolMode === 'pdf' ? isJpegOrPng : file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp'].includes(ext || '')
      if (!okay) { rejected = true; setToolMessage(isPdfMode ? 'Choose a PDF file for this tool.' : 'Choose a supported image file for this tool.') }
      else if (file.size > 50 * 1024 * 1024) { rejected = true; setToolMessage('Files over 50 MB are not processed in this browser. Choose a smaller file.') }
      return okay && file.size <= 50 * 1024 * 1024
    })
    if (valid.length) {
      const multiple = toolMode === 'pdf' || toolMode === 'merge-pdf'
      setToolFiles(prev => multiple ? [...prev, ...valid] : [valid[0]])
      setOutputBlob(null)
      if (!rejected) setToolMessage('')
    }
  }
  const movePhoto = (index: number, delta: number) => { setToolFiles(prev => { const next = [...prev]; const target = index + delta; if (target < 0 || target >= next.length) return prev; [next[index], next[target]] = [next[target], next[index]]; return next }) }
  const makeCanvasImage = async (file: File) => new Promise<HTMLCanvasElement>((resolve, reject) => { const img = new Image(); const u = URL.createObjectURL(file); img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d')!.drawImage(img, 0, 0); URL.revokeObjectURL(u); resolve(c) }; img.onerror = () => { URL.revokeObjectURL(u); reject(new Error('This image could not be opened.')) }; img.src = u })
  const canvasBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) => new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('Could not create the output file.')), type, quality))
  const processImage = async () => {
    if (!photoFile) { setToolMessage(isBn ? 'প্রথমে একটি ছবি যোগ করুন।' : 'Choose an image to get started.'); return }
    setBusy(true); setOutputBlob(null); setToolMessage('')
    try {
      const canvas = await makeCanvasImage(photoFile)
      if (toolMode === 'convert') { const blob = await canvasBlob(canvas, format, .94); setOutputBlob(blob); setOutputName(`formsathi-converted.${format === 'image/jpeg' ? 'jpg' : 'png'}`); setToolMessage('Conversion complete. Your file stays on this device.') }
      else {
        const limit = Number(targetKb) * 1024
        if (!Number.isFinite(limit) || limit < 1) throw new Error('Enter a target size greater than 0 KB.')
        let lo = 0.08, hi = 0.96, best: Blob | null = null
        for (let i = 0; i < 9; i++) { const q = (lo + hi) / 2; const blob = await canvasBlob(canvas, 'image/jpeg', q); if (blob.size <= limit) { best = blob; lo = q } else hi = q }
        if (best) { setOutputBlob(best); setOutputName('formsathi-compressed.jpg'); setToolMessage(`Ready at ${(best.size / 1024).toFixed(1)} KB. Original: ${(photoFile.size / 1024).toFixed(1)} KB.`) }
        else { const lowest = await canvasBlob(canvas, 'image/jpeg', .08); setOutputBlob(lowest); setOutputName('formsathi-compressed.jpg'); setToolMessage(`The ${targetKb} KB target could not be met. Smallest result is ${(lowest.size / 1024).toFixed(1)} KB. Try cropping or reducing image dimensions before uploading.`) }
      }
    } catch (e) { setToolMessage(e instanceof Error ? e.message : 'Could not process this image.') } finally { setBusy(false) }
  }
  const createPdf = async () => {
    if (!sourceFiles.length) { setToolMessage('Add one or more photos first.'); return }
    setBusy(true); setToolMessage('');
    try { const { PDFDocument } = await import('pdf-lib'); const pdf = await PDFDocument.create(); for (const f of sourceFiles) { const bytes = await f.arrayBuffer(); const image = f.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes); const p = pdf.addPage([image.width, image.height]); p.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height }) }; const blob = new Blob([await pdf.save()], { type: 'application/pdf' }); setOutputBlob(blob); setOutputName('formsathi-documents.pdf'); setToolMessage(`PDF ready with ${sourceFiles.length} page${sourceFiles.length === 1 ? '' : 's'} · ${(blob.size / 1024).toFixed(1)} KB.`) } catch (e) { setToolMessage(e instanceof Error ? e.message : 'Could not create this PDF. Photos must be JPG or PNG.') } finally { setBusy(false) }
  }
  const mergePdfs = async () => {
    if (sourceFiles.length < 2) { setToolMessage('Choose at least two PDF files to merge.'); return }
    if (sourceFiles.length > 20 || sourceFiles.reduce((sum, file) => sum + file.size, 0) > 100 * 1024 * 1024) { setToolMessage('Choose up to 20 PDFs with a combined size under 100 MB for this on-device merge.'); return }
    setBusy(true); setOutputBlob(null); setToolMessage('Reading PDF files on this device…')
    try {
      const { PDFDocument } = await import('pdf-lib')
      const merged = await PDFDocument.create()
      let pageCount = 0
      for (const file of sourceFiles) {
        const original = await PDFDocument.load(await file.arrayBuffer())
        pageCount += original.getPageCount()
        if (pageCount > 100) throw new Error('This merge is limited to 100 total pages. Remove some PDFs and try again.')
        const pages = await merged.copyPages(original, original.getPageIndices())
        pages.forEach(page => merged.addPage(page))
      }
      const blob = new Blob([await merged.save({ useObjectStreams: true })], { type: 'application/pdf' })
      setOutputBlob(blob); setOutputName('formsathi-merged.pdf'); setToolMessage(`Merged ${sourceFiles.length} PDFs into ${pageCount} pages · ${(blob.size / 1024).toFixed(1)} KB.`)
    } catch (error) { setToolMessage(error instanceof Error ? error.message : 'Could not merge these PDFs. Password-protected or damaged files may not open.') } finally { setBusy(false) }
  }
  const compressPdf = async () => {
    const file = sourceFiles[0]
    const target = Number(targetKb) * 1024
    if (!file) { setToolMessage('Choose a PDF to compress.'); return }
    if (!Number.isFinite(target) || target < 1024) { setToolMessage('Enter a target size of at least 1 KB.'); return }
    if (file.size <= target) { setOutputBlob(file); setOutputName(file.name); setToolMessage(`This PDF is already under ${targetKb} KB. Original size: ${(file.size / 1024).toFixed(1)} KB.`); return }
    setBusy(true); setOutputBlob(null); setToolMessage('Preparing pages for local compression…')
    let pdf: { destroy: () => Promise<void> } | undefined
    try {
      const pdfjsLib = await import('pdfjs-dist')
      const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
      pdfjsLib.GlobalWorkerOptions.workerSrc = worker
      const loaded = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
      pdf = loaded
      if (loaded.numPages > 40) throw new Error('This on-device compression tool supports up to 40 pages at a time. Split the document and try again.')
      const { PDFDocument } = await import('pdf-lib')
      const attempts = [{ scale: 1.25, quality: 0.84 }, { scale: 1.05, quality: 0.68 }, { scale: 0.9, quality: 0.52 }, { scale: 0.75, quality: 0.38 }]
      let smallest: Blob | null = null
      for (const [attemptIndex, attempt] of attempts.entries()) {
        setToolMessage(`Compressing PDF pages on this device · pass ${attemptIndex + 1} of ${attempts.length}…`)
        const compressed = await PDFDocument.create()
        for (let pageNumber = 1; pageNumber <= loaded.numPages; pageNumber++) {
          const page = await loaded.getPage(pageNumber)
          const sourceViewport = page.getViewport({ scale: 1 })
          const scale = Math.min(attempt.scale, 1800 / sourceViewport.width, 1800 / sourceViewport.height, Math.sqrt(3200000 / (sourceViewport.width * sourceViewport.height)))
          const viewport = page.getViewport({ scale: Math.max(0.1, scale) })
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.ceil(viewport.width)); canvas.height = Math.max(1, Math.ceil(viewport.height))
          const context = canvas.getContext('2d', { alpha: false })
          if (!context) throw new Error('Could not prepare a page canvas for compression.')
          context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height)
          await page.render({ canvasContext: context, viewport }).promise
          const image = await canvasBlob(canvas, 'image/jpeg', attempt.quality)
          canvas.width = 0; canvas.height = 0
          const embedded = await compressed.embedJpg(await image.arrayBuffer())
          const outputPage = compressed.addPage([viewport.width, viewport.height])
          outputPage.drawImage(embedded, { x: 0, y: 0, width: viewport.width, height: viewport.height })
          page.cleanup()
        }
        const candidate = new Blob([await compressed.save({ useObjectStreams: true })], { type: 'application/pdf' })
        if (!smallest || candidate.size < smallest.size) smallest = candidate
        if (candidate.size <= target) { smallest = candidate; break }
      }
      if (!smallest) throw new Error('Could not create a compressed PDF from this file.')
      setOutputBlob(smallest); setOutputName('formsathi-compressed.pdf')
      setToolMessage(smallest.size <= target ? `Target met · ${targetKb} KB requested, ${(smallest.size / 1024).toFixed(1)} KB output from ${(file.size / 1024).toFixed(1)} KB.` : `The ${targetKb} KB target could not be met. Smallest result is ${(smallest.size / 1024).toFixed(1)} KB. Try fewer pages or a larger target.`)
    } catch (error) { setToolMessage(error instanceof Error ? error.message : 'Could not compress this PDF.') } finally { await pdf?.destroy?.().catch(() => undefined); setBusy(false) }
  }
  const exportPdf = async () => {
    const file = sourceFiles[0]; if (!file) { setToolMessage('Choose a PDF first.'); return }
    setBusy(true); setToolMessage('')
    try { const pdfjsLib = await import('pdfjs-dist'); const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default; pdfjsLib.GlobalWorkerOptions.workerSrc = worker; const data = new Uint8Array(await file.arrayBuffer()); const pdf = await pdfjsLib.getDocument({ data }).promise; const pageNo = Math.max(1, Math.min(pdfPage, pdf.numPages)); const p = await pdf.getPage(pageNo); const viewport = p.getViewport({ scale: 2 }); const canvas = document.createElement('canvas'); canvas.width = viewport.width; canvas.height = viewport.height; await p.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise; const mime = format; const blob = await canvasBlob(canvas, mime, .94); setOutputBlob(blob); setOutputName(`formsathi-page-${pageNo}.${mime === 'image/jpeg' ? 'jpg' : 'png'}`); setToolMessage(`Page ${pageNo} of ${pdf.numPages} exported · ${(blob.size / 1024).toFixed(1)} KB.`) } catch (e) { setToolMessage(e instanceof Error ? e.message : 'Could not read this PDF.') } finally { setBusy(false) }
  }
  const download = () => { if (!outputBlob) return; const u = URL.createObjectURL(outputBlob); const a = document.createElement('a'); a.href = u; a.download = outputName; a.click(); URL.revokeObjectURL(u) }

  const nav = <>
    <button onClick={() => go('home')} className={page === 'home' ? 'nav-link active' : 'nav-link'}>{isBn ? 'হোম' : 'Home'}</button>
    <button onClick={() => go('portals')} className={page === 'portals' || page === 'portal-detail' ? 'nav-link active' : 'nav-link'}>{isBn ? 'পোর্টাল ও যোজনা' : 'Services & schemes'}</button>
    <button onClick={() => go('scholarships')} className={page === 'scholarships' || (page === 'guide' && !!selectedScholar) ? 'nav-link active' : 'nav-link'}>{isBn ? 'বৃত্তি খুঁজুন' : 'Scholarships'}</button>
    <button onClick={() => go('tracker')} className={page === 'tracker' ? 'nav-link active' : 'nav-link'}><ClipboardCheck size={14}/> {isBn ? 'আমার আবেদন' : 'My applications'}</button>
    <div className="more-tools-menu">
      <button type="button" aria-haspopup="menu" aria-expanded={moreOpen} className={page === 'ssc' || page === 'toolkit' || page === 'checker' || page === 'setup' ? 'nav-link more-tools-trigger active' : 'nav-link more-tools-trigger'} onClick={() => setMoreOpen(open => !open)}><MoreHorizontal size={16}/>{isBn ? 'আরও টুল' : 'More tools'}<ChevronDown size={14}/></button>
      {moreOpen && <div className="more-tools-panel" role="menu">
        <button role="menuitem" onClick={() => go('ssc')}><span>{isBn ? 'SSC ও প্রবেশিকা পরীক্ষা' : 'SSC & entrance exams'}</span><small>{isBn ? 'পরীক্ষার নির্দেশিকা দেখুন' : 'View exam guides'}</small></button>
        <button role="menuitem" onClick={() => go('setup')}><span>{isBn ? 'ধাপে ধাপে আবেদন প্রস্তুতি' : 'Guided application setup'}</span><small>{isBn ? 'আবেদন ও নথি গুছিয়ে নিন' : 'Organise an application and documents'}</small></button>
        <button role="menuitem" onClick={() => go('toolkit')}><span>{isBn ? 'ডকুমেন্ট টুলস' : 'Document tools'}</span><small>{isBn ? 'ফাইল প্রস্তুত করুন' : 'Prepare a file'}</small></button>
        <button role="menuitem" onClick={() => { setCheckerApplicationId('scholarship'); go('checker') }}><span>{isBn ? 'নথি যাচাই' : 'Document checker'}</span><small>{isBn ? 'ফাইল পরীক্ষা করুন' : 'Check a file'}</small></button>
      </div>}
    </div>
  </>

  return <div className="app-shell min-h-screen bg-[#f8f6f0] text-[#19352b]">
    <header className="topbar"><div className="topbar-inner"><button className="brand" onClick={() => go('home')} aria-label="FormSathi home"><span className="brand-mark" aria-hidden="true"><svg className="brand-symbol" viewBox="0 0 36 36" fill="none"><rect x="4.75" y="4.75" width="26.5" height="26.5" rx="8.25" fill="#14243D"/><path d="M13.2 10.75h8.4l4.45 4.55v10.2c0 1.2-.95 2.15-2.15 2.15H13.2c-1.2 0-2.15-.95-2.15-2.15V12.9c0-1.2.95-2.15 2.15-2.15Z" fill="#F5F7FF"/><path d="M21.3 10.9v4.8h4.5M14.5 18.5h7M14.5 21.2h4.2" stroke="#7387B8" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/><path d="m20.2 23.7 1.65 1.65 3.1-3.4" stroke="#48B18D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span className="brand-wordmark"><span className="brand-name">Form<span className="brand-accent">Sathi</span></span><small>YOUR APPLICATION COMPANION</small></span></button><nav className="desktop-nav">{nav}</nav><div className="header-actions"><button className="language-button" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} aria-label="Change language"><Languages size={16}/><span>{lang === 'en' ? 'বাংলা' : 'English'}</span></button><div className="appearance-control"><button type="button" className="appearance-button" aria-label={isBn ? 'রঙের ধরন' : 'Appearance'} aria-controls="appearance-panel" aria-expanded={appearanceOpen} onClick={() => setAppearanceOpen(open => !open)}><span className="appearance-glyph">{theme === 'dark' ? <Moon size={16}/> : <Sun size={16}/>}</span><span>{isBn ? 'রঙের ধরন' : 'Appearance'}</span></button>{appearanceOpen && <div id="appearance-panel" className="appearance-panel" role="group" aria-label={isBn ? 'থিম বেছে নিন' : 'Choose a theme'}><strong>{isBn ? 'থিম বেছে নিন' : 'Choose a theme'}</strong><button type="button" aria-pressed={theme === 'light'} className={theme === 'light' ? 'theme-choice selected' : 'theme-choice'} onClick={() => { setTheme('light'); setAppearanceOpen(false) }}><Sun size={17}/>{isBn ? 'হালকা' : 'Light'}{theme === 'light' && <Check size={15}/>}</button><button type="button" aria-pressed={theme === 'dark'} className={theme === 'dark' ? 'theme-choice selected' : 'theme-choice'} onClick={() => { setTheme('dark'); setAppearanceOpen(false) }}><Moon size={17}/>{isBn ? 'গাঢ়' : 'Dark'}{theme === 'dark' && <Check size={15}/>}</button><small>{isBn ? 'পছন্দটি এই ডিভাইসে সংরক্ষিত থাকবে।' : 'Your choice is saved on this device.'}</small></div>}</div><button className="saved-button" aria-label={isBn ? 'আমার চেকলিস্ট' : 'My checklist'} onClick={() => openGuide(guideId)}><span className="saved-dot"><Check size={12}/></span><span>{isBn ? 'আমার চেকলিস্ট' : 'My checklist'}</span></button><button className="menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div></div>{mobileMenu && <nav className="mobile-nav">{nav}</nav>}</header>

    <div className="setup-page-shell" hidden={page !== 'setup'}><GuidedApplicationSetup isBn={isBn} onOpenToolkit={openSetupToolkit} onOpenOfficialFinder={() => go('portals')}/></div>

    {page === 'home' && <main>
      <section className="hero page-wrap"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> {isBn ? 'আপনার নির্ভরযোগ্য আবেদন সাথী' : 'A FRIENDLY GUIDE FOR EVERY FORM'}</div><h1>{isBn ? <>আবেদন করুন<br/><em>আত্মবিশ্বাসের সাথে।</em></> : <>Big forms.<br/><em>Small steps.</em></>}</h1><p className="hero-desc">{isBn ? 'সরকারি পোর্টাল খুঁজুন, ফর্ম ঠিকভাবে পূরণ করুন এবং পড়াশোনার সুযোগ খুঁজে নিন।' : 'Find official portals, fill forms with confidence, and make your next opportunity a little easier.'}</p><form className="home-search" onSubmit={e => { e.preventDefault(); setShowHomeResults(true); routeHomeSearch() }}><Search size={19}/><input value={homeSearch} onChange={e => { setHomeSearch(e.target.value); setShowHomeResults(true) }} onFocus={() => setShowHomeResults(true)} placeholder={isBn ? 'যেমন: NSP ফর্ম, আধার, পরীক্ষা…' : 'Search forms, schemes, portals, scholarships…'} aria-label={isBn ? 'ফর্ম, যোজনা বা পোর্টাল খুঁজুন' : 'Search forms, schemes, portals and scholarships'}/><button type="submit" aria-label="Find guidance"><ArrowRight size={17}/></button></form>{showHomeResults && homeSearch.trim() && <div className="home-search-results">{homeHits.length ? homeHits.map(hit => <button type="button" key={hit.kind+hit.id} onClick={() => routeHomeSearch(hit)}><span className="home-hit-icon">{hit.kind === 'portal' ? <Globe2 size={15}/> : <GraduationCap size={15}/>}</span><span><b>{hit.label}</b><small>{hit.detail}</small></span><ChevronRight size={15}/></button>) : <button type="button" className="generic-search-hit" onClick={() => routeHomeSearch()}><span className="home-hit-icon"><BookOpen size={15}/></span><span><b>{isBn ? 'ফর্মের গাইডলাইন দেখুন' : 'Show me form guidance'}</b><small>{isBn ? 'পোর্টাল বা বৃত্তির নামও লিখতে পারেন' : 'Search by a portal or scholarship name too'}</small></span><ChevronRight size={15}/></button>}</div>}<div className="trust-row"><div className="trust-flow" role="img" aria-label={isBn ? 'আবেদনের ধাপ: খুঁজুন, প্রস্তুত করুন, পর্যালোচনা করুন' : 'Application flow: find, prepare and review'}>
  <span className="trust-flow-step"><span className="trust-flow-node"><Search size={12}/></span><small>{isBn ? 'খুঁজুন' : 'Find'}</small></span>
  <span className="trust-flow-connector" aria-hidden="true"/>
  <span className="trust-flow-step"><span className="trust-flow-node"><FileCheck2 size={12}/></span><small>{isBn ? 'গুছান' : 'Prepare'}</small></span>
  <span className="trust-flow-connector" aria-hidden="true"/>
  <span className="trust-flow-step"><span className="trust-flow-node"><CheckCircle2 size={12}/></span><small>{isBn ? 'যাচাই' : 'Review'}</small></span>
</div><span><strong>{tr('Clear steps, every time', isBn)}</strong><small>{tr('English & বাংলা · Your files stay yours', isBn)}</small></span><ShieldCheck size={18} className="trust-shield"/></div></div><div className="hero-art" aria-label="Illustration of a student preparing an application"><div className="art-sun"/><div className="art-plant plant-one">✿</div><div className="art-card"><div className="paper-head"><span className="paper-mini-logo">FS</span><span className="paper-tag">APPLICATION GUIDE</span><span className="paper-check"><Check size={13}/></span></div><div className="paper-title">Your next<br/>step, made clear.</div><div className="paper-line long"/><div className="paper-line medium"/><div className="paper-field"><small>Applicant name</small><span>Ananya Das <b>✓</b></span></div><div className="paper-field"><small>Documents checklist</small><span className="paper-progress"><i/></span></div><div className="paper-footer"><span><CheckCircle2 size={13}/> Ready to review</span><ArrowRight size={15}/></div></div><div className="art-note note-one"><Sparkles size={15}/> One step at a time</div><div className="art-note note-two"><span>✓</span> Save your progress</div><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/></div></section>
      <section className="action-section page-wrap"><div className="section-kicker">LET'S GET STARTED</div><div className="section-heading-row"><div><h2>{isBn ? 'আপনি কী করতে চান?' : 'What are you trying to do?'}</h2><p>Choose a starting point. We’ll walk through it together.</p></div><span className="little-squiggle">〰</span></div><div className="action-grid">{actionCards.map((a, i) => { const Icon = a.icon; return <button className="action-card" onClick={() => a.title === 'Fill a form' ? go('setup') : a.title === 'Fix a mistake' ? openGuide('nsp') : go(a.key as Page)} key={a.title}><span className={`action-icon ${a.tint}`}><Icon size={21}/></span><span className="action-number">0{i + 1}</span><strong>{isBn ? ['ফর্ম পূরণ করুন','ভুল সংশোধন করুন','বৃত্তি খুঁজুন','ডকুমেন্ট তৈরি করুন'][i] : a.title}</strong><small>{a.desc}</small><span className="action-arrow"><ArrowRight size={16}/></span></button> })}</div></section>
      <SiteSafetyChecker isBn={isBn}/>
      <details className="document-library page-wrap" open={deviceFiles.length > 0}><summary className="library-summary"><span className="library-summary-icon"><FileImage size={17}/></span><span><b>{isBn ? "আপনার নথি আগে থেকেই আছে?" : "Already have your documents?"}</b><small>{isBn ? "ঐচ্ছিকভাবে ফাইল বেছে নিন" : "Optional · Select only the files you want to use"}</small></span><ChevronDown size={17}/></summary><div className="library-details-content"><input ref={deviceFilesRef} type="file" accept="image/*,application/pdf" multiple hidden onChange={e => addDeviceFiles(e.target.files)}/><div className="library-heading"><span className="action-icon sand"><FileCheck2 size={20}/></span><div><span className="section-kicker">OPTIONAL · ON YOUR DEVICE</span><h2>Bring your documents together.</h2><p>Select specific files to review them and prepare them for a guide. They stay in this browser.</p></div><button className="library-add" onClick={() => deviceFilesRef.current?.click()}><Upload size={15}/> Choose files</button></div><div className="library-safety"><ShieldCheck size={16}/><span>Only files you select are read. FormSathi does not upload them or scan your whole device. Identity numbers and OTPs stay on official portals.</span></div>{deviceFiles.length > 0 && <div className="device-file-list"><div className="device-list-label">Selected on this device · {deviceFiles.length}</div>{deviceFiles.map((file,index) => <div className="device-file-row" key={file.name+file.size+index}><span className="device-file-icon">{file.type === 'application/pdf' ? <FileText size={17}/> : <FileImage size={17}/>}</span><span className="device-file-copy"><b>{file.name}</b><small>{possibleDocType(file)} · {file.type || 'File'} · {(file.size/1024).toFixed(1)} KB</small></span><button className="device-file-use" onClick={() => useDeviceFileInGuide(file)}>Use with a guide</button><button className="device-file-prepare" onClick={() => prepareDeviceFile(file)}>Prepare file <ArrowRight size={13}/></button><button className="remove-device-file" aria-label="Remove file" onClick={() => setDeviceFiles(prev => prev.filter((_,i) => i !== index))}><X size={14}/></button></div>)}</div>}{deviceFiles.length === 0 && <div className="library-empty"><FileImage size={18}/><span>JPG, PNG and PDF · Choose only the documents you want to work with</span></div>}</div></details><section className="portal-band page-wrap"><div className="portal-band-copy"><span className="section-kicker">OFFICIAL, NOT OVERWHELMING</span><h2>Find the right<br/><em>starting point.</em></h2><p>Quick links to the portals students use most. We’ll make sure you know where you’re going.</p><button className="text-link" onClick={() => go('portals')}>Explore all portals <ArrowRight size={16}/></button></div><div className="portal-preview-grid">{portals.slice(0, 4).map((p, i) => <button key={p.name} className="portal-preview" onClick={() => go('portals')}><PortalMark portal={p} className={`portal-preview-icon p${i}`} /><span><strong>{p.name}</strong><small>{p.domain}</small></span><ArrowUpRight size={15}/></button>)}</div><div className="leaf-deco">✿</div></section>
      <section className="scholar-callout page-wrap"><div className="callout-badge"><GraduationCap size={19}/></div><div><span className="section-kicker">A LITTLE HELP WITH BIG DREAMS</span><h2>Let’s find a scholarship<br/>that fits <em>your next chapter.</em></h2><p>National, state, private and research opportunities—together in one place.</p></div><button className="round-arrow" onClick={() => go('scholarships')} aria-label="Explore scholarships"><ArrowRight size={20}/></button><span className="callout-flower">✳</span></section>
      <section className="promise-row page-wrap"><div><ShieldCheck/><span><b>Your information stays safe</b><small>We never ask for passwords or OTPs</small></span></div><div><HeartHandshake/><span><b>Made for real students</b><small>Clear, practical, no-jargon help</small></span></div><div><Globe2/><span><b>Two languages, one guide</b><small>English and Bengali, side by side</small></span></div></section>
    </main>}

    {page === 'portals' && <main className="page-wrap inner-page"><button className="back-link" onClick={() => go('home')}><ArrowLeft size={16}/> Back home</button><div className="inner-heading"><span className="eyebrow"><span className="eyebrow-dot"/> OFFICIAL PORTAL FINDER</span><h1>{isBn ? <>পরিষেবা ও <em>যোজনা খুঁজুন।</em></> : <>Find a service or <em>scheme.</em></>}</h1><p>{isBn ? "নাম লিখুন অথবা বিভাগ বেছে নিন। সরকারি ডোমেইন আগে দেখুন।" : "Search by name or browse a category. Check the official domain before you continue."}</p></div><div className="search-box"><Search size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Try “Adhar”, “Digilock”, PAN, আধার…" aria-label="Search official portals"/><kbd>⌘ K</kbd></div><div className="portal-filters" role="group" aria-label={isBn ? "পরিষেবার বিভাগ বাছুন" : "Choose a service category"}><button className={portalFilter === 'all' ? 'selected' : ''} onClick={() => setPortalFilter('all')}>{isBn ? 'সব বিভাগ' : 'All categories'}</button>{portalCategories.map(category => <button key={category.id} className={portalFilter === category.id ? 'selected' : ''} onClick={() => setPortalFilter(category.id)}>{isBn ? category.bn : category.en}</button>)}</div><div className="portal-list">{filteredPortals.length ? filteredPortals.map((p, i) => <button type="button" className="portal-card portal-card-open" key={p.name} onClick={() => openPortalGuide(p)}><PortalMark portal={p} className={`portal-large-icon p${i % 4}`} /><div className="portal-card-main"><span className="portal-tag">{portalCategoryLabel(portalCategory(p), isBn)}</span><h3>{p.name}</h3><span className="official-domain"><ShieldCheck size={14}/> Official domain · {p.domain}</span><p>{isBn ? "নথি তালিকা ও ধাপে ধাপে নির্দেশিকা দেখুন।" : "Open the document checklist and step-by-step guide."}</p></div><span className="portal-card-open-hint">{isBn ? "নির্দেশিকা খুলুন" : "Open guide"} <ChevronRight size={16}/></span></button>) : <div className="empty-state"><Search size={28}/><b>No portal matched that search.</b><span>Try a shorter name, Bengali spelling or common spelling.</span></div>}</div><div className="safety-note"><ShieldCheck size={19}/><span><b>Stay safe online.</b> Check the URL before opening it. No agent can guarantee approval for a fee. FormSathi never collects your identity numbers, passwords or OTPs; enter them only on a verified official website.</span></div></main>}

        {page === 'portal-detail' && selectedPortal && <PortalGuide portal={selectedPortal} isBn={isBn} onBack={() => go('portals')} onOpenToolkit={() => go('toolkit')} onOpenChecker={openPortalChecker}/>}

        {page === 'ssc' && <main className="page-wrap inner-page ssc-page"><button className="back-link" onClick={() => go('home')}><ArrowLeft size={16}/> Back home</button><div className="ssc-hero"><div className="ssc-seal">SSC</div><div><span className="eyebrow"><span className="eyebrow-dot"/> STAFF SELECTION COMMISSION</span><h1>Find your <em>SSC exam.</em></h1><p>Explore the main SSC exams, see what each is called, and use the Commission’s own notices for current dates, vacancies and rules.</p></div></div><div className="search-box"><Search size={20}/><input value={sscQuery} onChange={e => setSscQuery(e.target.value)} placeholder="Search CGL, CHSL, constable, engineer…" aria-label="Search SSC exams"/><kbd>{filteredSscExams.length} exams</kbd></div><div className="ssc-grid">{filteredSscExams.length ? filteredSscExams.map((exam,index) => <article className="ssc-card" key={exam.name}><span className={`ssc-card-icon p${index % 4}`}>{index + 1}</span><div className="ssc-card-body"><span className="portal-tag">{exam.level}</span><h2>{exam.name}</h2><p>{exam.full}</p><span className="official-domain"><ShieldCheck size={14}/> Official source · ssc.gov.in</span><div className="ssc-actions"><a className="official-btn" href={exam.href} target="_blank" rel="noreferrer">Check official details <ArrowUpRight size={15}/></a></div></div></article>) : <div className="empty-state"><Search size={28}/><b>No SSC exam matched.</b><span>Try CGL, 10+2, MTS, police or engineer.</span></div>}</div><div className="source-disclaimer"><CircleHelp size={18}/><span>Exam dates, vacancies, age limits and qualifications can change. Check the current notification and examination calendar on the official SSC website before applying.</span></div><div className="ssc-quick-links"><a className="outline-btn" href="https://ssc.gov.in/for-candidates/examination-calendar" target="_blank" rel="noreferrer">SSC examination calendar <ArrowUpRight size={14}/></a><a className="outline-btn" href="https://ssc.gov.in/for-candidates/scheme-of-examination" target="_blank" rel="noreferrer">SSC schemes of examination <ArrowUpRight size={14}/></a></div></main>}

{page === 'scholarships' && <main className="page-wrap inner-page"><button className="back-link" onClick={() => go('home')}><ArrowLeft size={16}/> {isBn ? 'হোমে ফিরুন' : 'Back home'}</button><div className="inner-heading"><span className="eyebrow"><span className="eyebrow-dot"/> {isBn ? 'সুযোগ খুঁজুন' : 'OPPORTUNITIES, MADE CLEAR'}</span><h1>{isBn ? <>আপনার <em>বৃত্তি খুঁজুন।</em></> : <>Find your <em>scholarship.</em></>}</h1><p>{isBn ? 'কিছু তথ্য দিয়ে খোঁজা শুরু করুন। প্রতিটি তালিকা অফিসিয়াল সূত্রের সঙ্গে যুক্ত।' : 'Start with a few details. Every listing links to its official source.'}</p></div><div className="filter-panel"><div className="filter-title"><span><Search size={16}/> Your filters</span><button onClick={() => { setFilterState('Any state'); setFilterCourse('Any course'); setFilterLevel('Any level'); setFilterType('Fresh or renewal') }}>Clear all</button></div><div className="filter-controls"><label>State<select value={filterState} onChange={e => setFilterState(e.target.value)}><option>Any state</option><option>West Bengal</option><option>Haryana</option><option>United Kingdom</option></select><ChevronDown size={14}/></label><label>Course<select value={filterCourse} onChange={e => setFilterCourse(e.target.value)}><option>Any course</option><option>Engineering</option><option>Arts</option><option>Science</option></select><ChevronDown size={14}/></label><label>Study level<select value={filterLevel} onChange={e => setFilterLevel(e.target.value)}><option>Any level</option><option>School</option><option>UG</option><option>PG</option><option>Research</option></select><ChevronDown size={14}/></label><label>Application<select value={filterType} onChange={e => setFilterType(e.target.value)}><option>Fresh or renewal</option><option>Fresh application</option><option>Renewal</option></select><ChevronDown size={14}/></label></div></div><div className="results-heading"><span>{filteredScholarships.length} places to explore</span><span>Last checked · {checkedOn}</span></div><div className="scholarship-grid">{filteredScholarships.map(s => <article key={s.id} className="scholar-card"><div className={`scholar-art ${s.color}`}><span className="scholar-symbol">{s.icon}</span><span className="category-pill">{s.category}</span><span className="scholar-illustration"><i/><b/><em/></span></div><div className="scholar-body"><div className="provider-line">{s.provider}</div><h3>{s.title}</h3><div className="scholar-meta"><span><GraduationCap size={14}/>{s.level}</span><span><Globe2 size={13}/>{s.state}</span></div><div className="year-status"><b>{tr('Academic year', isBn)} · {s.year}</b><span className={/closed/i.test(s.status) ? "status-pill closed" : /open/i.test(s.status) ? "status-pill open" : "status-pill neutral"}>{s.status}</span></div><div className="official-domain scholar-domain"><ShieldCheck size={13}/><span>{tr('Official source', isBn)}</span><b>{new URL(s.url).hostname.replace(/^www\\./, "")}</b></div><p className="eligibility">{s.eligible}</p>{s.deadline && <p className="deadline-note">Deadline: {s.deadline}</p>}<div className={freshnessDays > 30 ? "checked-note review-due" : "checked-note"}>{tr(freshnessLabel, isBn)} · {tr('Last checked', isBn)} <time dateTime={checkedOnISO}>{checkedOn}</time>{freshnessDays > 30 ? (isBn ? " · পুনরায় যাচাই করুন" : " · check the official page again") : ""}</div><div className="scholar-actions"><button className="outline-btn" onClick={() => openGuide(s.id)}>{tr('Open guide', isBn)} <ArrowRight size={15}/></button><a href={s.url} target="_blank" rel="noreferrer" className="source-btn">{tr('Official source', isBn)} <ArrowUpRight size={15}/></a></div></div></article>)}</div><div className="source-disclaimer"><CircleHelp size={18}/><span>Rules, dates and availability can change. The official listing is the final source. When a date or eligibility rule is not confirmed there, we say so instead of guessing.</span></div></main>}
    {page === 'guide' && <main className="page-wrap inner-page"><button className="back-link" onClick={() => go(selectedScholar ? 'scholarships' : 'home')}><ArrowLeft size={16}/> {selectedScholar ? tr('Back to scholarships', isBn) : tr('Back home', isBn)}</button><div className="guide-title-row"><div><span className="eyebrow"><span className="eyebrow-dot"/> {tr('YOUR APPLICATION GUIDE', isBn)}</span><h1>{currentGuide.title}</h1><p>{currentGuide.subtitle}</p></div><span className="guide-save-badge"><ShieldCheck size={15}/> {tr('Progress saved on this device', isBn)}</span></div><div className="guide-layout"><aside className="guide-side"><div className="side-progress"><span>{tr('YOUR PROGRESS', isBn)}</span><strong>{guideDoneCount} / {guideTaskCount} {tr('complete', isBn)}</strong><div className="progress-track" role="progressbar" aria-label={tr('YOUR PROGRESS', isBn)} aria-valuemin={0} aria-valuemax={guideTaskCount} aria-valuenow={guideDoneCount}><i style={{ width: `${guideProgressPercent}%` }}/></div><small className="progress-percent">{guideProgressPercent}%</small></div><button className={guideTab === 'steps' ? 'guide-side-link selected' : 'guide-side-link'} onClick={() => setGuideTab('steps')}><BookOpen size={17}/> {tr('Step-by-step', isBn)}</button><button className={guideTab === 'eligibility' ? 'guide-side-link selected' : 'guide-side-link'} onClick={() => setGuideTab('eligibility')}><CheckCircle2 size={17}/> {tr('Eligibility check', isBn)}</button><button className={guideTab === 'review' ? 'guide-side-link selected' : 'guide-side-link'} onClick={() => setGuideTab('review')}><ClipboardCheck size={17}/> {tr('Final review', isBn)}</button><div className="side-help"><CircleHelp size={18}/><span>Have a question?<small>Use the official helpdesk for account-specific help.</small></span></div></aside><section className="guide-content">{guideTab === 'steps' ? <><div className="guide-card"><div className="guide-card-heading"><span className="number-dot">1</span><div><h2>Before you begin</h2><p>A little preparation makes the form feel much easier.</p></div></div><div className="doc-checklist">{currentGuide.docs.map((doc, i) => <label className="check-row" key={doc}><input type="checkbox" checked={checked(`item-${currentGuide.steps.length + i}`)} onChange={() => toggleCheck(`item-${currentGuide.steps.length + i}`)}/><span className="fake-check"><Check size={13}/></span><span>{doc}</span><button type="button" className="prepare-link" onClick={e => { e.preventDefault(); readyToolkit() }}>Prepare this file <ArrowRight size={13}/></button></label>)}</div></div>{activeDeviceFile && <div className="selected-file-callout"><ShieldCheck size={17}/><span><b>Selected on this device: {activeDeviceFile.name}</b><small>Preview or prepare it locally. Nothing is sent to the portal automatically.</small></span><button onClick={() => prepareDeviceFile(activeDeviceFile)}>Prepare this file <ArrowRight size={13}/></button><button className="remove-device-file" aria-label="Clear selected file" onClick={() => setActiveDeviceFile(null)}><X size={14}/></button></div>}<details className="guide-extra"><summary><span>{isBn ? 'ফর্মের ক্ষেত্র বুঝতে সাহায্য' : 'Optional help: field tips and examples'}</span><ChevronDown size={16}/></summary><div className="guide-extra-content"><SmartFieldCheck isBn={isBn}/><div className="guide-card field-card"><div className="guide-card-heading"><span className="number-dot peach-num">2</span><div><h2>Field-by-field tips</h2><p>Use these fictional examples as a guide. Never copy someone else’s details.</p></div></div>{currentGuide.fields.map((f, i) => <div className="field-example" key={f.label}><div className="field-label"><span>{String(i + 1).padStart(2, '0')}</span><b>{f.label}</b></div><p>{f.hint}</p><div className="example-value"><small>FICTIONAL EXAMPLE</small><strong>{f.example}</strong></div></div>)}</div></div></details><div className="guide-card steps-card"><div className="guide-card-heading"><span className="number-dot lavender-num">3</span><div><h2>Take it one step at a time</h2><p>Check off each step as you finish. Your progress stays on this device.</p></div></div><div className="steps-list">{currentGuide.steps.map((step, i) => <label className="step-row" key={step}><input type="checkbox" checked={checked(`item-${i}`)} onChange={() => toggleCheck(`item-${i}`)}/><span className="step-check"><Check size={14}/></span><span><b>Step {i + 1}</b><small>{step}</small></span></label>)}</div><details className="guide-extra correction-extra"><summary><span>{isBn ? 'ইতিমধ্যে জমা দিয়েছেন? সংশোধনের সাহায্য দেখুন' : 'Already submitted? Show correction help'}</span><ChevronDown size={16}/></summary><div className="correction-box"><span><FileCheck2 size={18}/></span><div><b>Already submitted? Correction options by stage</b><p>{currentGuide.correction}</p><label className="stage-select">Your application stage<select value={applicationStage} onChange={e => setApplicationStage(e.target.value)}><option value="draft">Draft, not submitted</option><option value="submitted">Submitted, awaiting verification</option><option value="returned">Returned for correction</option><option value="verified">Verified or locked</option></select></label><p className="stage-advice">{stageAdvice[applicationStage]}</p><a className="instructions-link" href={currentGuide.official} target="_blank" rel="noreferrer">Read the provider’s official instructions <ArrowUpRight size={13}/></a></div></div></details></div><div className="guide-bottom-actions"><button className="text-link" onClick={() => setGuideTab('review')}>Continue to final review <ArrowRight size={16}/></button><a className="official-btn" href={currentGuide.official} target="_blank" rel="noreferrer">Open {currentGuide.portal} <ArrowUpRight size={15}/></a></div></> : guideTab === 'eligibility' ? <EligibilityChecker scholarship={selectedScholar} official={currentGuide.official} isBn={isBn}/> : <div className="guide-card review-card"><div className="review-icon"><ClipboardCheck size={24}/></div><span className="section-kicker">BEFORE YOU SUBMIT</span><h2>One last, careful look.</h2><p>Use this checklist to review your details before leaving FormSathi.</p><div className="review-list">{['Name and date of birth match your documents', 'Course, academic year and category are correct', 'Bank details and IFSC have been checked', 'Uploads are clear and meet file limits', 'You have saved your application ID and acknowledgement'].map((item, i) => <label className="check-row" key={item}><input type="checkbox" checked={checked(`review-${i}`)} onChange={() => toggleCheck(`review-${i}`)}/><span className="fake-check"><Check size={13}/></span>{item}</label>)}</div><div className="safety-note"><ShieldCheck size={18}/><span>Enter passwords, identity numbers and OTPs only on the official portal.</span></div><a className="official-btn review-open" href={currentGuide.official} target="_blank" rel="noreferrer">Open official portal <ArrowUpRight size={15}/></a></div>}</section></div></main>}

    {page === 'toolkit' && <main className="page-wrap inner-page">
      <button className="back-link" onClick={() => go(toolkitReturnPage)}><ArrowLeft size={16}/>{toolkitReturnPage === 'setup' ? 'Back to guided setup' : selectedPortal ? 'Back to your service guide' : toolkitReturnPage === 'home' ? 'Back to FormSathi' : 'Return to saved checklist'}</button>
      <div className="inner-heading"><span className="eyebrow"><span className="eyebrow-dot"/> DOCUMENT TOOLKIT · ON YOUR DEVICE</span><h1>Get your files <em>form-ready.</em></h1><p>Resize, convert, merge, compress or export. Your documents are processed in this browser and never uploaded.</p></div>
      <div className="tool-tabs">{([{id:'compress', label:'Compress image', icon:FileImage}, {id:'convert', label:'JPG ↔ PNG', icon:ImagePlus}, {id:'pdf', label:'Photos to PDF', icon:FileText}, {id:'pdf-compress', label:'Compress PDF', icon:FileCheck2}, {id:'merge-pdf', label:'Merge PDFs', icon:FileText}, {id:'export', label:'PDF page to image', icon:Download}] as const).map(tab => { const Icon = tab.icon; return <button key={tab.id} onClick={() => { setToolMode(tab.id); setToolFiles([]); setOutputBlob(null); setToolMessage('') }} className={toolMode === tab.id ? 'tool-tab active' : 'tool-tab'}><Icon size={17}/>{tab.label}</button> })}</div>
      <div className="tool-layout">
        <section className="tool-card"><div className="tool-card-heading"><span className="number-dot">1</span><div><h2>{toolMode === 'compress' ? 'Choose an image to resize' : toolMode === 'convert' ? 'Choose an image to convert' : toolMode === 'pdf' ? 'Add photos in page order' : toolMode === 'pdf-compress' ? 'Choose a PDF to compress' : toolMode === 'merge-pdf' ? 'Add PDFs in the order you want' : 'Choose a PDF and page'}</h2><p>{toolMode === 'pdf' ? 'Add JPG or PNG files. Use the arrows to reorder pages.' : toolMode === 'merge-pdf' ? 'Add two or more PDFs. Reorder files before merging.' : toolMode === 'pdf-compress' ? 'Set a target size. Pages are rasterised locally, so searchable text may be lost.' : toolMode === 'export' ? 'Select a page and save it as JPG or PNG.' : 'Your files stay on this device.'}</p></div></div>
          <input ref={uploadRef} type="file" accept={accept} multiple={toolMode === 'pdf' || toolMode === 'merge-pdf'} onChange={event => { addToolFiles(event.target.files); if ((toolMode === 'compress' || toolMode === 'convert') && event.target.files?.[0]) setPhotoFile(event.target.files[0]); event.currentTarget.value = '' }} hidden/>
          <button className="dropzone" onClick={() => uploadRef.current?.click()}><span className="upload-icon"><Upload size={20}/></span><b>{toolMode === 'export' || toolMode === 'pdf-compress' ? 'Tap to choose a PDF' : toolMode === 'merge-pdf' ? 'Tap to choose PDFs' : toolMode === 'pdf' ? 'Tap to choose photos' : 'Tap to choose an image'}</b><small>{toolMode === 'export' || toolMode === 'pdf-compress' ? 'PDF · up to 50 MB' : toolMode === 'merge-pdf' ? 'PDF · up to 20 files, 100 MB total' : toolMode === 'pdf' ? 'JPG or PNG · multiple files' : 'JPG, PNG or WebP'}</small></button>
          {(toolMode === 'pdf' || toolMode === 'merge-pdf') && sourceFiles.length > 0 && <div className="photo-order">{sourceFiles.map((file, index) => <div className="photo-row" key={`${file.name}-${file.size}-${index}`}><span className="tool-file-type"><FileText size={16}/></span><span><b>{toolMode === 'pdf' ? `Page ${index + 1}` : `PDF ${index + 1}`}</b><small>{file.name} · {(file.size / 1024).toFixed(1)} KB</small></span><button onClick={() => movePhoto(index, -1)} disabled={index === 0} aria-label="Move file up"><ArrowUp size={15}/></button><button onClick={() => movePhoto(index, 1)} disabled={index === sourceFiles.length - 1} aria-label="Move file down"><ArrowDown size={15}/></button><button onClick={() => setToolFiles(previous => previous.filter(item => item !== file))} aria-label="Remove file"><X size={15}/></button></div>)}</div>}
          {toolMode === 'pdf-compress' && sourceFiles.length > 0 && <div className="selected-pdf"><FileText size={17}/><span><b>{sourceFiles[0].name}</b><small>Original · {(sourceFiles[0].size / 1024).toFixed(1)} KB</small></span></div>}
          {toolMode === 'export' && sourceFiles.length > 0 && <label className="form-label">PDF page number<input type="number" min="1" value={pdfPage} onChange={event => setPdfPage(Number(event.target.value))}/></label>}
          <div className="tool-options">{(toolMode === 'compress' || toolMode === 'pdf-compress') && <label className="form-label">Target file size<input type="number" min="1" value={targetKb} onChange={event => setTargetKb(event.target.value)}/><small>KB · provider limits vary; confirm the official notice</small></label>}{(toolMode === 'compress' || toolMode === 'convert' || toolMode === 'export') && <label className="form-label">Output format<select value={format} onChange={event => setFormat(event.target.value as 'image/jpeg' | 'image/png')}><option value="image/jpeg">JPG</option>{toolMode !== 'compress' && <option value="image/png">PNG</option>}</select></label>}</div>
          <button className="primary-cta tool-run" disabled={busy} onClick={toolMode === 'pdf' ? createPdf : toolMode === 'pdf-compress' ? compressPdf : toolMode === 'merge-pdf' ? mergePdfs : toolMode === 'export' ? exportPdf : processImage}>{busy ? 'Working on your device…' : toolMode === 'compress' ? 'Resize my image' : toolMode === 'convert' ? 'Convert my image' : toolMode === 'pdf' ? 'Create my PDF' : toolMode === 'pdf-compress' ? 'Compress my PDF' : toolMode === 'merge-pdf' ? 'Merge my PDFs' : 'Export this page'} <ArrowRight size={16}/></button>
          {toolMessage && <div className={/could not|couldn’t|couldn't|cannot|could not|limit could not|choose|enter|supports up to|password-protected/i.test(toolMessage) ? 'tool-message warn' : 'tool-message'} role="status">{toolMessage}</div>}
        </section>
        <section className="tool-card preview-card"><div className="tool-card-heading"><span className="number-dot lavender-num">2</span><div><h2>Your preview</h2><p>Check the result and actual output size before downloading.</p></div></div>{previewUrl && (toolMode === 'compress' || toolMode === 'convert') ? <div className="file-preview"><img src={previewUrl} alt="Selected image preview"/><div><b>{photoFile?.name}</b><small>Original · {photoFile ? (photoFile.size / 1024).toFixed(1) : '—'} KB</small></div></div> : sourceFiles.length > 0 && <div className="selected-pdf"><FileText size={17}/><span><b>{sourceFiles.length === 1 ? sourceFiles[0].name : `${sourceFiles.length} files selected`}</b><small>{sourceFiles.length === 1 ? `${(sourceFiles[0].size / 1024).toFixed(1)} KB · stays on this device` : 'In the selected order · stays on this device'}</small></span></div>}{!previewUrl && !sourceFiles.length && !outputBlob && <div className="preview-empty"><span><FileImage size={27}/></span><b>Your preview will appear here</b><small>Nothing leaves your device.</small></div>}{outputBlob && <div className="output-preview">{outputBlob.type.startsWith('image/') && <img src={URL.createObjectURL(outputBlob)} alt="Processed file preview"/>}{outputPdfUrl && <iframe className="pdf-output-frame" src={outputPdfUrl} title="PDF output preview"/>}<div className="output-meta"><div><b>{outputName}</b><small>Actual output · {(outputBlob.size / 1024).toFixed(1)} KB</small></div><button className="download-btn" onClick={download}><Download size={16}/> Download</button></div></div>}<div className="privacy-strip"><ShieldCheck size={16}/><span>Processed locally in your browser. We don’t store or upload your files.</span></div></section>
      </div>
      <div className="tool-help"><span><CircleHelp size={17}/><b>{toolMode === 'pdf-compress' ? 'PDF compression changes file content' : 'Can’t meet the size limit?'}</b></span><p>{toolMode === 'pdf-compress' ? 'PDF compression rasterises each page into an image. Text search and some accessibility information may be lost. Keep the original. The tool reports the actual result if it cannot reach your target.' : 'Some images cannot be made smaller than the target without losing legibility. Try cropping unnecessary space or choosing a lower-resolution scan. We’ll always show the actual size.'}</p></div>
    </main>}

    {page === 'checker' && <DocumentChecker isBn={isBn} onBack={() => go(selectedPortal ? 'portal-detail' : 'home')} onOpenToolkit={() => go('toolkit')} initialApplicationId={checkerApplicationId}/> }
    {page === 'tracker' && <ApplicationTracker isBn={isBn}/>}

    <footer className="footer"><div className="footer-top page-wrap"><button className="brand footer-brand" onClick={() => go('home')}><span className="brand-mark"><ClipboardCheck size={20}/></span><span>Form<span className="brand-accent">Sathi</span><small>APPLICATIONS, MADE EASIER</small></span></button><p>Small steps make big applications feel possible.</p><div className="footer-nav"><button onClick={() => go('portals')}>Official portals</button><button onClick={() => go('scholarships')}>Scholarships</button><button onClick={() => go('checker')}>Document checker</button><button onClick={() => go('toolkit')}>Document toolkit</button></div></div><div className="footer-bottom page-wrap"><span>© 2026 FormSathi · A friendly guide, not a government website.</span><span><ShieldCheck size={14}/> Your sensitive details stay on official portals.</span></div></footer>
  </div>
}

export default App

