import * as Notifications from 'expo-notifications'
import * as Speech from 'expo-speech'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldShowAlert: true,
		shouldPlaySound: true,
		shouldSetBadge: true,
		shouldShowBanner: true,
		shouldShowList: true,
	}),
})

export class NotificationService {
	private static instance: NotificationService

	static getInstance(): NotificationService {
		if (!NotificationService.instance) {
			NotificationService.instance = new NotificationService()
		}
		return NotificationService.instance
	}

	// 🔊 Лучшие параметры для RU
	private getSpeechOptions() {
		return {
			language: 'ru-RU',
			rate: Platform.OS === 'android' ? 0.85 : 0.9,
			pitch: Platform.OS === 'android' ? 1.05 : 1.0,
		}
	}

	async speak(text: string): Promise<void> {
		try {
			if (!text.trim()) return

			const isSpeaking = await Speech.isSpeakingAsync()
			if (isSpeaking) {
				await Speech.stop()
			}

			// 🧠 Делим текст — Android TTS звучит лучше короткими фразами
			const chunks = this.splitText(text, 120)

			for (const chunk of chunks) {
				await Speech.speak(chunk, {
					...this.getSpeechOptions(),
					onError: err => console.error('🎤 Speech error:', err),
				})
			}
		} catch (error) {
			console.error('Error speaking text:', error)
		}
	}

	private splitText(text: string, maxLength: number): string[] {
		const sentences = text.match(/[^.!?]+[.!?]?/g) || []
		const chunks: string[] = []
		let current = ''

		for (const sentence of sentences) {
			if ((current + sentence).length > maxLength) {
				chunks.push(current.trim())
				current = sentence
			} else {
				current += sentence
			}
		}

		if (current.trim()) {
			chunks.push(current.trim())
		}

		return chunks
	}
}

export const notificationService = NotificationService.getInstance()
