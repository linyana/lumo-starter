export const PICKERS = ['date', 'month', 'year'] as const;

export type Picker = (typeof PICKERS)[number];

export type SegmentType = 'day' | 'month' | 'year';

export type DateParts = {
	year: number | null;
	month: number | null;
	day: number | null;
};

export const EMPTY_PARTS: DateParts = { year: null, month: null, day: null };

const MONTHS_LONG = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
];

const MONTHS_SHORT = MONTHS_LONG.map((month) => month.slice(0, 3));

const WEEKDAYS_LONG = [
	'Sunday',
	'Monday',
	'Tuesday',
	'Wednesday',
	'Thursday',
	'Friday',
	'Saturday',
];

const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export type FormatToken = 'YYYY' | 'YY' | 'MMMM' | 'MMM' | 'MM' | 'M' | 'DD' | 'D' | 'dddd' | 'ddd';

export type FormatNode = { kind: 'literal'; text: string } | { kind: 'token'; token: FormatToken };

const TOKEN_PATTERN = /\[[^\]]*\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd/g;

export const tokenPlaceholder = {
	YYYY: 'YYYY',
	YY: 'YY',
	MMMM: 'Month',
	MMM: 'Mon',
	MM: 'MM',
	M: 'M',
	DD: 'DD',
	D: 'D',
	dddd: 'dddd',
	ddd: 'ddd',
} as const satisfies Record<FormatToken, string>;

export const defaultFormat: Record<Picker, string> = {
	date: 'YYYY-MM-DD',
	month: 'YYYY-MM',
	year: 'YYYY',
};

export const parseFormat = (format: string): FormatNode[] => {
	const nodes: FormatNode[] = [];
	let cursor = 0;

	for (const match of format.matchAll(TOKEN_PATTERN)) {
		const at = match.index ?? 0;
		if (at > cursor) nodes.push({ kind: 'literal', text: format.slice(cursor, at) });

		if (match[0].startsWith('[')) nodes.push({ kind: 'literal', text: match[0].slice(1, -1) });
		else nodes.push({ kind: 'token', token: match[0] as FormatToken });

		cursor = at + match[0].length;
	}

	if (cursor < format.length) nodes.push({ kind: 'literal', text: format.slice(cursor) });

	return nodes;
};

export const tokenType = (token: FormatToken): SegmentType | 'weekday' => {
	if (token.startsWith('Y')) return 'year';
	if (token.startsWith('M')) return 'month';
	if (token.startsWith('D')) return 'day';
	return 'weekday';
};

export const monthName = ({ month, short }: { month: number; short: boolean }): string =>
	(short ? MONTHS_SHORT[month - 1] : MONTHS_LONG[month - 1]) ?? '';

export const weekdayName = ({ day, short }: { day: number; short: boolean }): string =>
	(short ? WEEKDAYS_SHORT[day] : WEEKDAYS_LONG[day]) ?? '';

export const padding2 = (value: number): string => String(value).padStart(2, '0');

export const padding4 = (value: number): string => String(value).padStart(4, '0');

export const formatToken = ({ token, date }: { token: FormatToken; date: Date }): string => {
	const year = date.getFullYear();
	const month = date.getMonth() + 1;
	const day = date.getDate();

	switch (token) {
		case 'YYYY':
			return padding4(year);
		case 'YY':
			return padding2(year % 100);
		case 'MMMM':
			return monthName({ month, short: false });
		case 'MMM':
			return monthName({ month, short: true });
		case 'MM':
			return padding2(month);
		case 'M':
			return String(month);
		case 'DD':
			return padding2(day);
		case 'D':
			return String(day);
		case 'dddd':
			return weekdayName({ day: date.getDay(), short: false });
		case 'ddd':
			return weekdayName({ day: date.getDay(), short: false }).slice(0, 3);
	}
};

export const formatDate = ({ date, format }: { date: Date | null; format: string }): string => {
	if (date === null) return '';
	return parseFormat(format)
		.map((node) => (node.kind === 'literal' ? node.text : formatToken({ token: node.token, date })))
		.join('');
};

export const createDate = ({
	year,
	month,
	day,
}: {
	year: number;
	month: number;
	day: number;
}): Date => {
	const date = new Date(2000, 0, 1);
	date.setFullYear(year, month - 1, day);
	return date;
};

export const startOfDay = (date: Date): Date =>
	createDate({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() });

export const startOfMonth = (date: Date): Date =>
	createDate({ year: date.getFullYear(), month: date.getMonth() + 1, day: 1 });

export const startOfYear = (date: Date): Date =>
	createDate({ year: date.getFullYear(), month: 1, day: 1 });

export const today = (): Date => startOfDay(new Date());

export const addDays = ({ date, days }: { date: Date; days: number }): Date =>
	createDate({
		year: date.getFullYear(),
		month: date.getMonth() + 1,
		day: date.getDate() + days,
	});

export const daysInMonth = ({ year, month }: { year: number; month: number }): number => {
	const date = createDate({ year, month, day: 1 });
	date.setMonth(month);
	date.setDate(0);
	return date.getDate();
};

export const addMonths = ({ date, months }: { date: Date; months: number }): Date => {
	const target = createDate({
		year: date.getFullYear(),
		month: date.getMonth() + 1 + months,
		day: 1,
	});
	const day = Math.min(
		date.getDate(),
		daysInMonth({ year: target.getFullYear(), month: target.getMonth() + 1 }),
	);
	return createDate({ year: target.getFullYear(), month: target.getMonth() + 1, day });
};

export const addYears = ({ date, years }: { date: Date; years: number }): Date =>
	addMonths({ date, months: years * 12 });

export const dateKey = (date: Date | null | undefined): string =>
	date == null
		? ''
		: `${padding4(date.getFullYear())}-${padding2(date.getMonth() + 1)}-${padding2(date.getDate())}`;

export const monthKey = (date: Date | null | undefined): string =>
	date == null ? '' : `${padding4(date.getFullYear())}-${padding2(date.getMonth() + 1)}`;

export const yearKey = (date: Date | null | undefined): string =>
	date == null ? '' : padding4(date.getFullYear());

export const unitKey = ({ date, mode }: { date?: Date | null; mode: Picker }): string =>
	mode === 'date' ? dateKey(date) : mode === 'month' ? monthKey(date) : yearKey(date);

export const isSameDay = ({ left, right }: { left?: Date | null; right?: Date | null }): boolean =>
	dateKey(left) !== '' && dateKey(left) === dateKey(right);

export const isSameMonth = ({
	left,
	right,
}: {
	left?: Date | null;
	right?: Date | null;
}): boolean => monthKey(left) !== '' && monthKey(left) === monthKey(right);

export const isSameYear = ({ left, right }: { left?: Date | null; right?: Date | null }): boolean =>
	yearKey(left) !== '' && yearKey(left) === yearKey(right);

export const compareDays = ({ left, right }: { left: Date; right: Date }): number =>
	startOfDay(left).getTime() - startOfDay(right).getTime();

export const partsOf = (date: Date | null | undefined): DateParts =>
	date == null
		? EMPTY_PARTS
		: { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };

export const isEmptyParts = (parts: DateParts): boolean =>
	parts.year === null && parts.month === null && parts.day === null;

export const dateFromParts = ({
	parts,
	picker,
}: {
	parts: DateParts;
	picker: Picker;
}): Date | null => {
	if (parts.year === null) return null;
	if (picker === 'year') return createDate({ year: parts.year, month: 1, day: 1 });
	if (parts.month === null) return null;
	if (picker === 'month') {
		return createDate({ year: parts.year, month: parts.month, day: 1 });
	}
	if (parts.day === null) return null;

	return createDate({
		year: parts.year,
		month: parts.month,
		day: Math.min(parts.day, daysInMonth({ year: parts.year, month: parts.month })),
	});
};

export const withPart = ({
	parts,
	type,
	value,
}: {
	parts: DateParts;
	type: SegmentType;
	value: number | null;
}): DateParts => {
	if (type === 'day') return { ...parts, day: value };

	const year = type === 'year' ? value : parts.year;
	const month = type === 'month' ? value : parts.month;
	if (parts.day === null) return { year, month, day: null };

	return {
		year,
		month,
		day: Math.min(parts.day, daysInMonth({ year: year ?? 2000, month: month ?? 1 })),
	};
};

export const segmentBounds = ({
	type,
	parts,
}: {
	type: SegmentType;
	parts: DateParts;
}): { min: number; max: number } => {
	if (type === 'year') return { min: 1, max: 9999 };
	if (type === 'month') return { min: 1, max: 12 };
	return {
		min: 1,
		max: daysInMonth({ year: parts.year ?? today().getFullYear(), month: parts.month ?? 1 }),
	};
};

export const anchorFor = ({ date, picker }: { date: Date; picker: Picker }): Date =>
	picker === 'year' ? startOfYear(date) : startOfMonth(date);

export const shiftView = ({
	view,
	mode,
	step,
}: {
	view: Date;
	mode: Picker;
	step: number;
}): Date => {
	if (mode === 'date') return addMonths({ date: view, months: step });
	if (mode === 'month') return addYears({ date: view, years: step });
	return addYears({ date: view, years: step * 10 });
};

export const monthGrid = ({ view, weekStartsOn }: { view: Date; weekStartsOn: number }): Date[] => {
	const first = startOfMonth(view);
	const offset = (first.getDay() - weekStartsOn + 7) % 7;
	const start = addDays({ date: first, days: -offset });

	return Array.from({ length: 42 }, (_, index) => addDays({ date: start, days: index }));
};

export const monthCells = ({ view }: { view: Date }): Date[] =>
	Array.from({ length: 12 }, (_, month) =>
		createDate({ year: view.getFullYear(), month: month + 1, day: 1 }),
	);

export const decadeStart = (view: Date): number =>
	Math.max(1, Math.floor(view.getFullYear() / 10) * 10 - 1);

export const yearCells = ({ view }: { view: Date }): Date[] => {
	const start = decadeStart(view);
	return Array.from({ length: 12 }, (_, index) =>
		createDate({ year: start + index, month: 1, day: 1 }),
	);
};

export const decadeLabel = (view: Date): string => {
	const start = decadeStart(view);
	return `${start} – ${start + 11}`;
};

export const weekdayNames = (weekStartsOn: number): { short: string; long: string }[] =>
	Array.from({ length: 7 }, (_, index) => {
		const day = (weekStartsOn + index) % 7;
		return { short: weekdayName({ day, short: true }), long: weekdayName({ day, short: false }) };
	});

export const monthTitle = (view: Date): string =>
	`${monthName({ month: view.getMonth() + 1, short: false })} ${view.getFullYear()}`;

export const rangeKey = ({
	start,
	end,
}: {
	start: Date | null | undefined;
	end: Date | null | undefined;
}): string => `${dateKey(start)}|${dateKey(end)}`;

const unitValue = ({ date, picker }: { date: Date; picker: Picker }): number => {
	if (picker === 'year') return date.getFullYear();
	if (picker === 'month') return date.getFullYear() * 12 + date.getMonth();
	return startOfDay(date).getTime();
};

export const isDateDisabled = ({
	date,
	picker,
	minDate,
	maxDate,
	disabledDate,
}: {
	date: Date;
	picker: Picker;
	minDate?: Date;
	maxDate?: Date;
	disabledDate?: (date: Date) => boolean;
}): boolean => {
	const unit = unitValue({ date, picker });
	if (minDate !== undefined && unit < unitValue({ date: minDate, picker })) return true;
	if (maxDate !== undefined && unit > unitValue({ date: maxDate, picker })) return true;
	return disabledDate?.(date) === true;
};

export const orderRange = ({ start, end }: { start: Date; end: Date }): [Date, Date] =>
	compareDays({ left: start, right: end }) <= 0 ? [start, end] : [end, start];
