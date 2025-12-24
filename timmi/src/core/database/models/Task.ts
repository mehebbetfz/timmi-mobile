export type RepeatType = 'none' | 'daily' | 'weekly' | 'custom'
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface RepeatRule {
	type: RepeatType
	daysOfWeek?: DayOfWeek[] // для weekly и custom
	interval?: number // интервал повторения (например, каждые 2 дня)
	endDate?: Date // дата окончания повторений
	occurrences?: number // количество повторений (альтернатива endDate)
}

export interface Category {
	id: string
	name: string
	icon: string
	color: string
	isCustom: boolean
	userId?: string
	createdAt: Date
	updatedAt: Date
}

export interface Task {
	id: number
	title: string
	description?: string
	voiceMessage?: string
	startTime: Date
	endTime?: Date
	notificationId?: string
	isCompleted: boolean
	createdAt: Date
	updatedAt: Date
	categoryId: string
	repeatRule?: RepeatRule
	parentTaskId?: number
}

export type CreateTaskDTO = Omit<
	Task,
	'id' | 'isCompleted' | 'createdAt' | 'updatedAt' | 'parentTaskId'
>

export type UpdateTaskDTO = Partial<
	Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
>
