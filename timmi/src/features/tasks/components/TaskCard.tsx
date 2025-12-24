import React, { useRef, useState } from 'react'
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native'
import { Card, Checkbox, IconButton, Menu, Text } from 'react-native-paper'
import Ionicons from 'react-native-vector-icons/Ionicons'

import {
	GestureHandlerRootView,
	RectButton,
} from 'react-native-gesture-handler'
import Swipeable from 'react-native-gesture-handler/Swipeable'

import { Category, Task } from '@core/database/models/Task'
import { colors } from '@core/theme'
import { notificationService } from '@features/notifications/services/NotificationService'
import { format, isPast, isToday } from 'date-fns'
import { ru } from 'date-fns/locale'

// Дефолтные категории (используются как fallback)
const DEFAULT_CATEGORIES: Record<string, Category> = {
	work: {
		id: 'work',
		name: 'Работа',
		icon: 'briefcase-outline',
		color: '#4A90E2',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	personal: {
		id: 'personal',
		name: 'Личное',
		icon: 'person-outline',
		color: '#7ED321',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	health: {
		id: 'health',
		name: 'Здоровье',
		icon: 'heart-outline',
		color: '#E24A4A',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	shopping: {
		id: 'shopping',
		name: 'Покупки',
		icon: 'cart-outline',
		color: '#F5A623',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	home: {
		id: 'home',
		name: 'Дом',
		icon: 'home-outline',
		color: '#9013FE',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
	other: {
		id: 'other',
		name: 'Другое',
		icon: 'ellipsis-horizontal',
		color: '#8E8E93',
		isCustom: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	},
}

interface TaskCardProps {
	task: Task
	category?: Category // Опционально: можно передать объект категории
	onPress: (task: Task) => void
	onToggleComplete: (completed: boolean) => void
	onDelete: () => void
	onSnooze?: () => void
	compact?: boolean
}

export const TaskCard: React.FC<TaskCardProps> = ({
	task,
	category,
	onPress,
	onToggleComplete,
	onDelete,
	onSnooze,
	compact = false,
}) => {
	const [menuVisible, setMenuVisible] = useState(false)
	const swipeableRef = useRef<Swipeable>(null)

	const isOverdue = !task.isCompleted && isPast(task.startTime)
	const isTodayTask = isToday(task.startTime) && !task.isCompleted

	// Получаем категорию: либо переданную, либо из дефолтных, либо other как fallback
	const taskCategory =
		category ||
		(task.categoryId ? DEFAULT_CATEGORIES[task.categoryId] : null) ||
		DEFAULT_CATEGORIES.other

	const categoryColor = taskCategory.color || colors.primary

	const handleSpeak = () => {
		const text = task.voiceMessage || task.title
		notificationService.speak(text)
	}

	const handleDeleteWithConfirm = () => {
		Alert.alert(
			'Удалить задачу?',
			`"${task.title}" будет удалена без возможности восстановления`,
			[
				{ text: 'Отмена', style: 'cancel' },
				{ text: 'Удалить', style: 'destructive', onPress: onDelete },
			]
		)
	}

	// Форматирование времени для отображения
	const formatTime = (date: Date) => {
		return format(date, 'HH:mm')
	}

	const formatDate = (date: Date) => {
		return format(date, 'd MMM', { locale: ru })
	}

	const formatDateTime = (date: Date) => {
		if (isToday(date)) {
			return formatTime(date)
		}
		return `${formatTime(date)} (${formatDate(date)})`
	}

	// ==================== КОМПАКТНЫЙ РЕЖИМ (для таймлайна) ====================
	if (compact) {
		return (
			<GestureHandlerRootView>
				<TouchableOpacity
					activeOpacity={0.75}
					onPress={() => onPress(task)}
					onLongPress={handleSpeak}
					style={styles.compactWrapper}
				>
					<Card
						style={[
							styles.compactCard,
							task.isCompleted && styles.compactCompleted,
							isOverdue && styles.compactOverdue,
						]}
						elevation={2}
					>
						<Card.Content style={styles.compactCardContent}>
							{/* Цветная полоска категории */}
							<View
								style={[styles.categoryBar, { backgroundColor: categoryColor }]}
							/>

							{/* Основное содержимое */}
							<View style={styles.compactMain}>
								{/* Заголовок и иконки */}
								<View style={styles.compactHeader}>
									<Text
										style={[
											styles.compactTitle,
											task.isCompleted && styles.completedText,
											isOverdue && styles.overdueText,
										]}
										numberOfLines={2}
									>
										{task.title}
									</Text>

									<View style={styles.compactIconsRow}>
										{/* Иконка категории */}
										<Ionicons
											name={taskCategory.icon as any}
											size={14}
											color={categoryColor}
											style={styles.categoryIcon}
										/>

										{/* Голосовое напоминание */}
										{task.voiceMessage && !task.isCompleted && (
											<Ionicons
												name='volume-medium'
												size={14}
												color={colors.primary}
												style={styles.compactIcon}
											/>
										)}

										{/* Просрочено */}
										{isOverdue && !task.isCompleted && (
											<Ionicons
												name='alert-circle'
												size={14}
												color={colors.error}
												style={styles.compactIcon}
											/>
										)}

										{/* Повторяющаяся задача */}
										{task.repeatRule && task.repeatRule.type !== 'none' && (
											<Ionicons
												name='repeat'
												size={14}
												color={colors.secondary}
												style={styles.compactIcon}
											/>
										)}
									</View>
								</View>

								{/* Время */}
								<View style={styles.compactFooter}>
									<Text
										style={[
											styles.compactTime,
											task.isCompleted && styles.completedText,
											isOverdue && styles.overdueText,
										]}
									>
										{formatTime(task.startTime)}
										{task.endTime && ` - ${formatTime(task.endTime)}`}
									</Text>

									{!isToday(task.startTime) && (
										<Text
											style={[
												styles.compactDate,
												task.isCompleted && styles.completedText,
											]}
										>
											{formatDate(task.startTime)}
										</Text>
									)}
								</View>
							</View>
						</Card.Content>
					</Card>
				</TouchableOpacity>
			</GestureHandlerRootView>
		)
	}

	// ==================== ПОЛНЫЙ РЕЖИМ ====================

	const CardContent = () => (
		<TouchableOpacity
			activeOpacity={0.7}
			onPress={() => onPress(task)}
			onLongPress={handleSpeak}
		>
			<Card
				style={[
					styles.card,
					task.isCompleted && styles.completedCard,
					isOverdue && styles.overdueCard,
					isTodayTask && styles.todayCard,
				]}
			>
				<Card.Content style={styles.content}>
					<Checkbox.Android
						status={task.isCompleted ? 'checked' : 'unchecked'}
						onPress={() => onToggleComplete(!task.isCompleted)}
						color={task.isCompleted ? colors.success : colors.primary}
					/>

					<View style={styles.textContainer}>
						{/* Категория сверху */}
						<View style={styles.fullCategoryRow}>
							<Ionicons
								name={taskCategory.icon as any}
								size={14}
								color={categoryColor}
							/>
							<Text style={[styles.fullCategoryText, { color: categoryColor }]}>
								{taskCategory.name}
							</Text>
							{task.repeatRule && task.repeatRule.type !== 'none' && (
								<Ionicons
									name='repeat'
									size={12}
									color={colors.secondary}
									style={styles.repeatIcon}
								/>
							)}
						</View>

						<Text
							style={[styles.title, task.isCompleted && styles.completedText]}
							numberOfLines={2}
						>
							{task.title}
						</Text>

						{task.description ? (
							<Text
								style={[
									styles.description,
									task.isCompleted && styles.completedText,
								]}
								numberOfLines={1}
							>
								{task.description}
							</Text>
						) : null}

						<View style={styles.metaContainer}>
							<View style={styles.timeContainer}>
								<Ionicons
									name={isTodayTask ? 'today' : 'time-outline'}
									size={14}
									color={isOverdue ? colors.error : colors.text.secondary}
								/>
								<Text
									style={[
										styles.time,
										isOverdue && styles.overdueText,
										task.isCompleted && styles.completedText,
									]}
								>
									{formatDateTime(task.startTime)}
									{task.endTime && ` - ${formatTime(task.endTime)}`}
								</Text>
							</View>

							{task.voiceMessage && (
								<Ionicons
									name='volume-medium'
									size={14}
									color={colors.primary}
									style={styles.voiceIcon}
								/>
							)}
						</View>
					</View>

					<Menu
						visible={menuVisible}
						onDismiss={() => setMenuVisible(false)}
						anchor={
							<IconButton
								icon='dots-vertical'
								size={20}
								onPress={() => setMenuVisible(true)}
								style={styles.menuButton}
							/>
						}
					>
						<Menu.Item
							leadingIcon='volume-high'
							title='Произнести'
							onPress={() => {
								setMenuVisible(false)
								handleSpeak()
							}}
						/>
						{onSnooze && !task.isCompleted && (
							<Menu.Item
								leadingIcon='alarm-plus'
								title='Отложить на 15 мин'
								onPress={() => {
									setMenuVisible(false)
									onSnooze()
								}}
							/>
						)}
						<Menu.Item
							leadingIcon='delete'
							title='Удалить'
							onPress={() => {
								setMenuVisible(false)
								handleDeleteWithConfirm()
							}}
							titleStyle={{ color: colors.error }}
						/>
					</Menu>
				</Card.Content>
			</Card>
		</TouchableOpacity>
	)

	if (task.isCompleted) {
		return (
			<GestureHandlerRootView style={styles.container}>
				<CardContent />
			</GestureHandlerRootView>
		)
	}

	return (
		<GestureHandlerRootView style={styles.container}>
			<Swipeable
				ref={swipeableRef}
				renderRightActions={() => (
					<View style={styles.rightActions}>
						<RectButton
							style={[styles.rightAction, styles.snoozeAction]}
							onPress={() => {
								swipeableRef.current?.close()
								onSnooze?.()
							}}
						>
							<Ionicons name='time' size={24} color={colors.text.inverse} />
							<Text style={styles.actionText}>Отложить</Text>
						</RectButton>
					</View>
				)}
				renderLeftActions={() => (
					<View style={styles.leftActions}>
						<RectButton
							style={[styles.leftAction, styles.deleteAction]}
							onPress={() => {
								swipeableRef.current?.close()
								handleDeleteWithConfirm()
							}}
						>
							<Ionicons name='trash' size={24} color={colors.text.inverse} />
							<Text style={styles.actionText}>Удалить</Text>
						</RectButton>
					</View>
				)}
				friction={2}
				leftThreshold={80}
				rightThreshold={80}
			>
				<CardContent />
			</Swipeable>
		</GestureHandlerRootView>
	)
}

const styles = StyleSheet.create({
	container: { marginVertical: 4 },

	// ==================== КОМПАКТНЫЙ РЕЖИМ ====================
	compactWrapper: { marginVertical: 4 },
	compactCard: {
		backgroundColor: colors.background.primary,
		borderRadius: 14,
		overflow: 'hidden',
	},
	compactCompleted: {
		backgroundColor: `${colors.success}08`,
		opacity: 0.85,
	},
	compactOverdue: {
		borderLeftWidth: 4,
		borderLeftColor: colors.error,
	},
	compactCardContent: {
		flexDirection: 'row',
		paddingVertical: 10,
		paddingHorizontal: 12,
	},
	categoryBar: {
		width: 5,
		borderTopLeftRadius: 14,
		borderBottomLeftRadius: 14,
		marginRight: 12,
	},
	compactMain: { flex: 1 },
	compactHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
	},
	compactTitle: {
		fontSize: 15,
		fontWeight: '600',
		color: colors.text.primary,
		flex: 1,
		marginRight: 8,
		lineHeight: 20,
	},
	compactIconsRow: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	categoryIcon: { marginLeft: 6 },
	compactIcon: { marginLeft: 6 },
	compactFooter: {
		flexDirection: 'row',
		marginTop: 6,
		alignItems: 'center',
	},
	compactTime: {
		fontSize: 13,
		fontWeight: '500',
		color: colors.text.primary,
	},
	compactDate: {
		fontSize: 12,
		color: colors.text.secondary,
		marginLeft: 8,
	},

	// ==================== ОБЩИЕ СТИЛИ ====================
	completedText: {
		textDecorationLine: 'line-through',
		color: colors.text.secondary,
	},
	overdueText: {
		color: colors.error,
		fontWeight: '600',
	},

	// ==================== ПОЛНЫЙ РЕЖИМ ====================
	card: {
		backgroundColor: colors.background.primary,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 12,
	},
	completedCard: {
		backgroundColor: `${colors.success}08`,
		borderColor: `${colors.success}20`,
	},
	overdueCard: {
		borderColor: `${colors.error}30`,
		backgroundColor: `${colors.error}05`,
	},
	todayCard: { borderColor: `${colors.primary}30` },
	content: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 12,
		paddingHorizontal: 16,
	},
	textContainer: { flex: 1, marginLeft: 12 },
	fullCategoryRow: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 4,
	},
	fullCategoryText: {
		fontSize: 12,
		fontWeight: '600',
		marginLeft: 4,
		textTransform: 'uppercase',
	},
	repeatIcon: {
		marginLeft: 6,
	},
	title: {
		fontSize: 16,
		fontWeight: '500',
		color: colors.text.primary,
		lineHeight: 22,
	},
	description: {
		fontSize: 14,
		color: colors.text.secondary,
		marginTop: 2,
	},
	metaContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
	timeContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
	time: { fontSize: 13, color: colors.text.secondary, marginLeft: 4 },
	voiceIcon: { marginLeft: 8 },
	menuButton: { margin: -8 },

	rightActions: { width: 100, flexDirection: 'row', marginLeft: 4 },
	leftActions: { width: 100, flexDirection: 'row', marginRight: 4 },
	rightAction: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: 12,
	},
	leftAction: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: 12,
	},
	snoozeAction: { backgroundColor: colors.secondary },
	deleteAction: { backgroundColor: colors.error },
	actionText: {
		color: colors.text.inverse,
		fontSize: 12,
		fontWeight: '600',
		marginTop: 4,
	},
})
