export interface HasCompletedAt {
  completedAt: string;
  duration?: number;
}

export interface MonthClassGroup<T extends HasCompletedAt> {
  monthKey: string;
  monthLabel: string;
  isCurrentMonth: boolean;
  classes: T[];
  classCount: number;
  totalMinutes: number;
  payment: number;
}

export interface MonthlyCourseSummary<T extends HasCompletedAt> {
  currentMonth: MonthClassGroup<T>;
  previousMonths: MonthClassGroup<T>[];
}

function formatMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function formatMonthLabel(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function formatHoursFromMinutes(totalMinutes: number): string {
  if (!totalMinutes) return '0 hrs';
  const hrs = (totalMinutes / 60).toFixed(1).replace(/\.0$/, '');
  return `${hrs} ${hrs === '1' ? 'hr' : 'hrs'}`;
}

export { formatHoursFromMinutes };

/**
 * Groups completed classes by calendar month (YYYY-MM), keeping the current month
 * separated at the top (starting with 0 classes if none logged yet this month) and
 * ordering previous months newest-to-oldest along with class counts and teacher payment.
 */
export function groupCompletedClassesByMonth<T extends HasCompletedAt>(
  completedClasses: T[],
  teacherPerClassPrice: number = 0,
  referenceDate: Date = new Date()
): MonthlyCourseSummary<T> {
  const currentYear = referenceDate.getFullYear();
  const currentMonthIndex = referenceDate.getMonth();
  const currentMonthKey = formatMonthKey(currentYear, currentMonthIndex);
  const currentMonthLabel = formatMonthLabel(currentYear, currentMonthIndex);

  const buckets = new Map<
    string,
    { year: number; monthIndex: number; classes: T[] }
  >();

  for (const item of completedClasses) {
    const parsedDate = new Date(item.completedAt);
    if (isNaN(parsedDate.getTime())) continue;

    const year = parsedDate.getFullYear();
    const monthIndex = parsedDate.getMonth();
    const key = formatMonthKey(year, monthIndex);

    const existing = buckets.get(key);
    if (existing) {
      existing.classes.push(item);
    } else {
      buckets.set(key, { year, monthIndex, classes: [item] });
    }
  }

  const buildGroup = (
    monthKey: string,
    monthLabel: string,
    isCurrentMonth: boolean,
    items: T[]
  ): MonthClassGroup<T> => {
    const sorted = [...items].sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    const totalMinutes = sorted.reduce((acc, c) => acc + (c.duration || 0), 0);
    return {
      monthKey,
      monthLabel,
      isCurrentMonth,
      classes: sorted,
      classCount: sorted.length,
      totalMinutes,
      payment: sorted.length * (teacherPerClassPrice || 0),
    };
  };

  const currentBucket = buckets.get(currentMonthKey);
  const currentMonth = buildGroup(
    currentMonthKey,
    currentMonthLabel,
    true,
    currentBucket ? currentBucket.classes : []
  );

  const previousMonths: MonthClassGroup<T>[] = Array.from(buckets.entries())
    .filter(([key]) => key !== currentMonthKey)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, bucket]) =>
      buildGroup(
        key,
        formatMonthLabel(bucket.year, bucket.monthIndex),
        false,
        bucket.classes
      )
    );

  return { currentMonth, previousMonths };
}
