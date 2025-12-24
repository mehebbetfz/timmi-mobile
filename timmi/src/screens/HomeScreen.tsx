import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import {
	addDays,
	addHours,
	format,
	isToday,
	isTomorrow,
	isYesterday,
	subDays,
} from 'date-fns'
import { ru } from 'date-fns/locale'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
	Dimensions,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from 'react-native'
import { Button, FAB, Text } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'

import { databaseService } from '@core/database/DatabaseService'
import { Category, Task } from '@core/database/models/Task'
import { colors, spacing } from '@core/theme'
import { TaskCard } from '@features/tasks/components/TaskCard'

const { height: SCREEN_HEIGHT } = Dimensions.get('window')

// Высота одного часа
const HOUR_HEIGHT = 80
// Общая высота дня
const TOTAL_HEIGHT = 24 * HOUR_HEIGHT

type RootStackParamList = {
	Home: undefined
	TaskCreate: undefined
	TaskDetail: { taskId: number }
	Settings: undefined
}

type HomeScreenNavigationProp = NativeStackNavigationProp<
	RootStackParamList,
	'Home'
>

export const HomeScreen = () => {
	const navigation = useNavigation<HomeScreenNavigationProp>()
	const scrollViewRef = useRef<ScrollView>(null)

	const [selectedDate, setSelectedDate] = useState<Date>(new Date())
	const [tasks, setTasks] = useState<Task[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
	const [loading, setLoading] = useState(true)

	const loadTasks = useCallback(async () => {
		try {
			const startOfDay = new Date(selectedDate)
			startOfDay.setHours(0, 0, 0, 0)

			const endOfDay = new Date(selectedDate)
			endOfDay.setHours(23, 59, 59, 999)

			// Загружаем задачи для выбранного дня
			const dailyTasks = await databaseService.getTasks({
				fromDate: startOfDay,
				toDate: endOfDay,
			})

			setTasks(dailyTasks)

			// Загружаем категории для отображения в карточках
			const allCategories = await databaseService.getCategories()
			setCategories(allCategories)

			filterAndSortTasks(dailyTasks)
		} catch (error) {
			console.error('Error loading tasks:', error)
		} finally {
			setLoading(false)
		}
	}, [selectedDate])

	useEffect(() => {
		loadTasks()
	}, [loadTasks])

	// Автопрокрутка к текущему времени
	useEffect(() => {
		if (!loading && isToday(selectedDate)) {
			const now = new Date()
			const offset =
				(now.getHours() + now.getMinutes() / 60) * HOUR_HEIGHT -
				SCREEN_HEIGHT / 3
			setTimeout(() => {
				scrollViewRef.current?.scrollTo({
					y: Math.max(0, offset),
					animated: true,
				})
			}, 100)
		}
	}, [loading, selectedDate])

	const filterAndSortTasks = (taskList: Task[]) => {
		const filtered = taskList
			.filter(task => {
				const taskDate = new Date(task.startTime)
				return taskDate.toDateString() === selectedDate.toDateString()
			})
			.sort((a, b) => a.startTime.getTime() - b.startTime.getTime())

		setFilteredTasks(filtered)
	}

	const getCategoryForTask = (task: Task): Category | undefined => {
		return categories.find(c => c.id === task.categoryId)
	}

	const goToPreviousDay = () => setSelectedDate(subDays(selectedDate, 1))
	const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1))
	const goToToday = () => setSelectedDate(new Date())

	const getFormattedDate = (date: Date) => {
		if (isToday(date)) return 'Сегодня'
		if (isTomorrow(date)) return 'Завтра'
		if (isYesterday(date)) return 'Вчера'
		return format(date, 'EEEE, d MMMM', { locale: ru })
	}

	const getShortDate = (date: Date) => format(date, 'd MMM', { locale: ru })

	const handleToggleComplete = async (taskId: number, isCompleted: boolean) => {
		await databaseService.updateTask(taskId, { isCompleted })
		loadTasks()
	}

	const handleDeleteTask = async (taskId: number) => {
		await databaseService.deleteTask(taskId)
		loadTasks()
	}

	const handleSnoozeTask = async (taskId: number) => {
		try {
			// Откладываем задачу на 15 минут
			const task = tasks.find(t => t.id === taskId)
			if (task) {
				const newStartTime = new Date(task.startTime.getTime() + 15 * 60 * 1000)
				await databaseService.updateTask(taskId, { startTime: newStartTime })
				loadTasks()
			}
		} catch (error) {
			console.error('Error snoozing task:', error)
		}
	}

	// Позиция задачи по времени начала
	const getTaskTopPosition = (task: Task) => {
		const startTime = new Date(task.startTime)
		const hour = startTime.getHours()
		const minutes = startTime.getMinutes()
		return (hour + minutes / 60) * HOUR_HEIGHT
	}

	// Высота задачи в зависимости от длительности
	const getTaskHeight = (task: Task) => {
		const endTime = task.endTime || addHours(task.startTime, 1)
		const durationHours =
			(endTime.getTime() - task.startTime.getTime()) / (1000 * 60 * 60)
		// Минимальная высота - 1 час, максимальная - 8 часов для отображения
		return Math.max(
			HOUR_HEIGHT,
			Math.min(durationHours * HOUR_HEIGHT, HOUR_HEIGHT * 8)
		)
	}

	// Форматирование времени для отображения
	const formatTime = (date: Date) => {
		return format(date, 'HH:mm')
	}

	// Отображение времени начала и окончания
	const renderTimeRange = (task: Task) => {
		const startTime = formatTime(task.startTime)
		const endTime = task.endTime ? formatTime(task.endTime) : null

		if (endTime) {
			return `${startTime} - ${endTime}`
		}
		return startTime
	}

	return (
		<SafeAreaView style={styles.container}>
			{/* Навигация по дням */}

			<Button
				icon='cog'
				mode='contained'
				onPress={() => navigation.navigate('Settings')}
			>
				Настройки
			</Button>

			<View style={styles.dateNavigator}>
				<TouchableOpacity style={styles.navButton} onPress={goToPreviousDay}>
					<Ionicons name='chevron-back' size={24} color={colors.primary} />
					<Text style={styles.navButtonText}>
						{getShortDate(subDays(selectedDate, 1))}
					</Text>
				</TouchableOpacity>

				<TouchableOpacity style={styles.currentDate} onPress={goToToday}>
					<Text style={styles.currentDateText}>
						{getFormattedDate(selectedDate)}
					</Text>
					<Text style={styles.currentDateSubtext}>
						{format(selectedDate, 'd MMMM yyyy', { locale: ru })}
					</Text>
				</TouchableOpacity>

				<TouchableOpacity style={styles.navButton} onPress={goToNextDay}>
					<Text style={styles.navButtonText}>
						{getShortDate(addDays(selectedDate, 1))}
					</Text>
					<Ionicons name='chevron-forward' size={24} color={colors.primary} />
				</TouchableOpacity>
			</View>

			{/* Скролл по дню */}
			<ScrollView
				ref={scrollViewRef}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ minHeight: TOTAL_HEIGHT }}
				style={styles.scrollView}
			>
				<View style={styles.dayContainer}>
					{/* Временные метки */}
					<View style={styles.timeLabels}>
						{Array.from({ length: 24 }, (_, i) => (
							<View key={i} style={[styles.hourRow, { height: HOUR_HEIGHT }]}>
								<Text style={styles.hourLabel}>
									{i.toString().padStart(2, '0')}:00
								</Text>
								<View style={styles.hourLine} />
							</View>
						))}
					</View>

					{/* Задачи */}
					<View style={styles.tasksOverlay}>
						{filteredTasks.map(task => {
							const top = getTaskTopPosition(task)
							const height = getTaskHeight(task)
							const category = getCategoryForTask(task)

							return (
								<View
									key={task.id}
									style={[
										styles.taskContainer,
										{ top, height },
										task.isCompleted && styles.completedTaskContainer,
									]}
								>
									{/* Время задачи (только если задача короткая) */}
									{height <= HOUR_HEIGHT * 1.5 && (
										<Text style={styles.taskTimeLabel}>
											{renderTimeRange(task)}
										</Text>
									)}

									{/* Карточка задачи */}
									<TaskCard
										task={task}
										category={category}
										onPress={() =>
											navigation.navigate('TaskDetail', { taskId: task.id })
										}
										onToggleComplete={completed =>
											handleToggleComplete(task.id, completed)
										}
										onDelete={() => handleDeleteTask(task.id)}
										onSnooze={() => handleSnoozeTask(task.id)}
										compact
									/>

									{/* Длительная задача - время начала и окончания */}
									{height > HOUR_HEIGHT * 1.5 && (
										<View style={styles.longTaskTimes}>
											<Text style={styles.longTaskStartTime}>
												{formatTime(task.startTime)}
											</Text>
											<View style={styles.timeLine} />
											<Text style={styles.longTaskEndTime}>
												{task.endTime ? formatTime(task.endTime) : ''}
											</Text>
										</View>
									)}
								</View>
							)
						})}
					</View>

					{/* Пустое состояние */}
					{filteredTasks.length === 0 && !loading && (
						<View style={styles.emptyContainer}>
							<Ionicons
								name='calendar-outline'
								size={80}
								color={colors.text.secondary}
							/>
							<Text style={styles.emptyTitle}>Нет задач на этот день</Text>
							<Text style={styles.emptySubtitle}>
								{isToday(selectedDate)
									? 'Добавьте новую задачу!'
									: `На ${getShortDate(selectedDate)} ничего не запланировано`}
							</Text>
						</View>
					)}
				</View>
			</ScrollView>

			{/* FAB */}
			<FAB
				style={styles.fab}
				icon='plus'
				color={colors.text.inverse}
				onPress={() => navigation.navigate('TaskCreate')}
			/>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background.primary,
	},
	scrollView: {
		flex: 1,
	},

	dateNavigator: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.md,
		borderBottomWidth: 1,
		borderBottomColor: colors.border,
		backgroundColor: colors.background.primary,
	},
	navButton: {
		flexDirection: 'row',
		alignItems: 'center',
		padding: spacing.sm,
		minWidth: 80,
	},
	navButtonText: {
		fontSize: 14,
		color: colors.text.secondary,
		marginHorizontal: spacing.xs,
	},
	currentDate: {
		alignItems: 'center',
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.lg,
		backgroundColor: colors.background.secondary,
		borderRadius: 20,
		minWidth: 140,
	},
	currentDateText: {
		fontSize: 16,
		fontWeight: '600',
		color: colors.text.primary,
		textAlign: 'center',
	},
	currentDateSubtext: {
		fontSize: 12,
		color: colors.text.secondary,
		marginTop: 2,
		textAlign: 'center',
	},

	dayContainer: {
		flexDirection: 'row',
		minHeight: TOTAL_HEIGHT,
		position: 'relative',
	},

	// Временные метки
	timeLabels: {
		width: 60,
		paddingTop: spacing.md,
		paddingRight: spacing.sm,
		backgroundColor: colors.background.primary,
	},
	hourRow: {
		justifyContent: 'center',
		alignItems: 'flex-end',
		paddingRight: spacing.sm,
	},
	hourLabel: {
		fontSize: 12,
		color: colors.text.tertiary,
		fontWeight: '500',
	},
	hourLine: {
		position: 'absolute',
		left: 0,
		right: 0,
		bottom: 0,
		height: 1,
		backgroundColor: `${colors.border}80`,
	},

	// Контейнер для задач
	tasksOverlay: {
		flex: 1,
		position: 'relative',
		paddingTop: spacing.md,
		paddingRight: spacing.md,
	},

	// Контейнер отдельной задачи
	taskContainer: {
		position: 'absolute',
		left: 0,
		right: spacing.md,
		marginBottom: spacing.xs,
		zIndex: 5,
	},
	completedTaskContainer: {
		opacity: 0.7,
	},

	// Время для коротких задач
	taskTimeLabel: {
		position: 'absolute',
		top: -20,
		left: 12,
		fontSize: 12,
		fontWeight: '600',
		color: colors.text.secondary,
		backgroundColor: colors.background.primary,
		paddingHorizontal: 6,
		paddingVertical: 2,
		borderRadius: 8,
		zIndex: 10,
	},

	// Время для длительных задач
	longTaskTimes: {
		position: 'absolute',
		left: 12,
		right: 12,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	longTaskStartTime: {
		fontSize: 12,
		fontWeight: '600',
		color: colors.text.secondary,
		backgroundColor: colors.background.primary,
		paddingHorizontal: 6,
		paddingVertical: 2,
		borderRadius: 8,
	},
	longTaskEndTime: {
		fontSize: 12,
		fontWeight: '600',
		color: colors.text.secondary,
		backgroundColor: colors.background.primary,
		paddingHorizontal: 6,
		paddingVertical: 2,
		borderRadius: 8,
	},
	timeLine: {
		flex: 1,
		height: 2,
		backgroundColor: colors.border,
		marginHorizontal: spacing.sm,
	},

	emptyContainer: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		justifyContent: 'center',
		alignItems: 'center',
		padding: spacing.xl,
		paddingLeft: 80, // Учитываем ширину временных меток
	},
	emptyTitle: {
		fontSize: 18,
		fontWeight: '600',
		color: colors.text.primary,
		marginTop: spacing.lg,
		textAlign: 'center',
	},
	emptySubtitle: {
		fontSize: 14,
		color: colors.text.secondary,
		textAlign: 'center',
		marginTop: spacing.sm,
	},

	fab: {
		position: 'absolute',
		margin: spacing.lg,
		right: 0,
		bottom: 0,
		backgroundColor: colors.primary,
	},
})
