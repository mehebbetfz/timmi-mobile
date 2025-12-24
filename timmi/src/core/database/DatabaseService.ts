import * as SQLite from 'expo-sqlite'
import { Category, CreateTaskDTO, Task, UpdateTaskDTO } from './models/Task'

export class DatabaseService {
	private db: SQLite.SQLiteDatabase | null = null
	private isInitialized = false

	async initialize(): Promise<void> {
		if (this.isInitialized) return

		try {
			this.db = SQLite.openDatabaseSync('tasks.db')

			await this.db.execAsync(`PRAGMA journal_mode = WAL;`)

			// 🔍 Проверяем структуру таблицы tasks
			const tableInfo = await this.db.getAllAsync<any>(
				`PRAGMA table_info(tasks)`
			)

			const hasStartTime = tableInfo.some(col => col.name === 'start_time')

			if (!hasStartTime && tableInfo.length > 0) {
				console.warn('⚠️ Old schema detected. Dropping tasks table...')
				await this.db.execAsync(`DROP TABLE IF EXISTS tasks;`)
			}

			// ==================== СОЗДАНИЕ ТАБЛИЦ ====================
			await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        is_custom BOOLEAN DEFAULT 0,
        user_id TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        updated_at INTEGER DEFAULT (strftime('%s', 'now'))
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        voice_message TEXT,
        start_time INTEGER NOT NULL,
        end_time INTEGER,
        notification_id TEXT,
        is_completed BOOLEAN DEFAULT 0,
        category_id TEXT NOT NULL,
        repeat_rule TEXT,
        parent_task_id INTEGER,
        is_recurring_parent BOOLEAN DEFAULT 0,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        updated_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (category_id) REFERENCES categories (id),
        FOREIGN KEY (parent_task_id) REFERENCES tasks (id)
      );
    `)

			// ==================== ИНДЕКСЫ ====================
			await this.db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_tasks_start_time ON tasks(start_time);
      CREATE INDEX IF NOT EXISTS idx_tasks_is_completed ON tasks(is_completed);
      CREATE INDEX IF NOT EXISTS idx_tasks_category_id ON tasks(category_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_parent_task_id ON tasks(parent_task_id);
      CREATE INDEX IF NOT EXISTS idx_categories_is_custom ON categories(is_custom);
    `)

			await this.initializeDefaultCategories()

			this.isInitialized = true
			console.log('✅ Database initialized successfully')
		} catch (error) {
			console.error('❌ Database initialization error:', error)
			throw error
		}
	}

	private async initializeDefaultCategories(): Promise<void> {
		const defaultCategories: Omit<Category, 'createdAt' | 'updatedAt'>[] = [
			{
				id: 'work',
				name: 'Работа',
				icon: 'briefcase-outline',
				color: '#4A90E2',
				isCustom: false,
			},
			{
				id: 'personal',
				name: 'Личное',
				icon: 'person-outline',
				color: '#7ED321',
				isCustom: false,
			},
			{
				id: 'health',
				name: 'Здоровье',
				icon: 'heart-outline',
				color: '#E24A4A',
				isCustom: false,
			},
			{
				id: 'shopping',
				name: 'Покупки',
				icon: 'cart-outline',
				color: '#F5A623',
				isCustom: false,
			},
			{
				id: 'home',
				name: 'Дом',
				icon: 'home-outline',
				color: '#9013FE',
				isCustom: false,
			},
			{
				id: 'other',
				name: 'Другое',
				icon: 'ellipsis-horizontal',
				color: '#8E8E93',
				isCustom: false,
			},
		]

		const now = Math.floor(Date.now() / 1000)

		for (const category of defaultCategories) {
			try {
				// Проверяем, существует ли уже категория
				const existing = await this.db!.getFirstAsync<{ id: string }>(
					'SELECT id FROM categories WHERE id = ?',
					category.id
				)

				if (!existing) {
					await this.db!.runAsync(
						`INSERT INTO categories (id, name, icon, color, is_custom, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
						category.id,
						category.name,
						category.icon,
						category.color,
						0, // is_custom = false
						now,
						now
					)
				}
			} catch (error) {
				console.error(`Error initializing category ${category.id}:`, error)
			}
		}
	}

	// ==================== МЕТОДЫ ДЛЯ КАТЕГОРИЙ ====================
	async getCategories(): Promise<Category[]> {
		this.ensureInitialized()

		try {
			const rows = await this.db!.getAllAsync<any>(
				'SELECT * FROM categories ORDER BY is_custom ASC, name ASC'
			)

			return rows.map(row => this.mapRowToCategory(row))
		} catch (error) {
			console.error('Error getting categories:', error)
			return []
		}
	}

	async getCustomCategories(): Promise<Category[]> {
		this.ensureInitialized()

		try {
			const rows = await this.db!.getAllAsync<any>(
				'SELECT * FROM categories WHERE is_custom = 1 ORDER BY name ASC'
			)

			return rows.map(row => this.mapRowToCategory(row))
		} catch (error) {
			console.error('Error getting custom categories:', error)
			return []
		}
	}

	async saveCustomCategory(
		category: Omit<Category, 'createdAt' | 'updatedAt'>
	): Promise<Category> {
		this.ensureInitialized()

		const now = Math.floor(Date.now() / 1000)
		const categoryId = category.id || `custom_${Date.now()}`

		await this.db!.runAsync(
			`INSERT INTO categories (id, name, icon, color, is_custom, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
			categoryId,
			category.name,
			category.icon,
			category.color,
			1, // is_custom = true
			now,
			now
		)

		const savedCategory = await this.getCategoryById(categoryId)
		if (!savedCategory) {
			throw new Error('Failed to save category')
		}

		return savedCategory
	}

	async getCategoryById(id: string): Promise<Category | null> {
		this.ensureInitialized()

		try {
			const row = await this.db!.getFirstAsync<any>(
				'SELECT * FROM categories WHERE id = ?',
				id
			)

			if (!row) return null

			return this.mapRowToCategory(row)
		} catch (error) {
			console.error('Error getting category by id:', error)
			return null
		}
	}

	async updateCategory(
		id: string,
		updates: Partial<Category>
	): Promise<boolean> {
		this.ensureInitialized()

		// Не позволяем обновлять дефолтные категории
		const category = await this.getCategoryById(id)
		if (!category || !category.isCustom) {
			throw new Error('Cannot update default categories')
		}

		const dbUpdates: Record<string, any> = {}

		if (updates.name !== undefined) dbUpdates.name = updates.name
		if (updates.icon !== undefined) dbUpdates.icon = updates.icon
		if (updates.color !== undefined) dbUpdates.color = updates.color

		// Обновляем время
		dbUpdates.updated_at = Math.floor(Date.now() / 1000)

		const fields = Object.keys(dbUpdates)
		const setParts = fields.map(f => `${f} = ?`).join(', ')
		const values = fields.map(f => dbUpdates[f])
		values.push(id)

		try {
			const result = await this.db!.runAsync(
				`UPDATE categories SET ${setParts} WHERE id = ? AND is_custom = 1`,
				...values
			)

			return result.changes > 0
		} catch (error) {
			console.error('Error updating category:', error)
			throw error
		}
	}

	async deleteCustomCategory(categoryId: string): Promise<boolean> {
		this.ensureInitialized()

		// Проверяем, используется ли категория в задачах
		const tasksUsingCategory = await this.db!.getFirstAsync<{ count: number }>(
			'SELECT COUNT(*) as count FROM tasks WHERE category_id = ?',
			categoryId
		)

		if (tasksUsingCategory && tasksUsingCategory.count > 0) {
			throw new Error('Cannot delete category that is used by tasks')
		}

		try {
			const result = await this.db!.runAsync(
				'DELETE FROM categories WHERE id = ? AND is_custom = 1',
				categoryId
			)

			return result.changes > 0
		} catch (error) {
			console.error('Error deleting category:', error)
			throw error
		}
	}

	private mapRowToCategory(row: any): Category {
		return {
			id: row.id,
			name: row.name,
			icon: row.icon,
			color: row.color,
			isCustom: Boolean(row.is_custom),
			userId: row.user_id || undefined,
			createdAt: new Date(row.created_at * 1000),
			updatedAt: new Date(row.updated_at * 1000),
		}
	}

	// ==================== МЕТОДЫ ДЛЯ ЗАДАЧ ====================
	async createTask(taskData: CreateTaskDTO): Promise<Task> {
		this.ensureInitialized()

		// Проверяем, есть ли правило повторения
		const isRecurring =
			taskData.repeatRule && taskData.repeatRule.type !== 'none'

		if (isRecurring) {
			return this.createRecurringTask(taskData)
		}

		// Создаем одиночную задачу
		const now = Math.floor(Date.now() / 1000)
		const result = await this.db!.runAsync(
			`INSERT INTO tasks 
       (title, description, voice_message, start_time, end_time,
        notification_id, category_id, repeat_rule, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			taskData.title,
			taskData.description || null,
			taskData.voiceMessage || null,
			Math.floor(taskData.startTime.getTime() / 1000),
			taskData.endTime ? Math.floor(taskData.endTime.getTime() / 1000) : null,
			taskData.notificationId || null,
			taskData.categoryId,
			taskData.repeatRule ? JSON.stringify(taskData.repeatRule) : null,
			now,
			now
		)

		// Получаем созданную задачу
		const task = await this.getTaskById(result.lastInsertRowId)
		if (!task) {
			throw new Error('Failed to create task')
		}

		return task
	}

	private async createRecurringTask(taskData: CreateTaskDTO): Promise<Task> {
		this.ensureInitialized()
		const now = Math.floor(Date.now() / 1000)
		const repeatRule = taskData.repeatRule!

		// Создаем родительскую задачу для отслеживания повторений
		const parentResult = await this.db!.runAsync(
			`INSERT INTO tasks 
       (title, description, voice_message, start_time, end_time,
        notification_id, category_id, repeat_rule, is_recurring_parent, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
			taskData.title,
			taskData.description || null,
			taskData.voiceMessage || null,
			Math.floor(taskData.startTime.getTime() / 1000),
			taskData.endTime ? Math.floor(taskData.endTime.getTime() / 1000) : null,
			taskData.notificationId || null,
			taskData.categoryId,
			JSON.stringify(repeatRule),
			now,
			now
		)

		const parentId = parentResult.lastInsertRowId

		// Создаем первую задачу в серии
		const firstTaskResult = await this.db!.runAsync(
			`INSERT INTO tasks 
       (title, description, voice_message, start_time, end_time,
        notification_id, category_id, repeat_rule, parent_task_id, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			taskData.title,
			taskData.description || null,
			taskData.voiceMessage || null,
			Math.floor(taskData.startTime.getTime() / 1000),
			taskData.endTime ? Math.floor(taskData.endTime.getTime() / 1000) : null,
			taskData.notificationId || null,
			taskData.categoryId,
			JSON.stringify(repeatRule),
			parentId,
			now,
			now
		)

		const task = await this.getTaskById(firstTaskResult.lastInsertRowId)
		if (!task) {
			throw new Error('Failed to create recurring task')
		}

		return task
	}

	async getTaskById(id: number): Promise<Task | null> {
		this.ensureInitialized()

		try {
			const row = await this.db!.getFirstAsync<any>(
				`SELECT * FROM tasks WHERE id = ?`,
				id
			)

			if (!row) return null

			return this.mapRowToTask(row)
		} catch (error) {
			console.error('Error getting task by id:', error)
			return null
		}
	}

	async getTasks(filters?: {
		completed?: boolean
		fromDate?: Date
		toDate?: Date
		categoryId?: string
	}): Promise<Task[]> {
		this.ensureInitialized()

		let query = 'SELECT * FROM tasks WHERE 1=1'
		const args: any[] = []

		if (filters?.completed !== undefined) {
			query += ' AND is_completed = ?'
			args.push(filters.completed ? 1 : 0)
		}

		if (filters?.fromDate) {
			query += ' AND start_time >= ?'
			args.push(Math.floor(filters.fromDate.getTime() / 1000))
		}

		if (filters?.toDate) {
			query += ' AND start_time <= ?'
			args.push(Math.floor(filters.toDate.getTime() / 1000))
		}

		if (filters?.categoryId) {
			query += ' AND category_id = ?'
			args.push(filters.categoryId)
		}

		// Исключаем родительские задачи повторений
		query += ' AND is_recurring_parent = 0'

		query += ' ORDER BY start_time ASC'

		try {
			const rows = await this.db!.getAllAsync<any>(query, args)
			return rows.map(row => this.mapRowToTask(row))
		} catch (error) {
			console.error('Error getting tasks:', error)
			return []
		}
	}

	async getTasksByDate(date: Date): Promise<Task[]> {
		this.ensureInitialized()

		const startOfDay = new Date(date)
		startOfDay.setHours(0, 0, 0, 0)

		const endOfDay = new Date(date)
		endOfDay.setHours(23, 59, 59, 999)

		try {
			const rows = await this.db!.getAllAsync<any>(
				`SELECT * FROM tasks 
         WHERE start_time >= ? 
         AND start_time <= ?
         AND is_completed = 0
         AND is_recurring_parent = 0
         ORDER BY start_time ASC`,
				Math.floor(startOfDay.getTime() / 1000),
				Math.floor(endOfDay.getTime() / 1000)
			)

			return rows.map(row => this.mapRowToTask(row))
		} catch (error) {
			console.error('Error getting tasks by date:', error)
			return []
		}
	}

	async getOverdueTasks(): Promise<Task[]> {
		this.ensureInitialized()

		const now = Math.floor(Date.now() / 1000)

		try {
			const rows = await this.db!.getAllAsync<any>(
				`SELECT * FROM tasks 
         WHERE start_time < ? 
         AND is_completed = 0
         AND is_recurring_parent = 0
         ORDER BY start_time ASC`,
				now
			)

			return rows.map(row => this.mapRowToTask(row))
		} catch (error) {
			console.error('Error getting overdue tasks:', error)
			return []
		}
	}

	async updateTask(id: number, updates: UpdateTaskDTO): Promise<boolean> {
		this.ensureInitialized()

		// Преобразуем camelCase в snake_case для БД
		const dbUpdates: Record<string, any> = {}

		Object.keys(updates).forEach(key => {
			if (key === 'isCompleted') {
				dbUpdates['is_completed'] = updates[key] ? 1 : 0
			} else if (key === 'voiceMessage') {
				dbUpdates['voice_message'] = updates[key]
			} else if (key === 'startTime') {
				dbUpdates['start_time'] = updates[key]
					? Math.floor((updates[key] as Date).getTime() / 1000)
					: null
			} else if (key === 'endTime') {
				dbUpdates['end_time'] = updates[key]
					? Math.floor((updates[key] as Date).getTime() / 1000)
					: null
			} else if (key === 'notificationId') {
				dbUpdates['notification_id'] = updates[key]
			} else if (key === 'categoryId') {
				dbUpdates['category_id'] = updates[key]
			} else if (key === 'repeatRule') {
				dbUpdates['repeat_rule'] = updates[key]
					? JSON.stringify(updates[key])
					: null
			} else if (key === 'parentTaskId') {
				dbUpdates['parent_task_id'] = updates[key]
			} else {
				dbUpdates[key] = updates[key as keyof UpdateTaskDTO]
			}
		})

		// Убираем undefined значения
		Object.keys(dbUpdates).forEach(key => {
			if (dbUpdates[key] === undefined) {
				delete dbUpdates[key]
			}
		})

		if (Object.keys(dbUpdates).length === 0) {
			return false
		}

		// Добавляем время обновления
		dbUpdates['updated_at'] = Math.floor(Date.now() / 1000)

		const fields = Object.keys(dbUpdates)
		const setParts = fields.map(f => `${f} = ?`).join(', ')
		const values = fields.map(f => dbUpdates[f])
		values.push(id)

		try {
			const result = await this.db!.runAsync(
				`UPDATE tasks SET ${setParts} WHERE id = ?`,
				...values
			)

			return result.changes > 0
		} catch (error) {
			console.error('Error updating task:', error)
			throw error
		}
	}

	async completeTask(id: number): Promise<boolean> {
		this.ensureInitialized()

		try {
			const result = await this.db!.runAsync(
				`UPDATE tasks 
         SET is_completed = 1, updated_at = ? 
         WHERE id = ?`,
				Math.floor(Date.now() / 1000),
				id
			)

			return result.changes > 0
		} catch (error) {
			console.error('Error completing task:', error)
			throw error
		}
	}

	async uncompleteTask(id: number): Promise<boolean> {
		this.ensureInitialized()

		try {
			const result = await this.db!.runAsync(
				`UPDATE tasks 
         SET is_completed = 0, updated_at = ? 
         WHERE id = ?`,
				Math.floor(Date.now() / 1000),
				id
			)

			return result.changes > 0
		} catch (error) {
			console.error('Error uncompleting task:', error)
			throw error
		}
	}

	async deleteTask(id: number): Promise<boolean> {
		this.ensureInitialized()

		try {
			// Проверяем, является ли задача родительской для повторений
			const task = await this.getTaskById(id)
			if (task?.repeatRule && task.repeatRule.type !== 'none') {
				// Если это родительская задача, удаляем все дочерние задачи
				await this.db!.runAsync(
					'DELETE FROM tasks WHERE parent_task_id = ? OR id = ?',
					id,
					id
				)
				return true
			}

			const result = await this.db!.runAsync(
				'DELETE FROM tasks WHERE id = ?',
				id
			)
			return result.changes > 0
		} catch (error) {
			console.error('Error deleting task:', error)
			throw error
		}
	}

	async deleteCompletedTasks(): Promise<number> {
		this.ensureInitialized()

		try {
			const result = await this.db!.runAsync(
				'DELETE FROM tasks WHERE is_completed = 1 AND is_recurring_parent = 0'
			)
			return result.changes
		} catch (error) {
			console.error('Error deleting completed tasks:', error)
			throw error
		}
	}

	private mapRowToTask(row: any): Task {
		return {
			id: row.id,
			title: row.title,
			description: row.description || undefined,
			voiceMessage: row.voice_message || undefined,
			startTime: new Date(row.start_time * 1000),
			endTime: row.end_time ? new Date(row.end_time * 1000) : undefined,
			notificationId: row.notification_id || undefined,
			isCompleted: Boolean(row.is_completed),
			createdAt: new Date(row.created_at * 1000),
			updatedAt: new Date(row.updated_at * 1000),
			categoryId: row.category_id,
			repeatRule: row.repeat_rule ? JSON.parse(row.repeat_rule) : undefined,
			parentTaskId: row.parent_task_id || undefined,
		}
	}

	async clearDatabase(): Promise<void> {
		this.ensureInitialized()

		try {
			await this.db!.execAsync(`
        DROP TABLE IF EXISTS tasks;
        DROP TABLE IF EXISTS categories;
        DROP INDEX IF EXISTS idx_tasks_start_time;
        DROP INDEX IF EXISTS idx_tasks_is_completed;
        DROP INDEX IF EXISTS idx_tasks_category_id;
        DROP INDEX IF EXISTS idx_tasks_parent_task_id;
        DROP INDEX IF EXISTS idx_categories_is_custom;
      `)

			this.isInitialized = false
			await this.initialize()
			console.log('✅ Database cleared and reinitialized')
		} catch (error) {
			console.error('Error clearing database:', error)
			throw error
		}
	}

	private ensureInitialized(): void {
		if (!this.db || !this.isInitialized) {
			throw new Error('Database not initialized. Call initialize() first.')
		}
	}

	// Вспомогательный метод для отладки
	async getTableInfo(): Promise<void> {
		this.ensureInitialized()

		try {
			const tables = ['tasks', 'categories']
			for (const table of tables) {
				const info = await this.db!.getAllAsync<any>(
					`PRAGMA table_info(${table})`
				)
				console.log(`📊 Table structure for ${table}:`, info)

				const count = await this.db!.getFirstAsync<{ count: number }>(
					`SELECT COUNT(*) as count FROM ${table}`
				)
				console.log(`📊 Total rows in ${table}: ${count?.count || 0}`)
			}
		} catch (error) {
			console.error('Error getting table info:', error)
		}
	}
}

export const databaseService = new DatabaseService()
