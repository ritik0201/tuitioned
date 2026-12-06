import type { Metadata } from 'next';
import SubjectProgramView, { GradeBand, GradeKey } from '@/components/programs/SubjectProgramView';

export const metadata: Metadata = {
  title: 'Tuitioned Math Programs: Kindergarten to Grade 12',
  description:
    'A structured, school-aligned math program with a dedicated tutor, homework help in every session, and a refund guarantee.',
};

const MATH_CURRICULUM: Record<GradeKey, [string, string][]> = {
  K: [
    ['Number Explorers', 'Counting 1–20; number names & writing; one-to-one correspondence; more, less, equal'],
    ['Shapes & Patterns', '2D shapes; sorting by colour & size; AB/ABC patterns; position words'],
    ['Add & Take Away', 'Joining & separating with objects; addition within 10; subtraction within 10; number bonds'],
    ['Measure & Money', 'Comparing length, weight, capacity; days & months; coins; counting to 100'],
  ],
  '1': [
    ['Numbers to 100', 'Tens & ones; number line; comparing numbers; skip counting by 2, 5, 10'],
    ['Add & Subtract within 20', 'Fact families; doubles; make-ten strategy; word problems'],
    ['Shapes & Measure', '2D & 3D shapes; length; time to the hour & half hour; days & months'],
    ['Data & Reasoning', 'Pictographs; patterns; money; mental math games'],
  ],
  '2': [
    ['Numbers to 1000', 'Hundreds, tens, ones; comparing & ordering; rounding to 10'],
    ['Regrouping', '2- and 3-digit addition & subtraction with carrying and borrowing; word problems'],
    ['Multiply & Divide', 'Equal groups; arrays; tables of 2, 3, 4, 5, 10; sharing equally'],
    ['Measure & Fractions', 'cm & m; time to 5 minutes; money; halves, thirds, quarters; bar graphs'],
  ],
  '3': [
    ['Multiplication Mastery', 'Tables to 10; properties; multiplying 2-digit by 1-digit; word problems'],
    ['Division & Fractions', 'Division facts; unit fractions; equivalent fractions; comparing fractions'],
    ['Measurement', 'Perimeter; area by counting squares; mass & capacity; time elapsed'],
    ['Geometry & Data', 'Lines & angles intro; symmetry; bar graphs; multi-step problems'],
  ],
  '4': [
    ['Big Numbers', 'Numbers to lakhs / millions; rounding; multi-digit multiplication; estimation'],
    ['Division, Factors & Multiples', 'Long division; factors & multiples; primes; divisibility tests'],
    ['Fractions & Decimals', 'Add & subtract fractions; mixed numbers; tenths & hundredths; money as decimals'],
    ['Geometry & Measure', 'Angle types; area & perimeter formulas; symmetry; unit conversion'],
  ],
  '5': [
    ['Number Operations', 'Order of operations; large-number operations; estimation; negative numbers intro'],
    ['Fractions & Decimals', 'Unlike fractions; multiplying fractions; decimal operations; fraction ↔ decimal'],
    ['Percent, Ratio & Volume', 'Percentages; ratios; averages; volume of cuboids'],
    ['Geometry & Data', 'Angle sums & triangles; coordinate plane; line graphs; problem-solving strategies'],
  ],
  '6': [
    ['Integers & Number Theory', 'Integers on the number line; HCF & LCM; divisibility; prime factorisation'],
    ['Fractions, Ratio & Percent', 'Fraction & decimal operations; ratio & proportion; unitary method; percentages'],
    ['Algebra Beginnings', 'Variables; algebraic expressions; simple equations; number patterns'],
    ['Geometry & Data', 'Lines & angles; triangles; perimeter & area; mean, median, bar graphs'],
  ],
  '7': [
    ['Rational Numbers & Exponents', 'Operations on rational numbers; laws of exponents; standard form'],
    ['Algebra', 'Expressions; linear equations in one variable; word problems'],
    ['Commercial Math', 'Ratio & proportion; profit, loss & discount; simple interest'],
    ['Geometry & Data', 'Triangle properties; congruence; Pythagoras theorem; circles; mean, median, mode; probability'],
  ],
  '8': [
    ['Powers & Roots', 'Squares, cubes & their roots; exponents; rational numbers'],
    ['Algebra', 'Algebraic identities; factorisation; linear equations; word problems'],
    ['Quadrilaterals & Mensuration', 'Quadrilateral properties; surface area; volume; area of polygons'],
    ['Data & Finance', 'Direct & inverse proportion; compound interest; probability; data handling & graphs'],
  ],
  '9': [
    ['Number Systems & Polynomials', 'Irrational & real numbers; laws of exponents; polynomials; factor & remainder theorem'],
    ['Coordinate Geometry & Linear Equations', 'Cartesian plane; linear equations in two variables; graphing'],
    ['Geometry', 'Euclid’s axioms; lines & angles; triangles; quadrilaterals; circles'],
    ['Mensuration & Statistics', 'Heron’s formula; surface area & volume; statistics; probability'],
  ],
  '10': [
    ['Real Numbers & Polynomials', 'Euclid’s division lemma; irrationality; zeros of polynomials'],
    ['Equations & Progressions', 'Pair of linear equations; quadratic equations; arithmetic progressions'],
    ['Geometry & Trigonometry', 'Similar triangles; coordinate geometry; trigonometric ratios; heights & distances; circles'],
    ['Mensuration, Probability & Board Prep', 'Surface area & volume; statistics; probability; board-pattern practice papers'],
  ],
  '11': [
    ['Sets, Relations & Functions', 'Sets & Venn diagrams; relations; functions; domain & range'],
    ['Trigonometry & Algebra', 'Trigonometric functions & identities; complex numbers; quadratics; inequalities'],
    ['Counting & Coordinate Geometry', 'Permutations & combinations; binomial theorem; sequences & series; straight lines; conic sections'],
    ['Calculus & Statistics Intro', 'Limits & derivatives; 3D geometry intro; statistics; probability'],
  ],
  '12': [
    ['Functions & Inverse Trig', 'Relations & functions; inverse trigonometric functions'],
    ['Matrices & Differentiation', 'Matrices & determinants; continuity & differentiability'],
    ['Applications of Calculus', 'Applications of derivatives; integrals; area under curves'],
    ['Vectors, 3D & Probability', 'Differential equations; vectors; 3D geometry; linear programming; probability; board-pattern practice'],
  ],
};

const MATH_OUTCOMES: Record<GradeBand, string> = {
  a: 'Counts, adds, subtracts and measures with confidence; understands the "why" behind each step; loves math instead of fearing it.',
  b: 'Strong in tables, fractions and word problems; solves school homework independently; scores better in unit tests and term exams.',
  c: 'Builds exam-ready concepts, speed and accuracy; practices board-pattern papers; solves multi-step problems without panic.',
};

export default function MathProgramsPage() {
  return (
    <SubjectProgramView
      heroTitlePrefix="One-on-One Math Programs,"
      heroSubtitle="A structured, school-aligned math program with a dedicated tutor, homework help in every session, and a refund guarantee. Choose a package, then see exactly what your child will learn."
      masterSpecialFeature="Mental math & speed modules"
      curriculum={MATH_CURRICULUM}
      outcomes={MATH_OUTCOMES}
    />
  );
}
