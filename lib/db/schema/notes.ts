// lib/db/schema/notes.ts
// Drizzle ORM을 사용한 노트 테이블 스키마 정의
// PostgreSQL의 UUID, 텍스트, 타임스탬프 타입을 활용하여 노트 데이터 구조 설계
// Zod 스키마를 자동 생성하여 런타임 타입 검증 제공

import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { relations } from 'drizzle-orm'

export const notes = pgTable('notes', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    title: text('title').notNull().default('제목 없음'),
    content: text('content'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

export const summaries = pgTable('summaries', {
    id: uuid('id').defaultRandom().primaryKey(),
    noteId: uuid('note_id').notNull(),
    userId: uuid('user_id').notNull(),
    model: text('model').notNull(), // AI 모델 정보 (예: 'gemini-2.0-flash-001')
    content: text('content').notNull(), // 요약 내용 (JSON 형태)
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
})

export const noteTags = pgTable('note_tags', {
    id: uuid('id').defaultRandom().primaryKey(),
    noteId: uuid('note_id').notNull(),
    userId: uuid('user_id').notNull(),
    tag: text('tag').notNull(), // 태그 텍스트
    model: text('model').notNull(), // AI 모델 정보 (예: 'gemini-2.0-flash-001')
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
})

// Relations 정의
export const notesRelations = relations(notes, ({ many }) => ({
    summaries: many(summaries),
    tags: many(noteTags)
}))

export const summariesRelations = relations(summaries, ({ one }) => ({
    note: one(notes, {
        fields: [summaries.noteId],
        references: [notes.id]
    })
}))

export const noteTagsRelations = relations(noteTags, ({ one }) => ({
    note: one(notes, {
        fields: [noteTags.noteId],
        references: [notes.id]
    })
}))

// Zod 스키마 자동 생성 - 런타임 타입 검증용
export const insertNoteSchema = createInsertSchema(notes)
export const selectNoteSchema = createSelectSchema(notes)
export const insertSummarySchema = createInsertSchema(summaries)
export const selectSummarySchema = createSelectSchema(summaries)
export const insertNoteTagSchema = createInsertSchema(noteTags)
export const selectNoteTagSchema = createSelectSchema(noteTags)

// TypeScript 타입 추론
export type Note = typeof notes.$inferSelect
export type NewNote = typeof notes.$inferInsert
export type Summary = typeof summaries.$inferSelect
export type NewSummary = typeof summaries.$inferInsert
export type NoteTag = typeof noteTags.$inferSelect
export type NewNoteTag = typeof noteTags.$inferInsert
