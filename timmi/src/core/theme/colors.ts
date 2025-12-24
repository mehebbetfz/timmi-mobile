export const colors = {
	// Основные цвета
	primary: '#6366F1', // Indigo
	primaryDark: '#4F46E5',
	primaryLight: '#818CF8',

	secondary: '#EC4899', // Pink
	secondaryDark: '#DB2777',
	secondaryLight: '#F472B6',

	success: '#10B981', // Emerald
	successLight: '#A7F3D0',
	successDark: '#059669',

	warning: '#F59E0B', // Amber
	warningLight: '#FDE68A',
	warningDark: '#D97706',

	error: '#EF4444', // Red
	errorLight: '#FECACA',
	errorDark: '#DC2626',

	info: '#3B82F6', // Blue
	infoLight: '#93C5FD',
	infoDark: '#1D4ED8',

	// Фоны
	background: {
		primary: '#FFFFFF',
		secondary: '#F8FAFC',
		tertiary: '#F1F5F9',
		card: '#FFFFFF',
		modal: '#FFFFFF',
	},

	// Текст
	text: {
		primary: '#1E293B',
		secondary: '#64748B',
		tertiary: '#94A3B8',
		disabled: '#CBD5E1',
		inverse: '#FFFFFF',
		link: '#3B82F6',
	},

	// Границы и разделители
	border: '#E2E8F0',
	divider: '#F1F5F9',
	outline: '#CBD5E1',

	// Палитра для категорий (30+ цветов)
	category: {
		red: '#FF6B6B',
		coral: '#FF8A65',
		orange: '#FFA726',
		amber: '#FFB74D',
		yellow: '#FFD166',
		lime: '#D4E157',
		green: '#06D6A0',
		emerald: '#10B981',
		teal: '#4ECDC4',
		cyan: '#00BBF9',
		lightBlue: '#3A86FF',
		blue: '#118AB2',
		indigo: '#4361EE',
		deepBlue: '#073B4C',
		purple: '#7209B7',
		violet: '#8338EC',
		magenta: '#FF006E',
		pink: '#EF476F',
		rose: '#FF5D8F',
		lavender: '#C8B6FF',
		lilac: '#BDB2FF',
		periwinkle: '#A0C4FF',
		peach: '#FF97B7',
		mint: '#9BF6FF',
		aqua: '#00F5D4',
		seafoam: '#CAFFBF',
		cream: '#FDFFB6',
		beige: '#FFD6A5',
		brown: '#BC6C25',
		charcoal: '#6C757D',
		slate: '#495057',
		steel: '#6A8EAE',
	},

	// Палитра градиентов для категорий
	gradients: {
		red: ['#FF6B6B', '#FF8A65'],
		orange: ['#FFA726', '#FFB74D'],
		yellow: ['#FFD166', '#F9C74F'],
		green: ['#06D6A0', '#4ECDC4'],
		blue: ['#118AB2', '#3A86FF'],
		purple: ['#7209B7', '#8338EC'],
		pink: ['#EF476F', '#FF006E'],
		teal: ['#4ECDC4', '#00F5D4'],
		violet: ['#8338EC', '#C8B6FF'],
		sunset: ['#FF5D8F', '#FF97B7'],
	},

	// Тени
	shadow: {
		sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
		md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
		lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
		xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
	},

	// Для темной темы
	dark: {
		// Основные цвета (более светлые для темного фона)
		primary: '#818CF8',
		primaryDark: '#6366F1',
		primaryLight: '#A5B4FC',

		secondary: '#F472B6',
		secondaryDark: '#EC4899',
		secondaryLight: '#F9A8D4',

		success: '#34D399',
		successLight: '#6EE7B7',
		successDark: '#10B981',

		warning: '#FBBF24',
		warningLight: '#FDE68A',
		warningDark: '#F59E0B',

		error: '#F87171',
		errorLight: '#FCA5A5',
		errorDark: '#EF4444',

		info: '#60A5FA',
		infoLight: '#93C5FD',
		infoDark: '#3B82F6',

		// Фоны для темной темы
		background: {
			primary: '#0F172A',
			secondary: '#1E293B',
			tertiary: '#334155',
			card: '#1E293B',
			modal: '#1E293B',
		},

		// Текст для темной темы
		text: {
			primary: '#F1F5F9',
			secondary: '#CBD5E1',
			tertiary: '#94A3B8',
			disabled: '#64748B',
			inverse: '#0F172A',
			link: '#60A5FA',
		},

		// Границы и разделители для темной темы
		border: '#334155',
		divider: '#475569',
		outline: '#4B5563',

		// Категории для темной темы (те же цвета, но с меньшей прозрачностью)
		category: {
			red: '#FF6B6B',
			coral: '#FF8A65',
			orange: '#FFA726',
			amber: '#FFB74D',
			yellow: '#FFD166',
			lime: '#D4E157',
			green: '#06D6A0',
			emerald: '#10B981',
			teal: '#4ECDC4',
			cyan: '#00BBF9',
			lightBlue: '#3A86FF',
			blue: '#118AB2',
			indigo: '#4361EE',
			deepBlue: '#073B4C',
			purple: '#7209B7',
			violet: '#8338EC',
			magenta: '#FF006E',
			pink: '#EF476F',
			rose: '#FF5D8F',
			lavender: '#C8B6FF',
			lilac: '#BDB2FF',
			periwinkle: '#A0C4FF',
			peach: '#FF97B7',
			mint: '#9BF6FF',
			aqua: '#00F5D4',
			seafoam: '#CAFFBF',
			cream: '#FDFFB6',
			beige: '#FFD6A5',
			brown: '#BC6C25',
			charcoal: '#6C757D',
			slate: '#495057',
			steel: '#6A8EAE',
		},

		// Тени для темной темы
		shadow: {
			sm: '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
			md: '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
			lg: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
			xl: '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
		},
	},

	// Альфа-каналы для прозрачности
	alpha: {
		10: '1A',
		20: '33',
		30: '4D',
		40: '66',
		50: '80',
		60: '99',
		70: 'B3',
		80: 'CC',
		90: 'E6',
	},

	// Дополнительные утилитарные цвета
	overlay: 'rgba(0, 0, 0, 0.5)',
	backdrop: 'rgba(0, 0, 0, 0.3)',
	dim: 'rgba(0, 0, 0, 0.1)',
} as const

// Вспомогательные типы
export type ColorScheme = 'light' | 'dark'
export type Colors = typeof colors
export type CategoryColor = keyof typeof colors.category
export type AlphaValue = keyof typeof colors.alpha

// Вспомогательная функция для получения цвета категории
export const getCategoryColor = (colorName: CategoryColor | string): string => {
	// Если это ключ из colors.category, возвращаем цвет
	if (colorName in colors.category) {
		return colors.category[colorName as CategoryColor]
	}
	// Если это уже HEX-цвет, возвращаем как есть
	return colorName
}

// Вспомогательная функция для получения цвета с прозрачностью
export const withAlpha = (
	hexColor: string,
	alpha: AlphaValue = 80
): string => {
	// Удаляем # если он есть
	const cleanHex = hexColor.replace('#', '')

	// Проверяем, что hexColor валидный
	if (cleanHex.length !== 6 && cleanHex.length !== 8) {
		console.warn('Invalid hex color:', hexColor)
		return hexColor
	}

	// Берем только первые 6 символов (RGB), игнорируем существующий alpha если есть
	const rgb = cleanHex.slice(0, 6)

	// Добавляем alpha-канал
	return `#${rgb}${colors.alpha[alpha]}`
}

// Функция для получения градиента категории
export const getCategoryGradient = (
	colorName: CategoryColor | string
): readonly string[] => {
	// Если есть градиент для этого цвета, возвращаем его
	if (colorName in colors.gradients) {
		return colors.gradients[colorName as keyof typeof colors.gradients]
	}

	// Иначе создаем градиент из цвета с небольшой вариацией яркости
	const color = getCategoryColor(colorName)
	const hex = color.replace('#', '')

	// Создаем более темный оттенок для градиента
	const r = parseInt(hex.slice(0, 2), 16)
	const g = parseInt(hex.slice(2, 4), 16)
	const b = parseInt(hex.slice(4, 6), 16)

	const darken = 30
	const darkerColor = `#${Math.max(0, r - darken)
		.toString(16)
		.padStart(2, '0')}${Math.max(0, g - darken)
		.toString(16)
		.padStart(2, '0')}${Math.max(0, b - darken)
		.toString(16)
		.padStart(2, '0')}`

	return [darkerColor, color]
}

// Функция для получения всех цветов категорий в виде массива HEX
export const getAllCategoryColors = (): string[] => {
	return Object.values(colors.category)
}

// Функция для получения всех ключей категорий
export const getAllCategoryColorKeys = (): CategoryColor[] => {
	return Object.keys(colors.category) as CategoryColor[]
}

// Функция для проверки, является ли цвет светлым
export const isLightColor = (hexColor: string): boolean => {
	const hex = hexColor.replace('#', '')

	if (hex.length !== 6 && hex.length !== 3) {
		return true // По умолчанию считаем светлым
	}

	// Расширяем короткий hex
	const fullHex =
		hex.length === 3
			? hex
					.split('')
					.map(c => c + c)
					.join('')
			: hex

	const r = parseInt(fullHex.slice(0, 2), 16)
	const g = parseInt(fullHex.slice(2, 4), 16)
	const b = parseInt(fullHex.slice(4, 6), 16)

	// Формула расчета яркости
	const brightness = (r * 299 + g * 587 + b * 114) / 1000

	return brightness > 155 // Порог для определения светлого/темного цвета
}

// Функция для получения контрастного цвета текста (черный или белый)
export const getContrastTextColor = (backgroundColor: string): string => {
	return isLightColor(backgroundColor)
		? colors.text.primary
		: colors.text.inverse
}
