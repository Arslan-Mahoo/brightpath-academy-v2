// Seed script — inserts dummy testimonials AND the grades/subjects data.
// Runs automatically on first start (see server/db.js), and can also be
// run manually: `npm run seed`
// It is safe to re-run: each part does nothing if its table already
// has rows (idempotent).
//
// MODEL — GCSE, IGCSE, A Levels, AS-Levels and 11+ are GRADES, not subjects.
// Quran is a separate learning TRACK (kind = 'track'), not a grade.
// A grade/track has many subjects; each subject has syllabus topics
// and past papers. Quran subjects have PRACTICE material instead of
// exam past papers — never invent fake Quran exam papers.

const path = require('path');

const TESTIMONIALS = [
  {
    name: 'Ayesha Khan',
    country: 'Pakistan',
    course: 'IGCSE Chemistry',
    quote:
      'My daughter went from struggling with Chemistry to scoring an A. Her tutor explains every topic slowly and checks her understanding before moving on.',
  },
  {
    name: 'Omar Farouk',
    country: 'United Kingdom',
    course: 'GCSE Maths',
    quote:
      'The free trial convinced us. Lessons are calm, well planned, and my son finally enjoys Maths. His mock results improved in one term.',
  },
  {
    name: 'Maryam Ahmed',
    country: 'United Arab Emirates',
    course: 'Quran — Tajweed',
    quote:
      'Our Quran teacher is patient and kind. My 8-year-old looks forward to every lesson and her Tajweed has improved so much in three months.',
  },
  {
    name: 'Daniel Smith',
    country: 'United States',
    course: 'A Level Physics',
    quote:
      'I was behind on mechanics before my A Levels. The one-to-one sessions and past-paper practice helped me move from a D to a B.',
  },
  {
    name: 'Fatima Noor',
    country: 'Canada',
    course: 'IGCSE Biology',
    quote:
      'Flexible timing across time zones was the deciding factor for us. Lessons are recorded in notes we can revise from, and the tutor replies quickly.',
  },
  {
    name: 'Bilal Hussain',
    country: 'Saudi Arabia',
    course: 'Quran — Hifz',
    quote:
      'A structured Hifz plan with weekly revision made memorisation manageable for my son. The teacher tracks progress and keeps parents updated.',
  },
];

// Grades/tracks. kind: 'grade' for GCSE/IGCSE/A Levels, 'track' for Quran.
const GRADES = [
  { slug: 'gcse', name: 'GCSE', kind: 'grade', tag: 'Ages 14–16', description: 'Maths, English, Sciences and more — syllabus-focused lessons, past papers and exam technique for UK GCSE students.' },
  { slug: 'igcse', name: 'IGCSE', kind: 'grade', tag: 'Ages 14–16', description: 'Cambridge and Edexcel IGCSE support worldwide, including Maths, Biology, Chemistry, Physics and English.' },
  { slug: 'a-levels', name: 'A Levels', kind: 'grade', tag: 'Ages 16–18', description: 'Advanced Maths, Sciences and more — deep subject help, exam practice and university-preparation guidance.' },
  { slug: 'as-levels', name: 'AS-Levels', kind: 'grade', tag: 'Ages 16–17', description: 'First-year A Level subjects — pure maths, sciences and English, with past papers and worked examples.' },
  { slug: '11-plus', name: '11+ exam', kind: 'grade', tag: 'Ages 9–11', description: '11+ entrance exam preparation — Maths, English, verbal and non-verbal reasoning, with mock tests.' },
  { slug: 'quran', name: 'Quran', kind: 'track', tag: 'All ages', description: 'Reading, Tajweed and Hifz with patient, qualified teachers — for children and adults, at a pace that suits you.' },
];

// Subjects per grade/track slug. Each subject: 4 syllabus topics,
// 3 past papers (exam grades) or 3 practice items (Quran track).
// Past-paper file_url / external_url are '' on purpose — no file has
// been uploaded yet, so the site shows "Available soon — ask us".
// (An admin uploads a real paper later via /admin.)
const SUBJECTS_BY_GRADE = {
  gcse: [
    {
      name: 'Mathematics', description: 'Number, algebra, geometry and statistics, with exam-style problem practice.',
      syllabus: [
        { title: 'Number', detail: 'Fractions, decimals, percentages, ratio and standard form.' },
        { title: 'Algebra', detail: 'Equations, inequalities, sequences and graphs.' },
        { title: 'Geometry and measures', detail: 'Angles, circles, trigonometry and vectors.' },
        { title: 'Statistics and probability', detail: 'Averages, charts, probability trees and Venn diagrams.' },
      ],
      papers: [
        { title: 'Mathematics Paper 1 (Non-calculator)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 2 (Calculator)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 3 (Calculator)', board: 'AQA', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'English Language', description: 'Reading, writing and speaking skills for the GCSE English Language papers.',
      syllabus: [
        { title: 'Reading — fiction', detail: 'Comprehension, language analysis and structure.' },
        { title: 'Reading — non-fiction', detail: 'Comparing viewpoints and writers’ perspectives.' },
        { title: 'Writing — creative', detail: 'Descriptive and narrative writing.' },
        { title: 'Writing — transactional', detail: 'Letters, articles, speeches and reviews.' },
      ],
      papers: [
        { title: 'English Language Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'English Language Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'English Language Paper 1', board: 'Edexcel', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'Biology', description: 'Cells, organisms, ecology and human biology, with required practicals.',
      syllabus: [
        { title: 'Cell biology', detail: 'Cell structure, transport and division.' },
        { title: 'Organisation', detail: 'Tissues, organs and the digestive system.' },
        { title: 'Infection and response', detail: 'Pathogens, immunity and vaccination.' },
        { title: 'Ecology', detail: 'Ecosystems, food chains and biodiversity.' },
      ],
      papers: [
        { title: 'Biology Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Chemistry', description: 'Atomic structure, bonding, chemical changes and organic chemistry.',
      syllabus: [
        { title: 'Atomic structure and the periodic table', detail: 'Atoms, elements and the history of the periodic table.' },
        { title: 'Bonding and structure', detail: 'Ionic, covalent and metallic bonding.' },
        { title: 'Chemical changes', detail: 'Acids, electrolysis and reactivity series.' },
        { title: 'Organic chemistry', detail: 'Hydrocarbons, alcohols and carboxylic acids.' },
      ],
      papers: [
        { title: 'Chemistry Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 1', board: 'Cambridge', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'Physics', description: 'Forces, energy, waves, electricity and magnetism.',
      syllabus: [
        { title: 'Forces and motion', detail: 'Newton’s laws, momentum and stopping distances.' },
        { title: 'Energy', detail: 'Energy stores, transfers and efficiency.' },
        { title: 'Waves', detail: 'Wave properties, sound and the electromagnetic spectrum.' },
        { title: 'Electricity', detail: 'Circuits, resistance and mains electricity.' },
      ],
      papers: [
        { title: 'Physics Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
  ],
  igcse: [
    {
      name: 'Mathematics', description: 'Cambridge/Edexcel IGCSE Maths — number, algebra, geometry and statistics.',
      syllabus: [
        { title: 'Number', detail: 'Indices, surds, standard form and percentages.' },
        { title: 'Algebra and graphs', detail: 'Quadratics, functions and straight-line graphs.' },
        { title: 'Geometry', detail: 'Circle theorems, vectors and transformations.' },
        { title: 'Statistics and probability', detail: 'Cumulative frequency, histograms and probability.' },
      ],
      papers: [
        { title: 'Mathematics 0580 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics 0580 Paper 4', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 1H', board: 'Edexcel', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'Biology', description: 'Cells, human biology, plants and ecology for IGCSE Biology (0610).',
      syllabus: [
        { title: 'Characteristics and classification', detail: 'Living organisms and classification keys.' },
        { title: 'Cells and organisation', detail: 'Cell structure, enzymes and nutrition.' },
        { title: 'Human physiology', detail: 'Circulation, respiration and coordination.' },
        { title: 'Ecology and the environment', detail: 'Ecosystems, nutrient cycles and conservation.' },
      ],
      papers: [
        { title: 'Biology 0610 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology 0610 Paper 4', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology 0610 Paper 6', board: 'Cambridge', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'Chemistry', description: 'IGCSE Chemistry (0620) — atoms, bonding, energetics and organic chemistry.',
      syllabus: [
        { title: 'The particulate nature of matter', detail: 'States of matter, diffusion and purity.' },
        { title: 'Atoms and bonding', detail: 'Structure, bonding and the periodic table.' },
        { title: 'Chemical energetics', detail: 'Exothermic/endothermic reactions and rates.' },
        { title: 'Organic chemistry', detail: 'Alkanes, alkenes, alcohols and polymers.' },
      ],
      papers: [
        { title: 'Chemistry 0620 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry 0620 Paper 4', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry 0620 Paper 6', board: 'Cambridge', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'Physics', description: 'IGCSE Physics (0625) — motion, forces, waves, electricity and atomic physics.',
      syllabus: [
        { title: 'Motion, forces and energy', detail: 'Speed, acceleration, forces and energy resources.' },
        { title: 'Thermal physics', detail: 'Temperature, heat transfer and the kinetic model.' },
        { title: 'Waves', detail: 'Wave properties, light and sound.' },
        { title: 'Electricity and magnetism', detail: 'Circuits, electromagnetism and electronics.' },
      ],
      papers: [
        { title: 'Physics 0625 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics 0625 Paper 4', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics 0625 Paper 6', board: 'Cambridge', year: 2023, session: 'Oct/Nov', kind: 'past_paper' },
      ],
    },
    {
      name: 'English Language', description: 'IGCSE English Language (0500) — reading, writing and directed writing.',
      syllabus: [
        { title: 'Reading', detail: 'Explicit and implicit meaning in fiction and non-fiction.' },
        { title: 'Directed writing', detail: 'Writing for a purpose and audience.' },
        { title: 'Composition', detail: 'Descriptive and narrative writing.' },
        { title: 'Summary writing', detail: 'Selecting and condensing key points.' },
      ],
      papers: [
        { title: 'English Language 0500 Paper 1', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'English Language 0500 Paper 2', board: 'Cambridge', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'English Language Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
  ],
  'a-levels': [
    {
      name: 'Mathematics', description: 'Pure maths, statistics and mechanics for A Level Maths.',
      syllabus: [
        { title: 'Pure mathematics', detail: 'Algebra, calculus, trigonometry and proof.' },
        { title: 'Statistics', detail: 'Probability distributions and hypothesis testing.' },
        { title: 'Mechanics', detail: 'Kinematics, forces and moments.' },
        { title: 'Further pure (optional)', detail: 'Complex numbers, matrices and differential equations.' },
      ],
      papers: [
        { title: 'Mathematics Paper 1 (Pure)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 2 (Pure)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 3 (Statistics & Mechanics)', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Physics', description: 'Mechanics, fields, particles and practical skills for A Level Physics.',
      syllabus: [
        { title: 'Mechanics and materials', detail: 'Motion, forces, energy and materials.' },
        { title: 'Electricity', detail: 'Current, circuits and capacitance.' },
        { title: 'Fields', detail: 'Gravitational, electric and magnetic fields.' },
        { title: 'Particles and radiation', detail: 'Quantum phenomena and nuclear physics.' },
      ],
      papers: [
        { title: 'Physics Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 3', board: 'AQA', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Chemistry', description: 'Physical, inorganic and organic chemistry for A Level Chemistry.',
      syllabus: [
        { title: 'Physical chemistry', detail: 'Equilibria, energetics and kinetics.' },
        { title: 'Inorganic chemistry', detail: 'Periodicity, transition metals and Group 2/7.' },
        { title: 'Organic chemistry', detail: 'Mechanisms, aromatic chemistry and polymers.' },
        { title: 'Practical skills', detail: 'Required practicals and data analysis.' },
      ],
      papers: [
        { title: 'Chemistry Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 3', board: 'AQA', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Biology', description: 'Molecules, cells, genetics and ecosystems for A Level Biology.',
      syllabus: [
        { title: 'Biological molecules', detail: 'Carbohydrates, proteins, lipids and DNA.' },
        { title: 'Cells and exchange', detail: 'Cell structure, transport and gas exchange.' },
        { title: 'Genetics and evolution', detail: 'Inheritance, variation and natural selection.' },
        { title: 'Ecosystems and energy', detail: 'Energy flow, nutrient cycles and populations.' },
      ],
      papers: [
        { title: 'Biology Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 3', board: 'AQA', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
  ],
  'as-levels': [
    {
      name: 'Mathematics', description: 'AS-Level Maths — pure maths, statistics and mechanics.',
      syllabus: [
        { title: 'Pure mathematics', detail: 'Algebra, calculus and trigonometry.' },
        { title: 'Statistics', detail: 'Probability distributions and hypothesis testing.' },
        { title: 'Mechanics', detail: 'Kinematics, forces and moments.' },
        { title: 'Exam practice', detail: 'Worked past-paper questions and mark-scheme technique.' },
      ],
      papers: [
        { title: 'Mathematics Paper 1 (Pure)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 2 (Statistics & Mechanics)', board: 'Edexcel', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Mathematics Paper 1', board: 'AQA', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Physics', description: 'AS-Level Physics — mechanics, electricity and waves.',
      syllabus: [
        { title: 'Mechanics', detail: 'Motion, forces and energy.' },
        { title: 'Electricity', detail: 'Current, circuits and capacitance.' },
        { title: 'Waves', detail: 'Wave properties, light and sound.' },
        { title: 'Practical skills', detail: 'Required practicals and data analysis.' },
      ],
      papers: [
        { title: 'Physics Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Physics Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Chemistry', description: 'AS-Level Chemistry — physical, inorganic and organic chemistry.',
      syllabus: [
        { title: 'Physical chemistry', detail: 'Atomic structure, bonding and energetics.' },
        { title: 'Inorganic chemistry', detail: 'Periodicity and Group 2/7 chemistry.' },
        { title: 'Organic chemistry', detail: 'Alkanes, alkenes and alcohols.' },
        { title: 'Practical skills', detail: 'Required practicals and data analysis.' },
      ],
      papers: [
        { title: 'Chemistry Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Chemistry Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
    {
      name: 'Biology', description: 'AS-Level Biology — molecules, cells and exchange.',
      syllabus: [
        { title: 'Biological molecules', detail: 'Carbohydrates, proteins, lipids and DNA.' },
        { title: 'Cells and exchange', detail: 'Cell structure, transport and gas exchange.' },
        { title: 'Genetics', detail: 'Inheritance and variation.' },
        { title: 'Exam practice', detail: 'Worked past-paper questions and mark-scheme technique.' },
      ],
      papers: [
        { title: 'Biology Paper 1', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 2', board: 'AQA', year: 2024, session: 'May/June', kind: 'past_paper' },
        { title: 'Biology Paper 1', board: 'Edexcel', year: 2023, session: 'May/June', kind: 'past_paper' },
      ],
    },
  ],
  '11-plus': [
    {
      name: 'Mathematics', description: '11+ Maths — number, algebra and problem solving.',
      syllabus: [
        { title: 'Number', detail: 'Fractions, decimals, percentages and ratio.' },
        { title: 'Algebra', detail: 'Sequences, equations and patterns.' },
        { title: 'Geometry and measures', detail: 'Angles, area, perimeter and volume.' },
        { title: 'Problem solving', detail: 'Word problems and multi-step questions.' },
      ],
      papers: [
        { title: '11+ Maths Practice Paper 1', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Maths Practice Paper 2', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Maths Mock Test', board: 'Academy', year: 2023, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'English', description: '11+ English — reading comprehension, vocabulary and writing.',
      syllabus: [
        { title: 'Comprehension', detail: 'Understanding fiction and non-fiction passages.' },
        { title: 'Vocabulary', detail: 'Synonyms, antonyms and word meanings in context.' },
        { title: 'Grammar and punctuation', detail: 'Sentence structure, tenses and punctuation.' },
        { title: 'Creative writing', detail: 'Descriptive and narrative writing.' },
      ],
      papers: [
        { title: '11+ English Practice Paper 1', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ English Practice Paper 2', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ English Mock Test', board: 'Academy', year: 2023, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'Verbal Reasoning', description: '11+ verbal reasoning — vocabulary, codes and logic.',
      syllabus: [
        { title: 'Vocabulary and word meanings', detail: 'Synonyms, antonyms and odd-one-out.' },
        { title: 'Codes and sequences', detail: 'Letter codes, number sequences and patterns.' },
        { title: 'Logic', detail: 'Deductive reasoning and word puzzles.' },
        { title: 'Timed practice', detail: 'Speed and accuracy under exam timing.' },
      ],
      papers: [
        { title: '11+ Verbal Reasoning Practice Paper 1', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Verbal Reasoning Practice Paper 2', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Verbal Reasoning Mock Test', board: 'Academy', year: 2023, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'Non-Verbal Reasoning', description: '11+ non-verbal reasoning — shapes, patterns and spatial logic.',
      syllabus: [
        { title: 'Shapes and patterns', detail: 'Rotations, reflections and sequences.' },
        { title: 'Analogies', detail: 'Finding the rule that links two shapes.' },
        { title: 'Codes', detail: 'Shape codes and odd-one-out.' },
        { title: 'Timed practice', detail: 'Speed and accuracy under exam timing.' },
      ],
      papers: [
        { title: '11+ Non-Verbal Reasoning Practice Paper 1', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Non-Verbal Reasoning Practice Paper 2', board: 'Academy', year: 2024, session: 'Practice', kind: 'practice' },
        { title: '11+ Non-Verbal Reasoning Mock Test', board: 'Academy', year: 2023, session: 'Practice', kind: 'practice' },
      ],
    },
  ],
  quran: [
    {
      name: 'Quran Reading (Nazra)', description: 'Fluent Quran reading from Noorani Qaida to full Mushaf, at the student’s pace.',
      syllabus: [
        { title: 'Noorani Qaida', detail: 'Arabic letters, Harakat, and joining letters into words.' },
        { title: 'Basic Tajweed rules in reading', detail: 'Noon Saakin, Meem Saakin and Madd in everyday reading.' },
        { title: 'Fluent Mushaf reading', detail: 'Reading full pages with correct pronunciation and flow.' },
        { title: 'Revision and fluency', detail: 'Daily revision (Sabaq, Sabqi, Manzil) to keep reading smooth.' },
      ],
      // Practice material, NOT exam past papers — see the model note above.
      papers: [
        { title: 'Noorani Qaida — Practice Set 1', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Nazra Reading — Juz 30 Practice Sheets', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Fluent Reading — Daily Revision Worksheet', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'Tajweed', description: 'Correct pronunciation and the rules of Tajweed, applied verse by verse.',
      syllabus: [
        { title: 'Makharij (articulation points)', detail: 'Where each Arabic letter is pronounced from.' },
        { title: 'Sifaat (letter attributes)', detail: 'Heavy/light letters, Qalqalah and other attributes.' },
        { title: 'Noon and Meem rules', detail: 'Ikhfa, Idgham, Iqlab, Izhar and Ghunnah.' },
        { title: 'Madd (elongation)', detail: 'Natural, connected and compulsory Madd.' },
      ],
      papers: [
        { title: 'Tajweed Rules — Practice Exercises 1', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Makharij — Pronunciation Drill Sheets', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Tajweed — Verse-by-Verse Practice', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'Hifz', description: 'Structured memorisation with a daily Sabaq, revision and listening plan.',
      syllabus: [
        { title: 'Memorisation method', detail: 'How to memorise a page: repeat, connect and listen.' },
        { title: 'Sabaq (new lesson)', detail: 'Daily new memorisation, small and steady.' },
        { title: 'Sabqi and Manzil (revision)', detail: 'Recent and old revision so nothing is forgotten.' },
        { title: 'Listening and recitation', detail: 'Reciting to the teacher and correcting mistakes.' },
      ],
      papers: [
        { title: 'Hifz Plan — Weekly Revision Tracker', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Hifz — Juz Amma Memorisation Sheets', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Hifz — Self-Test Recitation Cards', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
      ],
    },
    {
      name: 'Tafseer', description: 'Understanding the meaning of the Quran, verse by verse, in simple language.',
      syllabus: [
        { title: 'Short Surahs — meaning', detail: 'Word meanings and lessons from Juz 30.' },
        { title: 'Stories of the Quran', detail: 'Lessons from the stories of the Prophets.' },
        { title: 'Verses of guidance', detail: 'What the verses mean for daily life.' },
        { title: 'Themes of the Quran', detail: 'Tawheed, prayer, patience and gratitude.' },
      ],
      papers: [
        { title: 'Tafseer — Juz 30 Study Notes', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Tafseer — Stories of the Prophets Worksheet', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
        { title: 'Tafseer — Key Verses Practice Set', board: 'Academy', year: null, session: 'Practice', kind: 'practice' },
      ],
    },
  ],
};

function seedTestimonials(db) {
  const existing = db.prepare('SELECT COUNT(*) AS n FROM testimonials').get().n;
  if (existing > 0) return 0;
  const insert = db.prepare(
    'INSERT INTO testimonials (name, country, course, quote) VALUES (?, ?, ?, ?)'
  );
  const insertMany = db.transaction((rows) => {
    rows.forEach((t) => insert.run(t.name, t.country, t.course, t.quote));
  });
  insertMany(TESTIMONIALS);
  return TESTIMONIALS.length;
}

// Seed grades -> subjects -> syllabus items -> past papers/practice.
// Only runs when the grades table is empty (idempotent).
function seedGrades(db) {
  const existing = db.prepare('SELECT COUNT(*) AS n FROM grades').get().n;
  if (existing > 0) return 0;
  const insertGrade = db.prepare(
    'INSERT INTO grades (slug, name, kind, tag, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertSubject = db.prepare(
    'INSERT INTO subjects (grade_id, name, description, sort_order) VALUES (?, ?, ?, ?)'
  );
  const insertSyllabus = db.prepare(
    'INSERT INTO syllabus_items (subject_id, title, detail, sort_order) VALUES (?, ?, ?, ?)'
  );
  const insertPaper = db.prepare(
    'INSERT INTO past_papers (subject_id, title, board, year, session, kind, file_url, external_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  let subjectCount = 0;
  const run = db.transaction(() => {
    GRADES.forEach((g, gi) => {
      const grade = insertGrade.run(g.slug, g.name, g.kind, g.tag, g.description, gi);
      const gradeId = grade.lastInsertRowid;
      (SUBJECTS_BY_GRADE[g.slug] || []).forEach((s, si) => {
        const subject = insertSubject.run(gradeId, s.name, s.description, si);
        const subjectId = subject.lastInsertRowid;
        subjectCount += 1;
        s.syllabus.forEach((item, ii) => {
          insertSyllabus.run(subjectId, item.title, item.detail, ii);
        });
        s.papers.forEach((p, pi) => {
          insertPaper.run(subjectId, p.title, p.board, p.year, p.session, p.kind, '', '', pi);
        });
      });
    });
  });
  run();
  return subjectCount;
}

function seed(db) {
  const t = seedTestimonials(db);
  const s = seedGrades(db);
  return { testimonials: t, subjects: s };
}

module.exports = { seed, TESTIMONIALS, GRADES, SUBJECTS_BY_GRADE };

// Allow running directly: `node server/seed.js`
if (require.main === module) {
  // eslint-disable-next-line global-require
  const db = require('./db');
  const result = seed(db);
  // eslint-disable-next-line no-console
  console.log(
    result.testimonials === 0 && result.subjects === 0
      ? 'Already seeded.'
      : `Seeded ${result.testimonials} testimonials and ${result.subjects} subjects.`
  );
  db.close();
}
