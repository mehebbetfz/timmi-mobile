import {
	NavigationProp,
	RouteProp,
	useNavigation,
	useRoute,
} from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import { Alert, ScrollView, Share, StyleSheet, View } from 'react-native'
import {
	Appbar,
	Button,
	Card,
	Chip,
	Divider,
	IconButton,
	Menu,
	Text,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'

// Типы и сервисы
import { databaseService } from '@core/database/DatabaseService'
import { Task } from '@core/database/models/Task'
import { notificationService } from '@features/notifications/services/NotificationService'

// Тема
import { colors, spacing } from '@core/theme'
import { format, formatDistanceToNow, isPast, isToday } from 'date-fns'
import { ru } from 'date-fns/locale'

type RootStackParamList = {
	TaskDetail: { taskId: number }
	TaskEdit: { taskId: number }
	Home: undefined
}

type TaskDetailRouteProp = RouteProp<RootStackParamList, 'TaskDetail'>

const DAYS_OF_WEEK_RU = {
	mon: 'Пн',
	tue: 'Вт',
	wed: 'Ср',
	thu: 'Чт',
	fri: 'Пт',
	sat: 'Сб',
	sun: 'Вс',
}

export const TaskDetailScreen = () => {
	const navigation = useNavigation<NavigationProp<RootStackParamList>>()
	const route = useRoute<TaskDetailRouteProp>()
	const { taskId } = route.params

	const [task, setTask] = useState<Task | null>(null)
	const [category, setCategory] = useState<any>(null)
	const [loading, setLoading] = useState(true)
	const [menuVisible, setMenuVisible] = useState(false)

	// Загрузка задачи и категории
	useEffect(() => {
		loadTask()
	}, [taskId])

	const loadTask = async () => {
		try {
			const foundTask = await databaseService.getTaskById(taskId)
			if (foundTask) {
				setTask(foundTask)

				// Загружаем категорию
				const cat = await databaseService.getCategoryById(foundTask.categoryId)
				setCategory(cat)
			}
		} catch (error) {
			console.error('Error loading task:', error)
			Alert.alert('Ошибка', 'Не удалось загрузить задачу')
		} finally {
			setLoading(false)
		}
	}

	// Переключение статуса выполнения
	const handleToggleComplete = async () => {
		if (!task) return

		try {
			await databaseService.updateTask(task.id, {
				isCompleted: !task.isCompleted,
			})
			loadTask()
		} catch (error) {
			console.error('Error updating task:', error)
		}
	}

	// Удаление задачи
	const handleDelete = () => {
		Alert.alert('Удалить задачу?', 'Это действие нельзя отменить', [
			{ text: 'Отмена', style: 'cancel' },
			{
				text: 'Удалить',
				style: 'destructive',
				onPress: async () => {
					try {
						await databaseService.deleteTask(taskId)
						navigation.navigate('Home')
					} catch (error) {
						console.error('Error deleting task:', error)
						Alert.alert('Ошибка', 'Не удалось удалить задачу')
					}
				},
			},
		])
	}

	// Поделиться задачей
	const handleShare = async () => {
		if (!task) return

		try {
			const message = `Задача: ${task.title}\nВремя начала: ${format(
				task.startTime,
				'dd.MM.yyyy HH:mm'
			)}\n${
				task.endTime
					? `Время окончания: ${format(task.endTime, 'dd.MM.yyyy HH:mm')}\n`
					: ''
			}${task.description ? `Описание: ${task.description}` : ''}`

			await Share.share({
				message,
				title: 'Моя задача',
			})
		} catch (error) {
			console.error('Error sharing:', error)
		}
	}

	// Произнести голосовое сообщение
	const handleSpeak = () => {
		if (!task) return
		notificationService.speak(task.voiceMessage || task.title)
	}

	// Получение статуса задачи
	const getTaskStatus = () => {
		if (!task) return { text: '', color: colors.text.secondary }

		if (task.isCompleted) {
			return { text: 'Выполнена', color: colors.success }
		}

		if (isPast(task.startTime)) {
			return { text: 'Просрочена', color: colors.error }
		}

		if (isToday(task.startTime)) {
			return { text: 'Сегодня', color: colors.primary }
		}

		return { text: 'Запланирована', color: colors.text.secondary }
	}

	// Форматирование времени
	const getFormattedTime = () => {
		if (!task) return ''

		const now = new Date()
		const timeDiff = task.startTime.getTime() - now.getTime()

		if (timeDiff < 0) {
			return `Просрочено ${formatDistanceToNow(task.startTime, {
				addSuffix: true,
				locale: ru,
			})}`
		}

		if (timeDiff < 24 * 60 * 60 * 1000) {
			return `Через ${formatDistanceToNow(task.startTime, { locale: ru })}`
		}

		return format(task.startTime, 'dd MMMM yyyy, HH:mm', { locale: ru })
	}

	// Форматирование времени начала и окончания
	const getTimeRange = () => {
		if (!task) return ''

		const start = format(task.startTime, 'HH:mm')
		if (task.endTime) {
			const end = format(task.endTime, 'HH:mm')
			return `${start} - ${end}`
		}
		return start
	}

	// Форматирование дней недели для повторяющейся задачи
	const getRepeatDaysText = () => {
		if (!task?.repeatRule?.daysOfWeek?.length) return ''

		const days = task.repeatRule.daysOfWeek
			.map(day => DAYS_OF_WEEK_RU[day])
			.join(', ')
		return ` (${days})`
	}

	// Получение текста повторения
	const getRepeatText = () => {
		if (!task?.repeatRule) return null

		const { type, endDate, occurrences } = task.repeatRule

		switch (type) {
			case 'daily':
				return 'Ежедневно'
			case 'weekly':
				return `Еженедельно${getRepeatDaysText()}`
			case 'custom':
				return `По дням: ${getRepeatDaysText()}`
			default:
				return null
		}
	}

	// Получение даты окончания повторений
	const getRepeatEndText = () => {
		if (!task?.repeatRule) return null

		const { endDate, occurrences } = task.repeatRule

		if (endDate) {
			return `До: ${format(endDate, 'dd.MM.yyyy')}`
		}

		if (occurrences) {
			return `Повторов: ${occurrences}`
		}

		return 'Бесконечно'
	}

	if (loading) {
		return (
			<SafeAreaView style={styles.container}>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => navigation.goBack()} />
					<Appbar.Content title='Загрузка...' />
				</Appbar.Header>
				<View style={styles.loadingContainer}>
					<Text>Загрузка...</Text>
				</View>
			</SafeAreaView>
		)
	}

	if (!task) {
		return (
			<SafeAreaView style={styles.container}>
				<Appbar.Header>
					<Appbar.BackAction onPress={() => navigation.goBack()} />
					<Appbar.Content title='Задача не найдена' />
				</Appbar.Header>
				<View style={styles.errorContainer}>
					<Ionicons name='alert-circle' size={60} color={colors.error} />
					<Text style={styles.errorText}>Задача не найдена</Text>
					<Button
						mode='contained'
						onPress={() => navigation.goBack()}
						style={styles.backButton}
					>
						Назад
					</Button>
				</View>
			</SafeAreaView>
		)
	}

	const status = getTaskStatus()
	const repeatText = getRepeatText()
	const repeatEndText = getRepeatEndText()

	return (
		<SafeAreaView style={styles.container}>
			{/* Шапка */}
			<Appbar.Header style={styles.header}>
				<Appbar.BackAction onPress={() => navigation.goBack()} />
				<Appbar.Content title='Детали задачи' />

				<Menu
					visible={menuVisible}
					onDismiss={() => setMenuVisible(false)}
					anchor={
						<Appbar.Action
							icon='dots-vertical'
							onPress={() => setMenuVisible(true)}
						/>
					}
				>
					<Menu.Item
						leadingIcon='share'
						title='Поделиться'
						onPress={() => {
							setMenuVisible(false)
							handleShare()
						}}
					/>
					<Menu.Item
						leadingIcon='delete'
						title='Удалить'
						onPress={() => {
							setMenuVisible(false)
							handleDelete()
						}}
						titleStyle={{ color: colors.error }}
					/>
				</Menu>
			</Appbar.Header>

			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContent}
			>
				{/* Статус и заголовок */}
				<View style={styles.headerSection}>
					<View style={styles.statusRow}>
						<Chip
							style={[
								styles.statusChip,
								{ backgroundColor: `${status.color}20` },
							]}
							textStyle={{ color: status.color }}
						>
							{status.text}
						</Chip>

						{category && (
							<Chip
								style={[
									styles.categoryChip,
									{ backgroundColor: `${category.color}20` },
								]}
								textStyle={{ color: category.color }}
								icon={() => (
									<Ionicons
										name={category.icon as any}
										size={16}
										color={category.color}
									/>
								)}
							>
								{category.name}
							</Chip>
						)}
					</View>

					<Text style={styles.title}>{task.title}</Text>

					<View style={styles.timeContainer}>
						<Ionicons name='time' size={20} color={colors.text.secondary} />
						<Text style={styles.timeText}>{getFormattedTime()}</Text>
					</View>
				</View>

				<Divider style={styles.divider} />

				{/* Время начала и окончания */}
				<Text style={styles.sectionTitle}>Время</Text>
				<Card style={styles.detailsCard}>
					<Card.Content>
						<View style={styles.detailRow}>
							<Ionicons
								name='play-circle'
								size={20}
								color={colors.text.secondary}
							/>
							<Text style={styles.detailLabel}>Начало:</Text>
							<Text style={styles.detailValue}>
								{format(task.startTime, 'dd.MM.yyyy HH:mm')}
							</Text>
						</View>

						{task.endTime && (
							<View style={styles.detailRow}>
								<Ionicons
									name='stop-circle'
									size={20}
									color={colors.text.secondary}
								/>
								<Text style={styles.detailLabel}>Окончание:</Text>
								<Text style={styles.detailValue}>
									{format(task.endTime, 'dd.MM.yyyy HH:mm')}
								</Text>
							</View>
						)}

						<View style={styles.detailRow}>
							<Ionicons
								name='hourglass'
								size={20}
								color={colors.text.secondary}
							/>
							<Text style={styles.detailLabel}>Промежуток:</Text>
							<Text style={styles.detailValue}>{getTimeRange()}</Text>
						</View>
					</Card.Content>
				</Card>

				{/* Повторение */}
				{repeatText && (
					<>
						<Text style={styles.sectionTitle}>Повторение</Text>
						<Card style={styles.repeatCard}>
							<Card.Content>
								<View style={styles.detailRow}>
									<Ionicons name='repeat' size={20} color={colors.secondary} />
									<Text
										style={[styles.detailLabel, { color: colors.secondary }]}
									>
										Повтор:
									</Text>
									<Text
										style={[
											styles.detailValue,
											{ color: colors.secondary, fontWeight: '600' },
										]}
									>
										{repeatText}
									</Text>
								</View>

								{repeatEndText && (
									<View style={styles.detailRow}>
										<Ionicons
											name='calendar-end'
											size={20}
											color={colors.text.secondary}
										/>
										<Text style={styles.detailLabel}>Завершение:</Text>
										<Text style={styles.detailValue}>{repeatEndText}</Text>
									</View>
								)}
							</Card.Content>
						</Card>
					</>
				)}

				{/* Описание */}
				{task.description && (
					<>
						<Text style={styles.sectionTitle}>Описание</Text>
						<Card style={styles.descriptionCard}>
							<Card.Content>
								<Text style={styles.descriptionText}>{task.description}</Text>
							</Card.Content>
						</Card>
					</>
				)}

				{/* Голосовое сообщение */}
				{task.voiceMessage && (
					<>
						<Text style={styles.sectionTitle}>Голосовое сообщение</Text>
						<Card style={styles.voiceCard}>
							<Card.Content>
								<View style={styles.voiceHeader}>
									<Text style={styles.voiceText}>{task.voiceMessage}</Text>
									<IconButton
										icon='volume-high'
										size={24}
										onPress={handleSpeak}
										style={styles.speakButton}
										iconColor={colors.primary}
									/>
								</View>
							</Card.Content>
						</Card>
					</>
				)}

				{/* Метаданные */}
				<Text style={styles.sectionTitle}>Информация</Text>
				<Card style={styles.detailsCard}>
					<Card.Content>
						<View style={styles.detailRow}>
							<Ionicons
								name='calendar-plus'
								size={20}
								color={colors.text.secondary}
							/>
							<Text style={styles.detailLabel}>Создана:</Text>
							<Text style={styles.detailValue}>
								{format(task.createdAt, 'dd.MM.yyyy HH:mm')}
							</Text>
						</View>

						<View style={styles.detailRow}>
							<Ionicons
								name='calendar-edit'
								size={20}
								color={colors.text.secondary}
							/>
							<Text style={styles.detailLabel}>Обновлена:</Text>
							<Text style={styles.detailValue}>
								{format(task.updatedAt, 'dd.MM.yyyy HH:mm')}
							</Text>
						</View>

						{task.notificationId && (
							<View style={styles.detailRow}>
								<Ionicons
									name='notifications'
									size={20}
									color={colors.text.secondary}
								/>
								<Text style={styles.detailLabel}>Уведомление:</Text>
								<Text style={[styles.detailValue, { color: colors.success }]}>
									Активно
								</Text>
							</View>
						)}
					</Card.Content>
				</Card>
			</ScrollView>

			{/* Нижняя панель действий */}
			<View style={styles.actionBar}>
				<Button
					mode='outlined'
					style={styles.actionButton}
					onPress={() => navigation.navigate('TaskEdit', { taskId })}
					icon='pencil'
				>
					Редактировать
				</Button>

				<Button
					mode='contained'
					style={styles.actionButton}
					onPress={handleToggleComplete}
					icon={task.isCompleted ? 'refresh' : 'check'}
					buttonColor={task.isCompleted ? colors.secondary : colors.primary}
				>
					{task.isCompleted ? 'Вернуть' : 'Выполнить'}
				</Button>
			</View>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background.primary,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		padding: spacing.xl,
	},
	errorContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		padding: spacing.xl,
	},
	errorText: {
		fontSize: 18,
		fontWeight: '600',
		color: colors.text.primary,
		marginVertical: spacing.md,
	},
	backButton: {
		marginTop: spacing.lg,
	},
	header: {
		backgroundColor: colors.background.primary,
		elevation: 0,
	},
	scrollView: {
		flex: 1,
	},
	scrollContent: {
		padding: spacing.md,
		paddingBottom: spacing.xl,
	},
	headerSection: {
		marginBottom: spacing.lg,
	},
	statusRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.sm,
		marginBottom: spacing.md,
	},
	statusChip: {
		alignSelf: 'flex-start',
	},
	categoryChip: {
		alignSelf: 'flex-start',
	},
	title: {
		fontSize: 28,
		fontWeight: 'bold',
		color: colors.text.primary,
		marginBottom: spacing.md,
		lineHeight: 34,
	},
	timeContainer: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	timeText: {
		fontSize: 16,
		color: colors.text.secondary,
		marginLeft: spacing.sm,
	},
	divider: {
		marginVertical: spacing.lg,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: '600',
		color: colors.text.primary,
		marginBottom: spacing.sm,
		marginTop: spacing.md,
	},
	descriptionCard: {
		marginBottom: spacing.lg,
		backgroundColor: colors.background.secondary,
	},
	descriptionText: {
		fontSize: 16,
		lineHeight: 24,
		color: colors.text.primary,
	},
	voiceCard: {
		marginBottom: spacing.lg,
		backgroundColor: `${colors.primary}10`,
	},
	voiceHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
	},
	voiceText: {
		flex: 1,
		fontSize: 16,
		fontStyle: 'italic',
		color: colors.text.primary,
		marginRight: spacing.sm,
	},
	speakButton: {
		margin: -8,
	},
	detailsCard: {
		backgroundColor: colors.background.secondary,
		marginBottom: spacing.lg,
	},
	repeatCard: {
		backgroundColor: `${colors.secondary}10`,
		marginBottom: spacing.lg,
		borderWidth: 1,
		borderColor: `${colors.secondary}20`,
	},
	detailRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: spacing.md,
	},
	detailLabel: {
		fontSize: 14,
		color: colors.text.secondary,
		marginLeft: spacing.sm,
		marginRight: spacing.xs,
		width: 120,
	},
	detailValue: {
		fontSize: 14,
		color: colors.text.primary,
		fontWeight: '500',
		flex: 1,
	},
	actionBar: {
		flexDirection: 'row',
		padding: spacing.md,
		borderTopWidth: 1,
		borderTopColor: colors.border,
		backgroundColor: colors.background.primary,
	},
	actionButton: {
		flex: 1,
		marginHorizontal: spacing.sm,
	},
})
