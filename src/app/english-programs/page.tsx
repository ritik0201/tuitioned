import type { Metadata } from 'next';
import SubjectProgramView, { GradeBand, GradeKey } from '@/components/programs/SubjectProgramView';

export const metadata: Metadata = {
  title: 'Tuitioned English Programs: Kindergarten to Grade 12',
  description:
    'A structured, school-aligned english program with a dedicated tutor, homework help in every session, and a refund guarantee.',
};

const ENGLISH_CURRICULUM: Record<GradeKey, [string, string][]> = {
  K: [
    ['Letter Land', 'Alphabet recognition A–Z; letter sounds; uppercase & lowercase; tracing & writing letters'],
    ['Sounds & Words', 'Phonics blends; CVC words; rhyming words; first sight words'],
    ['Stories & Speaking', 'Listening to stories; picture reading; naming objects; speaking in sentences'],
    ['Early Writing', 'Writing own name; simple words; labels; first sentences'],
  ],
  '1': [
    ['Phonics Foundations', 'Short & long vowels; digraphs (sh, ch, th); blends; decoding words'],
    ['Reading Fluency', 'Sight words; simple sentences; short stories; reading aloud'],
    ['Grammar Basics', 'Nouns; verbs; capital letters & full stops; singular & plural'],
    ['Writing & Speaking', 'Writing 3–5 sentences; picture description; show-and-tell; spelling basics'],
  ],
  '2': [
    ['Phonics & Spelling', 'Vowel teams; silent e; spelling patterns; word families'],
    ['Reading Comprehension', 'Short passages; who, what, where questions; sequencing; main idea'],
    ['Grammar', 'Nouns & pronouns; action verbs; adjectives; opposites & synonyms'],
    ['Writing', 'Sentences to paragraphs; describing a picture; simple letters; speaking activities'],
  ],
  '3': [
    ['Reading & Vocabulary', 'Fluency; context clues; synonyms & antonyms; dictionary skills'],
    ['Comprehension', 'Stories & poems; inference; character & setting; fact vs opinion'],
    ['Grammar', 'Past, present & future tenses; adverbs; prepositions; conjunctions'],
    ['Writing', 'Paragraph writing; picture compositions; notices & messages; spelling & punctuation'],
  ],
  '4': [
    ['Vocabulary & Reading', 'Prefixes & suffixes; homophones; idioms intro; fiction & non-fiction reading'],
    ['Comprehension', 'Unseen passages; theme & summary; inference; poetry appreciation'],
    ['Grammar', 'Subject–verb agreement; tenses; articles; degrees of adjectives; punctuation'],
    ['Writing', 'Paragraphs; letters & emails; story writing; diary entries'],
  ],
  '5': [
    ['Reading Skills', 'Skimming & scanning; context clues; figurative language intro; non-fiction reading'],
    ['Comprehension & Literature', 'Unseen passages; character analysis; poems; answering in full sentences'],
    ['Grammar', 'Tenses; active & passive voice basics; modals; direct & indirect speech intro; conjunctions'],
    ['Writing', 'Essays; formal & informal letters; story writing; notices & messages'],
  ],
  '6': [
    ['Reading & Literature', 'Prose & poetry analysis; theme; tone; vocabulary in context'],
    ['Grammar I', 'Parts of speech; tenses; subject–verb agreement; determiners'],
    ['Grammar II', 'Active & passive voice; reported speech; clauses; punctuation'],
    ['Writing & Speaking', 'Essays; letters; notices; speeches; debate & reading aloud'],
  ],
  '7': [
    ['Literature', 'Short stories & poems; character & plot; figurative language; theme'],
    ['Grammar I', 'Clauses & phrases; modals; tenses in depth; conditionals intro'],
    ['Grammar II', 'Reported speech; voice; editing & omission; sentence transformation'],
    ['Writing & Speaking', 'Essay & article writing; formal letters; diary entries; presentations & group discussion'],
  ],
  '8': [
    ['Literature', 'Prose, poetry & drama; inference & author’s purpose; critical response; vocabulary'],
    ['Grammar', 'Complex sentences; reported speech; voice; connectors; editing'],
    ['Writing', 'Articles & reports; formal letters; speeches; notices; story writing'],
    ['Reading & Speaking', 'Unseen passages; summarising; debate; public speaking'],
  ],
  '9': [
    ['Literature', 'Prose analysis; poetry & figurative language; drama; supplementary reader'],
    ['Grammar', 'Tenses; modals; determiners; reported speech; gap filling; editing'],
    ['Writing', 'Formal letters; articles; analytical paragraphs; story writing; notices'],
    ['Reading & Board Prep', 'Unseen passages; note-making; summarising; sample papers'],
  ],
  '10': [
    ['Literature', 'Prose, poetry & plays; character sketches; extract-based questions; themes'],
    ['Grammar & Editing', 'Tenses; subject–verb agreement; reported speech; editing; omission; gap filling'],
    ['Writing', 'Formal & informal letters; analytical paragraph; articles; short stories; notices'],
    ['Reading & Board Prep', 'Unseen passages; note-making; speaking & listening; board-pattern practice papers'],
  ],
  '11': [
    ['Literature', 'Prose & poetry; critical appreciation; character analysis; themes'],
    ['Reading & Comprehension', 'Unseen passages; note-making & summarising; inference; vocabulary'],
    ['Writing Skills', 'Notices; formal letters; reports; articles; speeches; debates'],
    ['Grammar & Exam Prep', 'Advanced grammar; editing; sentence transformation; sample papers'],
  ],
  '12': [
    ['Literature', 'Prose, poetry & novel; critical analysis; extract-based answers; themes'],
    ['Reading', 'Unseen passages; case-based questions; note-making; summarising'],
    ['Writing', 'Formal letters; reports; articles; invitations & replies; speeches'],
    ['Board Exam Prep', 'Grammar revision; long-answer technique; past-year papers; mock tests'],
  ],
};

const ENGLISH_OUTCOMES: Record<GradeBand, string> = {
  a: 'Reads fluently, speaks confidently in full sentences, and writes clear, correct sentences.',
  b: 'Builds a rich vocabulary, strong grammar and comprehension, and writes essays, letters and stories with confidence.',
  c: 'Writes polished essays and formal letters, answers literature questions precisely, and is ready for board exams.',
};

export default function EnglishProgramsPage() {
  return (
    <SubjectProgramView
      heroTitlePrefix="One-on-One English Programs,"
      heroSubtitle="A structured, school-aligned english program with a dedicated tutor, homework help in every session, and a refund guarantee. Choose a package, then see exactly what your child will learn."
      masterSpecialFeature="Vocabulary & speaking practice"
      curriculum={ENGLISH_CURRICULUM}
      outcomes={ENGLISH_OUTCOMES}
    />
  );
}
