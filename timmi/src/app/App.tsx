import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import React, { useEffect, useState } from 'react'
import 'react-native-gesture-handler'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { PaperProvider } from 'react-native-paper'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { HomeScreen } from '@screens/HomeScreen'
import { SettingsScreen } from '@screens/SettingsScreen'
import { SplashScreen as AppSplashScreen } from '@screens/SplashScreen'
import { TaskCreateScreen } from '@screens/TaskCreateScreen'
import { TaskDetailScreen } from '@screens/TaskDetailScreen'

import { databaseService } from '@core/database/DatabaseService'
import { theme } from '@core/theme'

SplashScreen.preventAutoHideAsync()

const Stack = createNativeStackNavigator()

export default function App() {
	const [appIsReady, setAppIsReady] = useState(false)

	useEffect(() => {
		async function prepare() {
			try {
				console.log('🚀 Инициализация приложения...')

				await databaseService.initialize()
				await databaseService.getTableInfo()

				// Тестовая задача (опционально)
				try {
					const testTask = await databaseService.createTask({
						title: 'Тестовая задача',
						description: 'Проверка работы базы данных',
						scheduledTime: new Date(Date.now() + 3600000),
						voiceMessage: 'Это тестовая задача',
					})
					console.log('✅ Тестовая задача создана:', testTask)
					await databaseService.deleteTask(testTask.id)
				} catch (testError) {
					console.log('⚠️ Тестовая задача не создана, но это нормально')
				}

				console.log('✅ Приложение успешно инициализировано')
			} catch (error) {
				console.error('❌ Ошибка инициализации приложения:', error)
			} finally {
				setAppIsReady(true)
				await SplashScreen.hideAsync()
			}
		}

		prepare()
	}, [])

	if (!appIsReady) {
		return <AppSplashScreen />
	}

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<SafeAreaProvider>
				<PaperProvider>
					<NavigationContainer>
						<StatusBar style='auto' />
						<Stack.Navigator
							initialRouteName='Home'
							screenOptions={{
								headerShown: false, // ← Основное изменение: скрываем header глобально
								contentStyle: {
									backgroundColor: theme.colors.background.primary,
								},
							}}
						>
							<Stack.Screen name='Home' component={HomeScreen} />
							<Stack.Screen name='TaskCreate' component={TaskCreateScreen} />
							<Stack.Screen name='TaskDetail' component={TaskDetailScreen} />
							<Stack.Screen name='Settings' component={SettingsScreen} />
						</Stack.Navigator>
					</NavigationContainer>
				</PaperProvider>
			</SafeAreaProvider>
		</GestureHandlerRootView>
	)
}
