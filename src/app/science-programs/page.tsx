import type { Metadata } from 'next';
import SubjectProgramView, { GradeBand, GradeKey } from '@/components/programs/SubjectProgramView';

export const metadata: Metadata = {
  title: 'Tuitioned Science Programs: Kindergarten to Grade 12',
  description:
    'A structured, school-aligned science program with a dedicated tutor, homework help in every session, and a refund guarantee.',
};

const SCIENCE_CURRICULUM: Record<GradeKey, [string, string][]> = {
  K: [
    ['Me & My World', 'Body parts; five senses; living vs non-living; healthy habits'],
    ['Plants & Animals', 'Parts of a plant; animals & their homes; pets & wild animals; what they eat'],
    ['Earth & Sky', 'Day & night; sun, moon & stars; weather; seasons'],
    ['Materials & Fun', 'Hot & cold; float or sink; sorting materials; simple experiments'],
  ],
  '1': [
    ['Living World', 'Plants around us; animals & their babies; birds; food we eat'],
    ['My Body & Health', 'Body parts; senses; hygiene; safety'],
    ['Materials & Things', 'Solids, liquids & gases intro; materials we use; push & pull; float or sink'],
    ['Earth & Sky', 'Weather; seasons; uses of water; sun & moon'],
  ],
  '2': [
    ['Plants & Animals', 'Parts of plants; plant growth; animal habitats; food chains intro'],
    ['Our Body', 'Skeleton & muscles; teeth; healthy food; keeping clean'],
    ['Matter & Energy', 'Water cycle intro; states of matter; light & shadows; sound'],
    ['Our Earth', 'Soil; air; water; saving resources'],
  ],
  '3': [
    ['Living Things', 'Plant parts & functions; animal groups; adaptations; life cycles'],
    ['Human Body', 'Digestion intro; bones & muscles; food groups; teeth'],
    ['Matter & Materials', 'Solids, liquids & gases; changing states; materials & uses; magnets'],
    ['Earth & Environment', 'Water cycle; air; soil; weather; sustainable habits'],
  ],
  '4': [
    ['Plants & Animals', 'Photosynthesis basics; adaptation; food chains; animal habitats'],
    ['Human Body', 'Digestive system; teeth; nutrition; skeleton'],
    ['Matter & Energy', 'Forms of energy; light & shadows; sound; heat & temperature'],
    ['Earth & Space', 'Rocks & soil; water cycle; solar system intro; natural resources'],
  ],
  '5': [
    ['Life Science', 'Plant life cycle; food webs; human body systems; adaptations'],
    ['Matter & Forces', 'Properties of matter; mixtures; changes of state; forces & motion'],
    ['Energy', 'Light; sound; heat; electricity & circuits'],
    ['Earth & Space', 'Solar system; rocks & minerals; weather; environment & conservation'],
  ],
  '6': [
    ['Food & Living World', 'Components of food; fibre to fabric; living organisms; plant parts'],
    ['Materials', 'Sorting materials; separation of substances; changes around us'],
    ['Physics Basics', 'Motion & measurement; light, shadows & reflection; electricity & circuits; magnets'],
    ['Environment', 'Water; air around us; waste management; ecosystems'],
  ],
  '7': [
    ['Nutrition & Life', 'Nutrition in plants & animals; respiration; transportation; reproduction in plants'],
    ['Matter', 'Acids, bases & salts; physical & chemical changes; heat & temperature'],
    ['Physics', 'Motion & time; light; electric current; winds, storms & cyclones'],
    ['Earth & Environment', 'Soil; water; forests; waste water'],
  ],
  '8': [
    ['Cells & Life', 'Cell structure; reproduction in animals; adolescence; microorganisms'],
    ['Chemistry', 'Metals & non-metals; coal & petroleum; combustion & flame; synthetic fibres & plastics'],
    ['Physics', 'Force & pressure; friction; sound; light & reflection'],
    ['Natural World', 'Conservation of plants & animals; chemical effects of electric current; stars & solar system'],
  ],
  '9': [
    ['Matter & Atoms', 'States of matter; pure substances & mixtures; atoms & molecules; structure of the atom'],
    ['Cells & Tissues', 'The cell as unit of life; tissues; diversity in living organisms; health & disease'],
    ['Motion & Force', 'Motion; Newton’s laws; gravitation; work, energy & power'],
    ['Sound & Environment', 'Sound; natural resources; improving food resources'],
  ],
  '10': [
    ['Chemistry', 'Chemical reactions & equations; acids, bases & salts; metals & non-metals; carbon compounds'],
    ['Life Processes', 'Nutrition; respiration; control & coordination; reproduction; heredity'],
    ['Physics', 'Light: reflection & refraction; the human eye; electricity; magnetic effects of current'],
    ['Environment & Board Prep', 'Sources of energy; our environment; practical skills; board-pattern papers'],
  ],
  '11': [
    ['Physics', 'Units & measurement; kinematics; laws of motion; work, energy & power; gravitation'],
    ['Chemistry', 'Atomic structure; periodic table; chemical bonding; thermodynamics; equilibrium'],
    ['Biology', 'Cell biology; plant & animal physiology; biomolecules; diversity of life'],
    ['Practicals & Problem Solving', 'Numericals; lab practicals; concept maps; internal-exam practice'],
  ],
  '12': [
    ['Physics', 'Electrostatics; current electricity; magnetism; optics; modern physics'],
    ['Chemistry', 'Solutions; electrochemistry; chemical kinetics; organic chemistry basics'],
    ['Biology', 'Reproduction; genetics & evolution; biotechnology; ecology'],
    ['Board & Entrance Prep', 'Practical files; previous-year papers; numerical practice; mock tests'],
  ],
};

const SCIENCE_OUTCOMES: Record<GradeBand, string> = {
  a: 'Asks questions, observes the world, and explains how living things, materials and nature work.',
  b: 'Understands concepts instead of memorising, links science to daily life, and answers application questions confidently.',
  c: 'Solves numericals, explains reactions and processes clearly, and is ready for board exams and entrance foundations.',
};

export default function ScienceProgramsPage() {
  return (
    <SubjectProgramView
      heroTitlePrefix="One-on-One Science Programs,"
      heroSubtitle="A structured, school-aligned science program with a dedicated tutor, homework help in every session, and a refund guarantee. Choose a package, then see exactly what your child will learn."
      masterSpecialFeature="Experiments & project work"
      curriculum={SCIENCE_CURRICULUM}
      outcomes={SCIENCE_OUTCOMES}
    />
  );
}
