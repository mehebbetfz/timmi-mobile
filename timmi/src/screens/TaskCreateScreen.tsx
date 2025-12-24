import DateTimePicker from '@react-native-community/datetimepicker'
import { useNavigation } from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import {
	Alert,
	FlatList,
	KeyboardAvoidingView,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from 'react-native'
import {
	Appbar,
	Button,
	Chip,
	Divider,
	HelperText,
	Portal,
	RadioButton,
	Switch,
	Text,
	TextInput,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'

import { databaseService } from '@core/database/DatabaseService'
import {
	Category,
	CreateTaskDTO,
	DayOfWeek,
	RepeatRule,
} from '@core/database/models/Task'
import { colors, spacing } from '@core/theme'
import { notificationService } from '@features/notifications/services/NotificationService'
import { addDays, addHours, addMinutes, format, isBefore } from 'date-fns'
import { ru } from 'date-fns/locale'

// Расширенный список иконок (100+ иконок)
const ICONS = [
	// Основные иконки Ionicons
	'alarm-outline',
	'alarm',
	'albums-outline',
	'albums',
	'american-football-outline',
	'american-football',
	'analytics-outline',
	'analytics',
	'apps-outline',
	'apps',
	'archive-outline',
	'archive',
	'arrow-back-outline',
	'arrow-back',
	'arrow-down-outline',
	'arrow-down',
	'arrow-forward-outline',
	'arrow-forward',
	'arrow-up-outline',
	'arrow-up',
	'at-outline',
	'at',
	'attach-outline',
	'attach',
	'backspace-outline',
	'backspace',
	'bag-outline',
	'bag',
	'balloon-outline',
	'balloon',
	'ban-outline',
	'ban',
	'bandage-outline',
	'bandage',
	'bar-chart-outline',
	'bar-chart',
	'barbell-outline',
	'barbell',
	'barcode-outline',
	'barcode',
	'baseball-outline',
	'baseball',
	'basket-outline',
	'basket',
	'basketball-outline',
	'basketball',
	'battery-charging-outline',
	'battery-charging',
	'battery-dead-outline',
	'battery-dead',
	'battery-full-outline',
	'battery-full',
	'battery-half-outline',
	'battery-half',
	'beaker-outline',
	'beaker',
	'bed-outline',
	'bed',
	'beer-outline',
	'beer',
	'bicycle-outline',
	'bicycle',
	'bluetooth-outline',
	'bluetooth',
	'boat-outline',
	'boat',
	'body-outline',
	'body',
	'bonfire-outline',
	'bonfire',
	'book-outline',
	'book',
	'bookmark-outline',
	'bookmark',
	'briefcase-outline',
	'briefcase',
	'browsers-outline',
	'browsers',
	'brush-outline',
	'brush',
	'bug-outline',
	'bug',
	'build-outline',
	'build',
	'bulb-outline',
	'bulb',
	'bus-outline',
	'bus',
	'business-outline',
	'business',
	'cafe-outline',
	'cafe',
	'calculator-outline',
	'calculator',
	'calendar-outline',
	'calendar',
	'call-outline',
	'call',
	'camera-outline',
	'camera',
	'car-outline',
	'car',
	'card-outline',
	'card',
	'caret-back-outline',
	'caret-back',
	'caret-down-outline',
	'caret-down',
	'caret-forward-outline',
	'caret-forward',
	'caret-up-outline',
	'caret-up',
	'cart-outline',
	'cart',
	'cash-outline',
	'cash',
	'cellular-outline',
	'cellular',
	'chatbox-ellipses-outline',
	'chatbox-ellipses',
	'chatbox-outline',
	'chatbox',
	'chatbubble-ellipses-outline',
	'chatbubble-ellipses',
	'chatbubble-outline',
	'chatbubble',
	'chatbubbles-outline',
	'chatbubbles',
	'checkbox-outline',
	'checkbox',
	'checkmark-circle-outline',
	'checkmark-circle',
	'checkmark-done-circle-outline',
	'checkmark-done-circle',
	'checkmark-done-outline',
	'checkmark-done',
	'checkmark-outline',
	'checkmark',
	'chevron-back-circle-outline',
	'chevron-back-circle',
	'chevron-back-outline',
	'chevron-back',
	'chevron-down-circle-outline',
	'chevron-down-circle',
	'chevron-down-outline',
	'chevron-down',
	'chevron-forward-circle-outline',
	'chevron-forward-circle',
	'chevron-forward-outline',
	'chevron-forward',
	'chevron-up-circle-outline',
	'chevron-up-circle',
	'chevron-up-outline',
	'chevron-up',
	'clipboard-outline',
	'clipboard',
	'close-circle-outline',
	'close-circle',
	'close-outline',
	'close',
	'cloud-circle-outline',
	'cloud-circle',
	'cloud-done-outline',
	'cloud-done',
	'cloud-download-outline',
	'cloud-download',
	'cloud-offline-outline',
	'cloud-offline',
	'cloud-outline',
	'cloud',
	'cloud-upload-outline',
	'cloud-upload',
	'cloudy-night-outline',
	'cloudy-night',
	'cloudy-outline',
	'cloudy',
	'code-download-outline',
	'code-download',
	'code-outline',
	'code',
	'code-slash-outline',
	'code-slash',
	'code-working-outline',
	'code-working',
	'cog-outline',
	'cog',
	'color-fill-outline',
	'color-fill',
	'color-filter-outline',
	'color-filter',
	'color-palette-outline',
	'color-palette',
	'color-wand-outline',
	'color-wand',
	'compass-outline',
	'compass',
	'construct-outline',
	'construct',
	'contract-outline',
	'contract',
	'contrast-outline',
	'contrast',
	'copy-outline',
	'copy',
	'create-outline',
	'create',
	'crop-outline',
	'crop',
	'cube-outline',
	'cube',
	'cut-outline',
	'cut',
	'desktop-outline',
	'desktop',
	'diamond-outline',
	'diamond',
	'dice-outline',
	'dice',
	'disc-outline',
	'disc',
	'document-attach-outline',
	'document-attach',
	'document-outline',
	'document',
	'document-text-outline',
	'document-text',
	'documents-outline',
	'documents',
	'download-outline',
	'download',
	'duplicate-outline',
	'duplicate',
	'ear-outline',
	'ear',
	'earth-outline',
	'earth',
	'easel-outline',
	'easel',
	'egg-outline',
	'egg',
	'ellipse-outline',
	'ellipse',
	'ellipsis-horizontal-circle-outline',
	'ellipsis-horizontal-circle',
	'ellipsis-horizontal-outline',
	'ellipsis-horizontal',
	'ellipsis-vertical-circle-outline',
	'ellipsis-vertical-circle',
	'ellipsis-vertical-outline',
	'ellipsis-vertical',
	'enter-outline',
	'enter',
	'exit-outline',
	'exit',
	'expand-outline',
	'expand',
	'eye-off-outline',
	'eye-off',
	'eye-outline',
	'eye',
	'eyedropper-outline',
	'eyedropper',
	'fast-food-outline',
	'fast-food',
	'female-outline',
	'female',
	'file-tray-full-outline',
	'file-tray-full',
	'file-tray-outline',
	'file-tray',
	'file-tray-stacked-outline',
	'file-tray-stacked',
	'film-outline',
	'film',
	'filter-outline',
	'filter',
	'finger-print-outline',
	'finger-print',
	'fitness-outline',
	'fitness',
	'flag-outline',
	'flag',
	'flame-outline',
	'flame',
	'flash-off-outline',
	'flash-off',
	'flash-outline',
	'flash',
	'flashlight-outline',
	'flashlight',
	'flask-outline',
	'flask',
	'flower-outline',
	'flower',
	'folder-open-outline',
	'folder-open',
	'folder-outline',
	'folder',
	'football-outline',
	'football',
	'funnel-outline',
	'funnel',
	'game-controller-outline',
	'game-controller',
	'gift-outline',
	'gift',
	'git-branch-outline',
	'git-branch',
	'git-commit-outline',
	'git-commit',
	'git-compare-outline',
	'git-compare',
	'git-merge-outline',
	'git-merge',
	'git-network-outline',
	'git-network',
	'git-pull-request-outline',
	'git-pull-request',
	'glasses-outline',
	'glasses',
	'globe-outline',
	'globe',
	'golf-outline',
	'golf',
	'grid-outline',
	'grid',
	'hammer-outline',
	'hammer',
	'hand-left-outline',
	'hand-left',
	'hand-right-outline',
	'hand-right',
	'happy-outline',
	'happy',
	'hardware-chip-outline',
	'hardware-chip',
	'headset-outline',
	'headset',
	'heart-circle-outline',
	'heart-circle',
	'heart-dislike-circle-outline',
	'heart-dislike-circle',
	'heart-dislike-outline',
	'heart-dislike',
	'heart-half-outline',
	'heart-half',
	'heart-outline',
	'heart',
	'help-buoy-outline',
	'help-buoy',
	'help-circle-outline',
	'help-circle',
	'help-outline',
	'help',
	'home-outline',
	'home',
	'hourglass-outline',
	'hourglass',
	'ice-cream-outline',
	'ice-cream',
	'image-outline',
	'image',
	'images-outline',
	'images',
	'infinite-outline',
	'infinite',
	'information-circle-outline',
	'information-circle',
	'information-outline',
	'information',
	'journal-outline',
	'journal',
	'key-outline',
	'key',
	'keypad-outline',
	'keypad',
	'language-outline',
	'language',
	'laptop-outline',
	'laptop',
	'layers-outline',
	'layers',
	'leaf-outline',
	'leaf',
	'library-outline',
	'library',
	'link-outline',
	'link',
	'list-circle-outline',
	'list-circle',
	'list-outline',
	'list',
	'locate-outline',
	'locate',
	'location-outline',
	'location',
	'lock-closed-outline',
	'lock-closed',
	'lock-open-outline',
	'lock-open',
	'log-in-outline',
	'log-in',
	'log-out-outline',
	'log-out',
	'magnet-outline',
	'magnet',
	'mail-open-outline',
	'mail-open',
	'mail-outline',
	'mail',
	'mail-unread-outline',
	'mail-unread',
	'male-female-outline',
	'male-female',
	'male-outline',
	'male',
	'man-outline',
	'man',
	'map-outline',
	'map',
	'medal-outline',
	'medal',
	'medical-outline',
	'medical',
	'medkit-outline',
	'medkit',
	'megaphone-outline',
	'megaphone',
	'menu-outline',
	'menu',
	'mic-circle-outline',
	'mic-circle',
	'mic-off-circle-outline',
	'mic-off-circle',
	'mic-off-outline',
	'mic-off',
	'mic-outline',
	'mic',
	'moon-outline',
	'moon',
	'move-outline',
	'move',
	'musical-note-outline',
	'musical-note',
	'musical-notes-outline',
	'musical-notes',
	'navigate-circle-outline',
	'navigate-circle',
	'navigate-outline',
	'navigate',
	'newspaper-outline',
	'newspaper',
	'notifications-circle-outline',
	'notifications-circle',
	'notifications-off-circle-outline',
	'notifications-off-circle',
	'notifications-off-outline',
	'notifications-off',
	'notifications-outline',
	'notifications',
	'nuclear-outline',
	'nuclear',
	'nutrition-outline',
	'nutrition',
	'open-outline',
	'open',
	'options-outline',
	'options',
	'paper-plane-outline',
	'paper-plane',
	'partly-sunny-outline',
	'partly-sunny',
	'pause-circle-outline',
	'pause-circle',
	'pause-outline',
	'pause',
	'paw-outline',
	'paw',
	'pencil-outline',
	'pencil',
	'people-circle-outline',
	'people-circle',
	'people-outline',
	'people',
	'person-add-outline',
	'person-add',
	'person-circle-outline',
	'person-circle',
	'person-outline',
	'person',
	'person-remove-outline',
	'person-remove',
	'phone-landscape-outline',
	'phone-landscape',
	'phone-portrait-outline',
	'phone-portrait',
	'pie-chart-outline',
	'pie-chart',
	'pin-outline',
	'pin',
	'pint-outline',
	'pint',
	'pizza-outline',
	'pizza',
	'planet-outline',
	'planet',
	'play-back-circle-outline',
	'play-back-circle',
	'play-back-outline',
	'play-back',
	'play-circle-outline',
	'play-circle',
	'play-forward-circle-outline',
	'play-forward-circle',
	'play-forward-outline',
	'play-forward',
	'play-outline',
	'play',
	'play-skip-back-circle-outline',
	'play-skip-back-circle',
	'play-skip-back-outline',
	'play-skip-back',
	'play-skip-forward-circle-outline',
	'play-skip-forward-circle',
	'play-skip-forward-outline',
	'play-skip-forward',
	'podium-outline',
	'podium',
	'power-outline',
	'power',
	'pricetag-outline',
	'pricetag',
	'pricetags-outline',
	'pricetags',
	'print-outline',
	'print',
	'pulse-outline',
	'pulse',
	'push-outline',
	'push',
	'qr-code-outline',
	'qr-code',
	'radio-button-off-outline',
	'radio-button-off',
	'radio-button-on-outline',
	'radio-button-on',
	'radio-outline',
	'radio',
	'rainy-outline',
	'rainy',
	'reader-outline',
	'reader',
	'receipt-outline',
	'receipt',
	'recording-outline',
	'recording',
	'refresh-circle-outline',
	'refresh-circle',
	'refresh-outline',
	'refresh',
	'reload-circle-outline',
	'reload-circle',
	'reload-outline',
	'reload',
	'remove-circle-outline',
	'remove-circle',
	'remove-outline',
	'remove',
	'reorder-four-outline',
	'reorder-four',
	'reorder-three-outline',
	'reorder-three',
	'reorder-two-outline',
	'reorder-two',
	'repeat-outline',
	'repeat',
	'resize-outline',
	'resize',
	'restaurant-outline',
	'restaurant',
	'return-down-back-outline',
	'return-down-back',
	'return-down-forward-outline',
	'return-down-forward',
	'return-up-back-outline',
	'return-up-back',
	'return-up-forward-outline',
	'return-up-forward',
	'ribbon-outline',
	'ribbon',
	'rocket-outline',
	'rocket',
	'rose-outline',
	'rose',
	'sad-outline',
	'sad',
	'save-outline',
	'save',
	'scan-circle-outline',
	'scan-circle',
	'scan-outline',
	'scan',
	'school-outline',
	'school',
	'search-circle-outline',
	'search-circle',
	'search-outline',
	'search',
	'send-outline',
	'send',
	'server-outline',
	'server',
	'settings-outline',
	'settings',
	'shapes-outline',
	'shapes',
	'share-outline',
	'share',
	'share-social-outline',
	'share-social',
	'shield-checkmark-outline',
	'shield-checkmark',
	'shield-outline',
	'shield',
	'shirt-outline',
	'shirt',
	'shuffle-outline',
	'shuffle',
	'skull-outline',
	'skull',
	'snow-outline',
	'snow',
	'speedometer-outline',
	'speedometer',
	'square-outline',
	'square',
	'star-half-outline',
	'star-half',
	'star-outline',
	'star',
	'stats-chart-outline',
	'stats-chart',
	'stop-circle-outline',
	'stop-circle',
	'stop-outline',
	'stop',
	'stopwatch-outline',
	'stopwatch',
	'storefront-outline',
	'storefront',
	'subway-outline',
	'subway',
	'sunny-outline',
	'sunny',
	'swap-horizontal-outline',
	'swap-horizontal',
	'swap-vertical-outline',
	'swap-vertical',
	'sync-circle-outline',
	'sync-circle',
	'sync-outline',
	'sync',
	'tablet-landscape-outline',
	'tablet-landscape',
	'tablet-portrait-outline',
	'tablet-portrait',
	'tennisball-outline',
	'tennisball',
	'terminal-outline',
	'terminal',
	'text-outline',
	'text',
	'thermometer-outline',
	'thermometer',
	'thumbs-down-outline',
	'thumbs-down',
	'thumbs-up-outline',
	'thumbs-up',
	'thunderstorm-outline',
	'thunderstorm',
	'time-outline',
	'time',
	'timer-outline',
	'timer',
	'today-outline',
	'today',
	'toggle-outline',
	'toggle',
	'trail-sign-outline',
	'trail-sign',
	'train-outline',
	'train',
	'transgender-outline',
	'transgender',
	'trash-bin-outline',
	'trash-bin',
	'trash-outline',
	'trash',
	'trending-down-outline',
	'trending-down',
	'trending-up-outline',
	'trending-up',
	'triangle-outline',
	'triangle',
	'trophy-outline',
	'trophy',
	'tv-outline',
	'tv',
	'umbrella-outline',
	'umbrella',
	'videocam-off-outline',
	'videocam-off',
	'videocam-outline',
	'videocam',
	'volume-high-outline',
	'volume-high',
	'volume-low-outline',
	'volume-low',
	'volume-medium-outline',
	'volume-medium',
	'volume-mute-outline',
	'volume-mute',
	'volume-off-outline',
	'volume-off',
	'walk-outline',
	'walk',
	'wallet-outline',
	'wallet',
	'warning-outline',
	'warning',
	'watch-outline',
	'watch',
	'water-outline',
	'water',
	'wifi-outline',
	'wifi',
	'wine-outline',
	'wine',
	'woman-outline',
	'woman',
	'world-outline',
	'world',
	'wrench-outline',
	'wrench',
]

// Цвета для категорий (30+ цветов)
const CATEGORY_COLORS = [
	'#FF6B6B',
	'#4ECDC4',
	'#FFD166',
	'#06D6A0',
	'#118AB2',
	'#073B4C',
	'#EF476F',
	'#FFD166',
	'#06D6A0',
	'#118AB2',
	'#073B4C',
	'#7209B7',
	'#3A86FF',
	'#FB5607',
	'#8338EC',
	'#FF006E',
	'#FFBE0B',
	'#3A86FF',
	'#FF5D8F',
	'#00BBF9',
	'#00F5D4',
	'#FF97B7',
	'#C8B6FF',
	'#BDB2FF',
	'#A0C4FF',
	'#FFC6FF',
	'#9BF6FF',
	'#CAFFBF',
	'#FDFFB6',
	'#FFD6A5',
	'#BDB2FF',
	'#FFC6FF',
	'#A0C4FF',
	'#FFADAD',
	'#FFD6A5',
	'#FDFFB6',
	'#CAFFBF',
	'#9BF6FF',
	'#A0C4FF',
	'#BDB2FF',
	'#C8B6FF',
	'#E0C3FC',
]

// Дефолтные категории
const DEFAULT_CATEGORIES: Category[] = [
	{
		id: 'work',
		name: 'Работа',
		icon: 'briefcase-outline',
		color: '#4A90E2',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	{
		id: 'personal',
		name: 'Личное',
		icon: 'person-outline',
		color: '#7ED321',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	{
		id: 'health',
		name: 'Здоровье',
		icon: 'heart-outline',
		color: '#E24A4A',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	{
		id: 'shopping',
		name: 'Покупки',
		icon: 'cart-outline',
		color: '#F5A623',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	{
		id: 'home',
		name: 'Дом',
		icon: 'home-outline',
		color: '#9013FE',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	{
		id: 'other',
		name: 'Другое',
		icon: 'ellipsis-horizontal',
		color: '#8E8E93',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
]

const DAYS_OF_WEEK = [
	{ id: 'mon', label: 'Пн', fullLabel: 'Понедельник' },
	{ id: 'tue', label: 'Вт', fullLabel: 'Вторник' },
	{ id: 'wed', label: 'Ср', fullLabel: 'Среда' },
	{ id: 'thu', label: 'Чт', fullLabel: 'Четверг' },
	{ id: 'fri', label: 'Пт', fullLabel: 'Пятница' },
	{ id: 'sat', label: 'Сб', fullLabel: 'Суббота' },
	{ id: 'sun', label: 'Вс', fullLabel: 'Воскресенье' },
]

type CreateTaskData = {
	title: string
	description: string
	voiceMessage: string
	startTime: Date
	endTime?: Date
	enableVoice: boolean
	categoryId: string
	repeatRule: RepeatRule
	hasEndTime: boolean
}

export const TaskCreateScreen = () => {
	const navigation = useNavigation()
	const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES)
	const [customCategories, setCustomCategories] = useState<Category[]>([])
	const [showCategoryModal, setShowCategoryModal] = useState(false)
	const [newCategoryName, setNewCategoryName] = useState('')
	const [selectedIcon, setSelectedIcon] = useState('star-outline')
	const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0])
	const [showIconPicker, setShowIconPicker] = useState(false)
	const [showColorPicker, setShowColorPicker] = useState(false)

	const [formData, setFormData] = useState<CreateTaskData>({
		title: '',
		description: '',
		voiceMessage: '',
		startTime: addHours(new Date(), 1),
		endTime: addHours(new Date(), 2),
		enableVoice: true,
		categoryId: 'personal',
		repeatRule: { type: 'none' },
		hasEndTime: true,
	})

	const [loading, setLoading] = useState(false)
	const [errors, setErrors] = useState<Record<string, string>>({})
	const [showStartDatePicker, setShowStartDatePicker] = useState(false)
	const [showStartTimePicker, setShowStartTimePicker] = useState(false)
	const [showEndTimePicker, setShowEndTimePicker] = useState(false)
	const [showEndDatePicker, setShowEndDatePicker] = useState(false)

	// Загружаем пользовательские категории
	useEffect(() => {
		loadCustomCategories()
	}, [])

	const loadCustomCategories = async () => {
		try {
			const customCats = await databaseService.getCustomCategories()
			setCustomCategories(customCats)
			setCategories([...DEFAULT_CATEGORIES, ...customCats])
		} catch (error) {
			console.error('Error loading categories:', error)
		}
	}

	const selectedCategory = categories.find(c => c.id === formData.categoryId)

	const quickTimes = [
		{ label: 'Через 15 мин', time: addMinutes(new Date(), 15) },
		{ label: 'Через 1 час', time: addHours(new Date(), 1) },
		{ label: 'Через 3 часа', time: addHours(new Date(), 3) },
		{
			label: 'Завтра утром',
			time: new Date(addDays(new Date(), 1).setHours(9, 0, 0, 0)),
		},
	]

	const validateForm = (): boolean => {
		const newErrors: Record<string, string> = {}

		if (!formData.title.trim()) {
			newErrors.title = 'Введите название задачи'
		}

		if (isBefore(formData.startTime, new Date())) {
			newErrors.startTime = 'Время начала должно быть в будущем'
		}

		if (
			formData.hasEndTime &&
			formData.endTime &&
			isBefore(formData.endTime, formData.startTime)
		) {
			newErrors.endTime = 'Время окончания должно быть после начала'
		}

		if (
			formData.repeatRule.type === 'custom' &&
			(!formData.repeatRule.daysOfWeek ||
				formData.repeatRule.daysOfWeek.length === 0)
		) {
			newErrors.repeatDays = 'Выберите хотя бы один день недели'
		}

		if (
			formData.repeatRule.endDate &&
			isBefore(formData.repeatRule.endDate, formData.startTime)
		) {
			newErrors.repeatEndDate =
				'Дата окончания повторений должна быть после начала'
		}

		setErrors(newErrors)
		return Object.keys(newErrors).length === 0
	}

	const handleCreateTask = async () => {
		if (!validateForm()) return

		setLoading(true)

		try {
			const taskData: CreateTaskDTO = {
				title: formData.title.trim(),
				description: formData.description.trim() || undefined,
				voiceMessage: formData.enableVoice
					? formData.voiceMessage.trim() || formData.title.trim()
					: undefined,
				startTime: formData.startTime,
				endTime: formData.hasEndTime ? formData.endTime : undefined,
				categoryId: formData.categoryId,
				repeatRule:
					formData.repeatRule.type !== 'none' ? formData.repeatRule : undefined,
			}

			const task = await databaseService.createTask(taskData)

			Alert.alert(
				'Задача создана!',
				`Напоминание на ${format(formData.startTime, 'HH:mm, d MMMM', {
					locale: ru,
				})}`,
				[
					{ text: 'ОК', onPress: () => navigation.goBack() },
					{ text: 'Создать ещё', style: 'cancel' },
				]
			)

			// Сброс формы
			setFormData({
				...formData,
				title: '',
				description: '',
				voiceMessage: '',
				startTime: addHours(new Date(), 1),
				endTime: addHours(new Date(), 2),
			})
		} catch (error) {
			console.error('Error creating task:', error)
			Alert.alert('Ошибка', 'Не удалось создать задачу')
		} finally {
			setLoading(false)
		}
	}

	const handleCreateCategory = async () => {
		if (!newCategoryName.trim()) {
			Alert.alert('Ошибка', 'Введите название категории')
			return
		}

		try {
			const newCategory: Omit<Category, 'createdAt' | 'updatedAt'> = {
				id: `custom_${Date.now()}`,
				name: newCategoryName.trim(),
				icon: selectedIcon,
				color: selectedColor,
				isCustom: true,
			}

			const savedCategory = await databaseService.saveCustomCategory(
				newCategory
			)

			setCustomCategories(prev => [...prev, savedCategory])
			setCategories(prev => [...prev, savedCategory])
			setFormData(prev => ({ ...prev, categoryId: savedCategory.id }))

			setNewCategoryName('')
			setShowCategoryModal(false)

			Alert.alert('Успех', 'Категория создана')
		} catch (error) {
			console.error('Error creating category:', error)
			Alert.alert('Ошибка', 'Не удалось создать категорию')
		}
	}

	const updateField = <K extends keyof CreateTaskData>(
		field: K,
		value: CreateTaskData[K]
	) => {
		setFormData(prev => ({ ...prev, [field]: value }))
		if (errors[field]) {
			setErrors(prev => ({ ...prev, [field]: '' }))
		}
	}

	const updateRepeatRule = (field: keyof RepeatRule, value: any) => {
		setFormData(prev => ({
			...prev,
			repeatRule: {
				...prev.repeatRule,
				[field]: value,
			},
		}))
	}

	const toggleDayOfWeek = (day: DayOfWeek) => {
		const currentDays = formData.repeatRule.daysOfWeek || []
		const newDays = currentDays.includes(day)
			? currentDays.filter(d => d !== day)
			: [...currentDays, day]

		updateRepeatRule('daysOfWeek', newDays)
	}

	const handleTimeChange = (
		type: 'start' | 'end',
		field: 'date' | 'time',
		date?: Date
	) => {
		if (!date) return

		const fieldName = type === 'start' ? 'startTime' : 'endTime'
		const currentDate = formData[fieldName]!

		if (field === 'date') {
			const newDate = new Date(
				date.getFullYear(),
				date.getMonth(),
				date.getDate(),
				currentDate.getHours(),
				currentDate.getMinutes()
			)
			updateField(fieldName, newDate)
		} else {
			const newDate = new Date(
				currentDate.getFullYear(),
				currentDate.getMonth(),
				currentDate.getDate(),
				date.getHours(),
				date.getMinutes()
			)
			updateField(fieldName, newDate)
		}
	}

	const renderCategoryModal = () => (
		<Portal>
			<Modal
				visible={showCategoryModal}
				onDismiss={() => setShowCategoryModal(false)}
			>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => setShowCategoryModal(false)} />
					<Appbar.Content title='Новая категория' />
				</Appbar.Header>

				<ScrollView style={styles.modalContent}>
					<TextInput
						label='Название категории'
						value={newCategoryName}
						onChangeText={setNewCategoryName}
						style={styles.modalInput}
						mode='outlined'
					/>

					<View style={styles.iconColorSection}>
						<Button
							mode='outlined'
							onPress={() => setShowIconPicker(true)}
							style={styles.iconColorButton}
							icon={() => (
								<Ionicons name={selectedIcon} size={24} color={selectedColor} />
							)}
						>
							Выбрать иконку
						</Button>

						<Button
							mode='outlined'
							onPress={() => setShowColorPicker(true)}
							style={styles.iconColorButton}
						>
							<View
								style={[
									styles.colorPreview,
									{ backgroundColor: selectedColor },
								]}
							/>
							<Text style={{ marginLeft: 8 }}>Выбрать цвет</Text>
						</Button>
					</View>

					<View style={styles.previewSection}>
						<Text style={styles.previewLabel}>Предпросмотр:</Text>
						<View
							style={[
								styles.categoryPreview,
								{ backgroundColor: selectedColor + '20' },
							]}
						>
							<Ionicons name={selectedIcon} size={24} color={selectedColor} />
							<Text
								style={[styles.categoryPreviewText, { color: selectedColor }]}
							>
								{newCategoryName || 'Новая категория'}
							</Text>
						</View>
					</View>

					<Button
						mode='contained'
						onPress={handleCreateCategory}
						disabled={!newCategoryName.trim()}
						style={styles.createCategoryButton}
					>
						Создать категорию
					</Button>
				</ScrollView>
			</Modal>

			{/* Модальное окно выбора иконки */}
			{showIconPicker && (
				<Modal
					visible={showIconPicker}
					onDismiss={() => setShowIconPicker(false)}
				>
					<Appbar.Header>
						<Appbar.BackAction onPress={() => setShowIconPicker(false)} />
						<Appbar.Content title='Выберите иконку' />
					</Appbar.Header>
					<FlatList
						data={ICONS}
						numColumns={6}
						keyExtractor={item => item}
						renderItem={({ item }) => (
							<TouchableOpacity
								style={[
									styles.iconItem,
									selectedIcon === item && styles.selectedIconItem,
								]}
								onPress={() => {
									setSelectedIcon(item)
									setShowIconPicker(false)
								}}
							>
								<Ionicons name={item} size={24} color={selectedColor} />
							</TouchableOpacity>
						)}
					/>
				</Modal>
			)}

			{/* Модальное окно выбора цвета */}
			{showColorPicker && (
				<Modal
					visible={showColorPicker}
					onDismiss={() => setShowColorPicker(false)}
				>
					<Appbar.Header>
						<Appbar.BackAction onPress={() => setShowColorPicker(false)} />
						<Appbar.Content title='Выберите цвет' />
					</Appbar.Header>
					<FlatList
						data={CATEGORY_COLORS}
						numColumns={6}
						keyExtractor={item => item}
						renderItem={({ item }) => (
							<TouchableOpacity
								style={[
									styles.colorItem,
									{ backgroundColor: item },
									selectedColor === item && styles.selectedColorItem,
								]}
								onPress={() => {
									setSelectedColor(item)
									setShowColorPicker(false)
								}}
							/>
						)}
					/>
				</Modal>
			)}
		</Portal>
	)

	return (
		<SafeAreaView style={styles.container}>
			<Appbar.Header style={styles.header}>
				<Appbar.BackAction onPress={() => navigation.goBack()} />
				<Appbar.Content title='Новая задача' />
				<Appbar.Action
					icon='check'
					onPress={handleCreateTask}
					disabled={loading || !formData.title.trim()}
				/>
			</Appbar.Header>

			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				style={{ flex: 1 }}
			>
				<ScrollView
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}
				>
					{/* Категория */}
					<View style={styles.section}>
						<View style={styles.sectionHeader}>
							<Text style={styles.label}>Категория</Text>
							<Button
								mode='text'
								icon='plus'
								onPress={() => setShowCategoryModal(true)}
								compact
							>
								Создать
							</Button>
						</View>

						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							style={styles.categoriesScroll}
						>
							{categories.map(cat => (
								<Chip
									key={cat.id}
									mode={formData.categoryId === cat.id ? 'flat' : 'outlined'}
									selected={formData.categoryId === cat.id}
									onPress={() => updateField('categoryId', cat.id)}
									style={[
										styles.categoryChip,
										formData.categoryId === cat.id && {
											backgroundColor: cat.color + '20',
										},
									]}
									textStyle={{
										color:
											formData.categoryId === cat.id
												? cat.color
												: colors.text.primary,
									}}
									icon={() => (
										<Ionicons
											name={cat.icon as any}
											size={18}
											color={
												formData.categoryId === cat.id
													? cat.color
													: colors.text.secondary
											}
										/>
									)}
								>
									{cat.name}
								</Chip>
							))}
						</ScrollView>
					</View>

					<Divider style={styles.divider} />

					{/* Название */}
					<View style={styles.section}>
						<Text style={styles.label}>Название задачи</Text>
						<TextInput
							value={formData.title}
							onChangeText={text => updateField('title', text)}
							placeholder='Например: Позвонить маме'
							mode='outlined'
							error={!!errors.title}
							autoFocus
							outlineStyle={{ borderRadius: 12 }}
						/>
						<HelperText type='error' visible={!!errors.title}>
							{errors.title}
						</HelperText>
					</View>

					{/* Описание */}
					<View style={styles.section}>
						<Text style={styles.label}>Описание (необязательно)</Text>
						<TextInput
							value={formData.description}
							onChangeText={text => updateField('description', text)}
							placeholder='Добавьте детали...'
							mode='outlined'
							multiline
							numberOfLines={3}
							outlineStyle={{ borderRadius: 12 }}
						/>
					</View>

					{/* Время начала */}
					<View style={styles.section}>
						<Text style={styles.label}>Время начала</Text>

						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							style={styles.quickTimes}
						>
							{quickTimes.map((item, i) => (
								<Chip
									key={i}
									mode='outlined'
									selected={
										Math.abs(
											formData.startTime.getTime() - item.time.getTime()
										) < 60000
									}
									onPress={() => updateField('startTime', new Date(item.time))}
									style={styles.quickChip}
								>
									{item.label}
								</Chip>
							))}
						</ScrollView>

						<View style={styles.timeButtons}>
							<Button
								mode='outlined'
								icon='calendar'
								onPress={() => setShowStartDatePicker(true)}
								contentStyle={styles.timeButtonContent}
								style={styles.timeButton}
							>
								{format(formData.startTime, 'd MMMM yyyy', { locale: ru })}
							</Button>

							<Button
								mode='outlined'
								icon='clock-outline'
								onPress={() => setShowStartTimePicker(true)}
								contentStyle={styles.timeButtonContent}
								style={styles.timeButton}
							>
								{format(formData.startTime, 'HH:mm')}
							</Button>
						</View>

						<HelperText type='error' visible={!!errors.startTime}>
							{errors.startTime}
						</HelperText>
					</View>

					{/* Время окончания */}
					<View style={styles.section}>
						<View style={styles.switchRow}>
							<View>
								<Text style={styles.label}>Время окончания</Text>
								<Text style={styles.subLabel}>
									Добавить конечное время задачи
								</Text>
							</View>
							<Switch
								value={formData.hasEndTime}
								onValueChange={v => updateField('hasEndTime', v)}
								color={selectedCategory?.color || colors.primary}
							/>
						</View>

						{formData.hasEndTime && (
							<>
								<View style={[styles.timeButtons, { marginTop: spacing.md }]}>
									<Button
										mode='outlined'
										icon='calendar'
										onPress={() => setShowEndDatePicker(true)}
										contentStyle={styles.timeButtonContent}
										style={styles.timeButton}
										disabled={!formData.endTime}
									>
										{formData.endTime
											? format(formData.endTime, 'd MMMM yyyy', { locale: ru })
											: 'Выберите дату'}
									</Button>

									<Button
										mode='outlined'
										icon='clock-outline'
										onPress={() => setShowEndTimePicker(true)}
										contentStyle={styles.timeButtonContent}
										style={styles.timeButton}
										disabled={!formData.endTime}
									>
										{formData.endTime
											? format(formData.endTime, 'HH:mm')
											: 'Выберите время'}
									</Button>
								</View>

								<HelperText type='error' visible={!!errors.endTime}>
									{errors.endTime}
								</HelperText>
							</>
						)}
					</View>

					{/* Повторение */}
					<View style={styles.section}>
						<Text style={styles.label}>Повторение</Text>

						<RadioButton.Group
							onValueChange={value => updateRepeatRule('type', value)}
							value={formData.repeatRule.type}
						>
							<View style={styles.radioOption}>
								<RadioButton value='none' />
								<Text style={styles.radioLabel}>Не повторять</Text>
							</View>

							<View style={styles.radioOption}>
								<RadioButton value='daily' />
								<Text style={styles.radioLabel}>Ежедневно</Text>
							</View>

							<View style={styles.radioOption}>
								<RadioButton value='weekly' />
								<Text style={styles.radioLabel}>По дням недели</Text>
							</View>

							<View style={styles.radioOption}>
								<RadioButton value='custom' />
								<Text style={styles.radioLabel}>Выбрать дни</Text>
							</View>
						</RadioButton.Group>

						{(formData.repeatRule.type === 'weekly' ||
							formData.repeatRule.type === 'custom') && (
							<>
								<Text
									style={[
										styles.label,
										{ marginTop: spacing.md, marginBottom: spacing.sm },
									]}
								>
									Дни недели
								</Text>
								<View style={styles.daysContainer}>
									{DAYS_OF_WEEK.map(day => (
										<TouchableOpacity
											key={day.id}
											style={[
												styles.dayButton,
												formData.repeatRule.daysOfWeek?.includes(
													day.id as DayOfWeek
												) && {
													backgroundColor: selectedCategory?.color,
												},
											]}
											onPress={() => toggleDayOfWeek(day.id as DayOfWeek)}
										>
											<Text
												style={[
													styles.dayButtonText,
													formData.repeatRule.daysOfWeek?.includes(
														day.id as DayOfWeek
													) && {
														color: colors.text.inverse,
													},
												]}
											>
												{day.label}
											</Text>
										</TouchableOpacity>
									))}
								</View>
								<HelperText type='error' visible={!!errors.repeatDays}>
									{errors.repeatDays}
								</HelperText>

								<Text style={[styles.label, { marginTop: spacing.md }]}>
									Завершить повторение
								</Text>
								<View style={styles.endRepeatContainer}>
									<RadioButton.Group
										onValueChange={value => {
											if (value === 'date') {
												updateRepeatRule(
													'endDate',
													addDays(formData.startTime, 7)
												)
												updateRepeatRule('occurrences', undefined)
											} else {
												updateRepeatRule('occurrences', 5)
												updateRepeatRule('endDate', undefined)
											}
										}}
										value={
											formData.repeatRule.endDate
												? 'date'
												: formData.repeatRule.occurrences
												? 'count'
												: 'never'
										}
									>
										<View style={styles.radioOption}>
											<RadioButton value='never' />
											<Text style={styles.radioLabel}>Никогда</Text>
										</View>

										<View style={styles.radioOption}>
											<RadioButton value='date' />
											<Text style={styles.radioLabel}>До даты</Text>
											{formData.repeatRule.endDate && (
												<Button
													mode='text'
													onPress={() => setShowEndDatePicker(true)}
													style={{ marginLeft: spacing.sm }}
												>
													{format(formData.repeatRule.endDate, 'dd.MM.yyyy')}
												</Button>
											)}
										</View>

										<View style={styles.radioOption}>
											<RadioButton value='count' />
											<Text style={styles.radioLabel}>
												После {formData.repeatRule.occurrences || 5} повторений
											</Text>
										</View>
									</RadioButton.Group>
								</View>
							</>
						)}
					</View>

					{/* Голосовое напоминание */}
					<View style={styles.section}>
						<View style={styles.switchRow}>
							<View>
								<Text style={styles.label}>Голосовое напоминание</Text>
								<Text style={styles.subLabel}>
									Приложение произнесёт текст вслух
								</Text>
							</View>
							<Switch
								value={formData.enableVoice}
								onValueChange={v => updateField('enableVoice', v)}
								color={selectedCategory?.color || colors.primary}
							/>
						</View>

						{formData.enableVoice && (
							<TextInput
								value={formData.voiceMessage}
								onChangeText={text => updateField('voiceMessage', text)}
								placeholder={`По умолчанию: "${
									formData.title || 'ваше название'
								}"`}
								mode='outlined'
								multiline
								numberOfLines={2}
								style={{ marginTop: spacing.md }}
								outlineStyle={{ borderRadius: 12 }}
							/>
						)}

						{formData.enableVoice &&
							(formData.voiceMessage || formData.title) && (
								<Button
									mode='text'
									icon='volume-high'
									onPress={() =>
										notificationService.speak(
											formData.voiceMessage || formData.title
										)
									}
									style={styles.previewButton}
									labelStyle={{ color: selectedCategory?.color }}
								>
									Прослушать
								</Button>
							)}
					</View>

					{/* Пикеры */}
					{showStartDatePicker && (
						<DateTimePicker
							value={formData.startTime}
							mode='date'
							minimumDate={new Date()}
							onChange={(_, date) => handleTimeChange('start', 'date', date)}
						/>
					)}
					{showStartTimePicker && (
						<DateTimePicker
							value={formData.startTime}
							mode='time'
							onChange={(_, date) => handleTimeChange('start', 'time', date)}
						/>
					)}
					{showEndDatePicker && (
						<DateTimePicker
							value={formData.endTime || formData.startTime}
							mode='date'
							minimumDate={formData.startTime}
							onChange={(_, date) => handleTimeChange('end', 'date', date)}
						/>
					)}
					{showEndTimePicker && (
						<DateTimePicker
							value={formData.endTime || formData.startTime}
							mode='time'
							onChange={(_, date) => handleTimeChange('end', 'time', date)}
						/>
					)}
				</ScrollView>

				{/* Фиксированная кнопка */}
				<View
					style={[
						styles.footer,
						{ backgroundColor: selectedCategory?.color + '15' },
					]}
				>
					<Button
						mode='contained'
						onPress={handleCreateTask}
						loading={loading}
						disabled={loading || !formData.title.trim()}
						contentStyle={styles.createButtonContent}
						style={styles.createButton}
						icon='bell-plus'
					>
						Создать напоминание
					</Button>
				</View>
			</KeyboardAvoidingView>

			{renderCategoryModal()}
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: colors.background.primary },
	header: { backgroundColor: colors.background.primary },
	content: { padding: spacing.lg, paddingBottom: spacing.xl },
	section: { marginBottom: spacing.xl },
	sectionHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: spacing.sm,
	},
	label: {
		fontSize: 16,
		fontWeight: '600',
		color: colors.text.primary,
		marginBottom: spacing.sm,
	},
	subLabel: { fontSize: 14, color: colors.text.secondary },
	divider: { marginVertical: spacing.md },

	categoriesScroll: { marginTop: spacing.sm },
	categoryChip: {
		marginRight: spacing.sm,
		borderRadius: 20,
	},

	quickTimes: { marginTop: spacing.sm, marginBottom: spacing.lg },
	quickChip: { marginRight: spacing.sm },

	timeButtons: { flexDirection: 'row', gap: spacing.md },
	timeButton: { flex: 1, borderRadius: 12 },
	timeButtonContent: { height: 56, justifyContent: 'center' },

	switchRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},

	previewButton: { alignSelf: 'flex-start', marginTop: spacing.md },

	radioOption: {
		flexDirection: 'row',
		alignItems: 'center',
		marginVertical: spacing.xs,
	},
	radioLabel: {
		marginLeft: spacing.sm,
		fontSize: 16,
		color: colors.text.primary,
	},

	daysContainer: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginTop: spacing.sm,
	},
	dayButton: {
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: colors.background.secondary,
		borderWidth: 1,
		borderColor: colors.border,
	},
	dayButtonText: {
		fontSize: 14,
		fontWeight: '600',
		color: colors.text.primary,
	},

	endRepeatContainer: {
		marginTop: spacing.md,
	},

	footer: {
		padding: spacing.lg,
		paddingTop: spacing.md,
		borderTopWidth: 1,
		borderTopColor: colors.border,
	},
	createButton: { borderRadius: 16 },
	createButtonContent: { height: 56 },

	// Модальные окна
	modalContainer: {
		backgroundColor: colors.background.primary,
		margin: spacing.lg,
		borderRadius: 16,
		maxHeight: '80%',
	},
	modalContent: {
		padding: spacing.lg,
	},
	modalInput: {
		marginBottom: spacing.lg,
	},
	iconColorSection: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginBottom: spacing.lg,
	},
	iconColorButton: {
		flex: 1,
		marginHorizontal: spacing.xs,
	},
	colorPreview: {
		width: 24,
		height: 24,
		borderRadius: 12,
	},
	previewSection: {
		marginBottom: spacing.lg,
	},
	previewLabel: {
		fontSize: 14,
		color: colors.text.secondary,
		marginBottom: spacing.sm,
	},
	categoryPreview: {
		flexDirection: 'row',
		alignItems: 'center',
		padding: spacing.md,
		borderRadius: 12,
	},
	categoryPreviewText: {
		marginLeft: spacing.md,
		fontSize: 16,
		fontWeight: '600',
	},
	createCategoryButton: {
		marginTop: spacing.md,
	},
	pickerModal: {
		backgroundColor: colors.background.primary,
		margin: spacing.lg,
		borderRadius: 16,
		maxHeight: '80%',
	},
	iconItem: {
		width: 50,
		height: 50,
		justifyContent: 'center',
		alignItems: 'center',
		margin: 4,
		borderRadius: 8,
	},
	selectedIconItem: {
		backgroundColor: colors.background.primary,
	},
	colorItem: {
		width: 40,
		height: 40,
		borderRadius: 20,
		margin: 8,
	},
	selectedColorItem: {
		borderWidth: 3,
		borderColor: colors.primary,
	},
})
