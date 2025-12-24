import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation } from '@react-navigation/native'
import * as Speech from 'expo-speech'
import React, { useEffect, useState } from 'react'
import {
	Alert,
	Linking,
	ScrollView,
	StyleSheet,
	Switch,
	View,
} from 'react-native'
import {
	Appbar,
	Button,
	Card,
	Chip,
	Divider,
	List,
	Text,
} from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'

import { databaseService } from '@core/database/DatabaseService'
import { colors, spacing } from '@core/theme'

type SettingsType = {
	notifications: boolean
	voiceAlerts: boolean
	voiceLanguage: 'ru-RU' | 'en-US'
	darkMode: boolean
	vibrate: boolean
	sound: boolean
}

const DEFAULT_SETTINGS: SettingsType = {
	notifications: true,
	voiceAlerts: true,
	voiceLanguage: 'ru-RU',
	darkMode: false,
	vibrate: true,
	sound: true,
}

export const SettingsScreen = () => {
	const navigation = useNavigation()

	const [settings, setSettings] = useState<SettingsType>(DEFAULT_SETTINGS)
	const [appInfo, setAppInfo] = useState({
		version: '1.0.0',
		buildNumber: '1',
		tasksCount: 0,
		completedTasksCount: 0,
		categoriesCount: 0,
	})

	// Загрузка настроек и информации о приложении
	useEffect(() => {
		loadSettings()
		loadAppInfo()
	}, [])

	const loadSettings = async () => {
		try {
			const savedSettings = await AsyncStorage.getItem('app_settings')
			if (savedSettings) {
				const parsedSettings = JSON.parse(savedSettings)
				// Объединяем с дефолтными настройками на случай, если добавились новые поля
				setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings })
			}
		} catch (error) {
			console.error('Error loading settings:', error)
		}
	}

	const loadAppInfo = async () => {
		try {
			const tasks = await databaseService.getTasks()
			const completedTasks = tasks.filter(task => task.isCompleted)

			const categories = await databaseService.getCategories()

			setAppInfo(prev => ({
				...prev,
				tasksCount: tasks.length,
				completedTasksCount: completedTasks.length,
				categoriesCount: categories.length,
			}))
		} catch (error) {
			console.error('Error loading app info:', error)
		}
	}

	// Сохранение настроек
	const saveSettings = async (newSettings: SettingsType) => {
		try {
			await AsyncStorage.setItem('app_settings', JSON.stringify(newSettings))
			setSettings(newSettings)
		} catch (error) {
			console.error('Error saving settings:', error)
			Alert.alert('Ошибка', 'Не удалось сохранить настройки')
		}
	}

	// Обновление отдельной настройки
	const updateSetting = <K extends keyof SettingsType>(
		key: K,
		value: SettingsType[K]
	) => {
		const newSettings = { ...settings, [key]: value }
		saveSettings(newSettings)

		// При включении уведомлений запрашиваем разрешения
		if (key === 'notifications' && value === true) {
			requestNotificationPermissions()
		}
	}

	// Тест голосового оповещения
	const testVoiceAlert = async () => {
		try {
			await Speech.speak(
				'Это тестовое голосовое оповещение. Ваше приложение настроено правильно!',
				{
					language: settings.voiceLanguage,
					pitch: 1.0,
					rate: 0.9,
					volume: 1.0,
				}
			)
		} catch (error) {
			console.error('Error testing voice alert:', error)
			Alert.alert(
				'Ошибка',
				'Не удалось воспроизвести голосовое сообщение. Проверьте настройки голоса на устройстве.'
			)
		}
	}

	// Запрос разрешений на уведомления
	const requestNotificationPermissions = async () => {
		// try {
		// 	const hasPermission = await notificationService.requestPermissions()
		// 	if (!hasPermission) {
		// 		Alert.alert(
		// 			'Разрешения не предоставлены',
		// 			'Для работы уведомлений необходимо предоставить разрешения. Вы можете сделать это в настройках устройства.',
		// 			[
		// 				{ text: 'Позже' },
		// 				{
		// 					text: 'Открыть настройки',
		// 					onPress: () => Linking.openSettings(),
		// 				},
		// 			]
		// 		)
		// 	}
		// } catch (error) {
		// 	console.error('Error requesting notification permissions:', error)
		// }
	}

	// Проверка текущих разрешений
	const checkPermissions = async () => {
		// try {
		//   const hasPermission = await notificationService.checkPermissions();
		//   if (hasPermission) {
		//     Alert.alert('Разрешения предоставлены', 'Приложение может отправлять уведомления');
		//   } else {
		//     Alert.alert(
		//       'Разрешения не предоставлены',
		//       'Для полной функциональности предоставьте разрешения',
		//       [
		//         { text: 'Отмена' },
		//         {
		//           text: 'Запросить',
		//           onPress: requestNotificationPermissions
		//         }
		//       ]
		//     );
		//   }
		// } catch (error) {
		//   console.error('Error checking permissions:', error);
		//   Alert.alert('Ошибка', 'Не удалось проверить разрешения');
		// }
	}

	const handleInitialize = () => {
		Alert.alert(
			'Очистить все данные?',
			'Это удалит все задачи, категории и настройки. Действие нельзя отменить.',
			[
				{ text: 'Отмена', style: 'cancel' },
				{
					text: 'Очистить',
					style: 'destructive',
					onPress: async () => {
						try {
							// Отменяем все уведомления
							// await notificationService.cancelAllNotifications()

							// Очищаем базу данных
							await databaseService.initialize()

							Alert.alert('Готово', 'Все данные очищены', [
								{ text: 'OK', onPress: () => navigation.goBack() },
							])
						} catch (error) {
							console.error('Error clearing data:', error)
							Alert.alert('Ошибка', 'Не удалось очистить данные')
						}
					},
				},
			]
		)
	}
	// Очистка всех данных
	const handleClearData = () => {
		Alert.alert(
			'Очистить все данные?',
			'Это удалит все задачи, категории и настройки. Действие нельзя отменить.',
			[
				{ text: 'Отмена', style: 'cancel' },
				{
					text: 'Очистить',
					style: 'destructive',
					onPress: async () => {
						try {
							// Отменяем все уведомления
							// await notificationService.cancelAllNotifications()

							// Очищаем базу данных
							await databaseService.clearDatabase()

							// Очищаем настройки
							await AsyncStorage.clear()

							// Сбрасываем настройки на дефолтные
							setSettings(DEFAULT_SETTINGS)

							Alert.alert('Готово', 'Все данные очищены', [
								{ text: 'OK', onPress: () => navigation.goBack() },
							])
						} catch (error) {
							console.error('Error clearing data:', error)
							Alert.alert('Ошибка', 'Не удалось очистить данные')
						}
					},
				},
			]
		)
	}

	// Очистка только выполненных задач
	const handleClearCompletedTasks = () => {
		Alert.alert(
			'Очистить выполненные задачи?',
			'Это удалит все выполненные задачи. Действие нельзя отменить.',
			[
				{ text: 'Отмена', style: 'cancel' },
				{
					text: 'Очистить',
					style: 'destructive',
					onPress: async () => {
						try {
							const deletedCount = await databaseService.deleteCompletedTasks()
							await loadAppInfo() // Обновляем статистику

							Alert.alert('Готово', `Удалено ${deletedCount} выполненных задач`)
						} catch (error) {
							console.error('Error clearing completed tasks:', error)
							Alert.alert('Ошибка', 'Не удалось очистить выполненные задачи')
						}
					},
				},
			]
		)
	}

	// Экспорт данных (в будущем)
	const handleExportData = () => {
		Alert.alert('Экспорт данных', 'Эта функция находится в разработке')
	}

	// Импорт данных (в будущем)
	const handleImportData = () => {
		Alert.alert('Импорт данных', 'Эта функция находится в разработке')
	}

	// Открытие ссылок
	const openLink = async (url: string) => {
		try {
			const supported = await Linking.canOpenURL(url)
			if (supported) {
				await Linking.openURL(url)
			} else {
				Alert.alert('Ошибка', `Не удается открыть ссылку: ${url}`)
			}
		} catch (error) {
			console.error('Error opening link:', error)
			Alert.alert('Ошибка', 'Не удалось открыть ссылку')
		}
	}

	return (
		<SafeAreaView style={styles.container}>
			<Appbar.Header style={styles.header}>
				<Appbar.BackAction onPress={() => navigation.goBack()} />
				<Appbar.Content title='Настройки' />
			</Appbar.Header>

			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContent}
				showsVerticalScrollIndicator={false}
			>
				{/* Информация о приложении */}
				<Card style={styles.infoCard} mode='contained'>
					<Card.Content>
						<View style={styles.appHeader}>
							<Ionicons
								name='notifications-circle'
								size={48}
								color={colors.primary}
							/>
							<View style={styles.appInfo}>
								<Text style={styles.appName}>Голосовые напоминания</Text>
								<Text style={styles.appVersion}>Версия {appInfo.version}</Text>
							</View>
						</View>

						<Divider style={styles.statsDivider} />

						<View style={styles.statsContainer}>
							<View style={styles.statItem}>
								<Text style={styles.statNumber}>{appInfo.tasksCount}</Text>
								<Text style={styles.statLabel}>Всего задач</Text>
							</View>

							<Divider style={styles.statDivider} />

							<View style={styles.statItem}>
								<Text style={styles.statNumber}>
									{appInfo.completedTasksCount}
								</Text>
								<Text style={styles.statLabel}>Выполнено</Text>
							</View>

							<Divider style={styles.statDivider} />

							<View style={styles.statItem}>
								<Text style={styles.statNumber}>{appInfo.categoriesCount}</Text>
								<Text style={styles.statLabel}>Категорий</Text>
							</View>
						</View>
					</Card.Content>
				</Card>

				{/* Уведомления */}
				<List.Section style={styles.section}>
					<List.Subheader style={styles.sectionTitle}>
						Уведомления
					</List.Subheader>

					<List.Item
						title='Уведомления'
						description='Получать напоминания о задачах'
						left={props => (
							<List.Icon {...props} icon='bell' color={colors.primary} />
						)}
						right={props => (
							<Switch
								value={settings.notifications}
								onValueChange={value => updateSetting('notifications', value)}
								trackColor={{ false: colors.border, true: colors.primary }}
								thumbColor={
									settings.notifications
										? colors.primaryLight
										: colors.text.disabled
								}
							/>
						)}
					/>

					<List.Item
						title='Голосовые оповещения'
						description='Произносить текст при напоминании'
						left={props => (
							<List.Icon {...props} icon='volume-high' color={colors.primary} />
						)}
						right={props => (
							<Switch
								value={settings.voiceAlerts}
								onValueChange={value => updateSetting('voiceAlerts', value)}
								trackColor={{ false: colors.border, true: colors.primary }}
								thumbColor={
									settings.voiceAlerts
										? colors.primaryLight
										: colors.text.disabled
								}
							/>
						)}
					/>

					<List.Item
						title='Вибрация'
						description='Вибрировать при уведомлении'
						left={props => (
							<List.Icon {...props} icon='vibrate' color={colors.primary} />
						)}
						right={props => (
							<Switch
								value={settings.vibrate}
								onValueChange={value => updateSetting('vibrate', value)}
								trackColor={{ false: colors.border, true: colors.primary }}
								thumbColor={
									settings.vibrate ? colors.primaryLight : colors.text.disabled
								}
							/>
						)}
					/>

					<List.Item
						title='Звук'
						description='Воспроизводить звук при уведомлении'
						left={props => (
							<List.Icon {...props} icon='music-note' color={colors.primary} />
						)}
						right={props => (
							<Switch
								value={settings.sound}
								onValueChange={value => updateSetting('sound', value)}
								trackColor={{ false: colors.border, true: colors.primary }}
								thumbColor={
									settings.sound ? colors.primaryLight : colors.text.disabled
								}
							/>
						)}
					/>
				</List.Section>

				{/* Язык и голос */}
				<List.Section style={styles.section}>
					<List.Subheader style={styles.sectionTitle}>
						Язык и голос
					</List.Subheader>

					<List.Item
						title='Язык голоса'
						description='Выберите язык для голосовых оповещений'
						left={props => (
							<List.Icon {...props} icon='translate' color={colors.primary} />
						)}
						right={props => (
							<View style={styles.languageChips}>
								<Chip
									selected={settings.voiceLanguage === 'ru-RU'}
									onPress={() => updateSetting('voiceLanguage', 'ru-RU')}
									style={[
										styles.languageChip,
										settings.voiceLanguage === 'ru-RU' &&
											styles.selectedLanguageChip,
									]}
									textStyle={
										settings.voiceLanguage === 'ru-RU'
											? styles.selectedLanguageText
											: undefined
									}
								>
									Русский
								</Chip>
								<Chip
									selected={settings.voiceLanguage === 'en-US'}
									onPress={() => updateSetting('voiceLanguage', 'en-US')}
									style={[
										styles.languageChip,
										settings.voiceLanguage === 'en-US' &&
											styles.selectedLanguageChip,
									]}
									textStyle={
										settings.voiceLanguage === 'en-US'
											? styles.selectedLanguageText
											: undefined
									}
								>
									English
								</Chip>
							</View>
						)}
					/>

					<List.Item
						title='Тест голоса'
						description='Проверить голосовое оповещение'
						left={props => (
							<List.Icon {...props} icon='play-circle' color={colors.primary} />
						)}
						onPress={testVoiceAlert}
					/>
				</List.Section>

				{/* Управление данными */}
				<List.Section style={styles.section}>
					<List.Subheader style={styles.sectionTitle}>
						Управление данными
					</List.Subheader>

					<List.Item
						title='Экспорт данных'
						description='Сохранить все задачи в файл'
						left={props => (
							<List.Icon {...props} icon='export' color={colors.primary} />
						)}
						onPress={handleExportData}
					/>

					<List.Item
						title='Импорт данных'
						description='Загрузить задачи из файла'
						left={props => (
							<List.Icon {...props} icon='import' color={colors.primary} />
						)}
						onPress={handleImportData}
					/>

					<List.Item
						title='Очистить выполненные задачи'
						description='Удалить все выполненные задачи'
						left={props => (
							<List.Icon
								{...props}
								icon='check-circle'
								color={colors.primary}
							/>
						)}
						onPress={handleClearCompletedTasks}
					/>
				</List.Section>

				{/* Разрешения */}
				<List.Section style={styles.section}>
					<List.Subheader style={styles.sectionTitle}>
						Разрешения
					</List.Subheader>

					<List.Item
						title='Проверить разрешения'
						description='Управление разрешениями для уведомлений'
						left={props => (
							<List.Icon
								{...props}
								icon='shield-check'
								color={colors.primary}
							/>
						)}
						onPress={checkPermissions}
					/>

					<List.Item
						title='Открыть настройки устройства'
						description='Настройки уведомлений и звука'
						left={props => (
							<List.Icon {...props} icon='cog' color={colors.primary} />
						)}
						onPress={() => Linking.openSettings()}
					/>
				</List.Section>

				{/* О приложении */}
				<List.Section style={styles.section}>
					<List.Subheader style={styles.sectionTitle}>
						О приложении
					</List.Subheader>

					<List.Item
						title='Оценить приложение'
						description='Поставить оценку в магазине приложений'
						left={props => (
							<List.Icon {...props} icon='star' color={colors.primary} />
						)}
						onPress={() =>
							openLink(
								'https://play.google.com/store/apps/details?id=com.voicereminders'
							)
						}
					/>

					<List.Item
						title='Политика конфиденциальности'
						left={props => (
							<List.Icon {...props} icon='lock' color={colors.primary} />
						)}
						onPress={() => openLink('https://voicereminders.com/privacy')}
					/>

					<List.Item
						title='Условия использования'
						left={props => (
							<List.Icon
								{...props}
								icon='file-document'
								color={colors.primary}
							/>
						)}
						onPress={() => openLink('https://voicereminders.com/terms')}
					/>

					<List.Item
						title='Связаться с поддержкой'
						left={props => (
							<List.Icon {...props} icon='email' color={colors.primary} />
						)}
						onPress={() =>
							openLink(
								'mailto:support@voicereminders.com?subject=Вопрос%20о%20приложении%20Голосовые%20напоминания'
							)
						}
					/>
				</List.Section>

				{/* Опасная зона */}
				<Card style={styles.dangerCard} mode='outlined'>
					<Card.Content>
						<View style={styles.dangerHeader}>
							<Ionicons name='warning' size={24} color={colors.error} />
							<Text style={styles.dangerTitle}>Опасная зона</Text>
						</View>

						<Text style={styles.dangerDescription}>
							Эти действия нельзя отменить. Все данные будут безвозвратно
							удалены.
						</Text>

						<Button
							mode='outlined'
							textColor={colors.error}
							style={styles.dangerButton}
							icon='delete'
							onPress={handleClearData}
						>
							Очистить ВСЕ данные
						</Button>

						<Button
							mode='outlined'
							textColor={colors.error}
							style={styles.dangerButton}
							icon='delete'
							onPress={handleInitialize}
						>
							Очистить ВСЕ данные
						</Button>
					</Card.Content>
				</Card>

				{/* Копирайт */}
				<View style={styles.copyrightContainer}>
					<Ionicons name='code' size={16} color={colors.text.tertiary} />
					<Text style={styles.copyright}>
						© 2024 Голосовые напоминания. Все права защищены.
					</Text>
				</View>
			</ScrollView>
		</SafeAreaView>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background.primary,
	},
	header: {
		backgroundColor: colors.background.primary,
		elevation: 0,
	},
	scrollView: {
		flex: 1,
	},
	scrollContent: {
		paddingBottom: spacing.xl * 2,
	},
	infoCard: {
		margin: spacing.md,
		marginBottom: spacing.lg,
		backgroundColor: colors.background.secondary,
	},
	appHeader: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	appInfo: {
		marginLeft: spacing.md,
		flex: 1,
	},
	appName: {
		fontSize: 20,
		fontWeight: 'bold',
		color: colors.text.primary,
	},
	appVersion: {
		fontSize: 14,
		color: colors.text.secondary,
		marginTop: 2,
	},
	statsDivider: {
		marginVertical: spacing.md,
		backgroundColor: colors.border,
	},
	statsContainer: {
		flexDirection: 'row',
		justifyContent: 'space-around',
		alignItems: 'center',
	},
	statItem: {
		alignItems: 'center',
		flex: 1,
	},
	statNumber: {
		fontSize: 22,
		fontWeight: 'bold',
		color: colors.text.primary,
		marginBottom: 2,
	},
	statLabel: {
		fontSize: 12,
		color: colors.text.secondary,
		textAlign: 'center',
	},
	statDivider: {
		width: 1,
		height: 40,
		backgroundColor: colors.border,
	},
	section: {
		paddingHorizontal: spacing.md,
		marginBottom: spacing.lg,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: '600',
		color: colors.text.primary,
		backgroundColor: 'transparent',
		paddingLeft: 0,
		marginBottom: spacing.xs,
	},
	languageChips: {
		flexDirection: 'row',
		gap: spacing.xs,
	},
	languageChip: {
		borderWidth: 1,
		borderColor: colors.border,
	},
	selectedLanguageChip: {
		backgroundColor: colors.primary,
		borderColor: colors.primary,
	},
	selectedLanguageText: {
		color: colors.text.inverse,
	},
	dangerCard: {
		margin: spacing.md,
		marginTop: spacing.xl,
		borderColor: colors.error,
		backgroundColor: `${colors.error}08`,
	},
	dangerHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: spacing.sm,
	},
	dangerTitle: {
		fontSize: 18,
		fontWeight: 'bold',
		color: colors.error,
		marginLeft: spacing.sm,
	},
	dangerDescription: {
		fontSize: 14,
		color: colors.text.secondary,
		marginBottom: spacing.md,
		lineHeight: 20,
	},
	dangerButton: {
		borderColor: colors.error,
	},
	copyrightContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		marginTop: spacing.xl,
		marginBottom: spacing.xxl,
		paddingHorizontal: spacing.md,
		gap: spacing.xs,
	},
	copyright: {
		fontSize: 12,
		color: colors.text.tertiary,
		textAlign: 'center',
	},
})
