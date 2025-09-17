// components/notes/tag-editor.tsx
// 기존 태그를 수정하거나 새로운 태그를 추가하는 컴포넌트
// 태그 편집, 추가, 삭제 기능을 제공
// 관련 파일: lib/ai/actions.ts, lib/notes/tag-queries.ts

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tag, Edit2, Plus, X, Save, Loader2 } from 'lucide-react'
import { updateNoteTags, generateNoteTags, deleteTag } from '@/lib/ai/actions'
import { NoteTag } from '@/lib/db/schema/notes'

interface TagEditorProps {
  noteId: string
  noteContent: string
  existingTags: NoteTag[]
  onTagsUpdated: (tags: NoteTag[]) => void
}

export function TagEditor({ noteId, noteContent, existingTags, onTagsUpdated }: TagEditorProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newTag, setNewTag] = useState('')
  const [editedTags, setEditedTags] = useState<string[]>(existingTags.map(t => t.tag))
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleEdit = () => {
    setIsEditing(true)
    setEditedTags(existingTags.map(t => t.tag))
    setMessage(null)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditedTags(existingTags.map(t => t.tag))
    setNewTag('')
    setMessage(null)
  }

  const handleAddTag = () => {
    if (newTag.trim() && !editedTags.includes(newTag.trim())) {
      setEditedTags([...editedTags, newTag.trim()])
      setNewTag('')
    }
  }

  const handleRemoveTag = (index: number) => {
    setEditedTags(editedTags.filter((_, i) => i !== index))
  }

  const handleDeleteTag = async (tagId: string) => {
    try {
      const result = await deleteTag(tagId)
      
      if (result.success) {
        // UI에서 해당 태그 제거
        const updatedTags = existingTags.filter(tag => tag.id !== tagId)
        onTagsUpdated(updatedTags)
        setMessage({
          type: 'success',
          text: '태그가 삭제되었습니다.'
        })
      } else {
        setMessage({
          type: 'error',
          text: result.error
        })
      }
    } catch (error) {
      console.error('Tag deletion error:', error)
      setMessage({
        type: 'error',
        text: '태그 삭제 중 오류가 발생했습니다.'
      })
    }
  }

  const handleGenerateTags = async () => {
    if (noteContent.length < 30) {
      setMessage({
        type: 'error',
        text: '태그를 생성하려면 노트 내용이 최소 30자 이상이어야 합니다.'
      })
      return
    }

    setIsGenerating(true)
    setMessage(null)

    try {
      const result = await generateNoteTags(noteContent)
      
      if (result.success) {
        const newTags = result.data.filter(tag => !editedTags.includes(tag))
        setEditedTags([...editedTags, ...newTags])
        setMessage({
          type: 'success',
          text: `${result.data.length}개의 태그가 생성되었습니다.`
        })
      } else {
        setMessage({
          type: 'error',
          text: result.error
        })
      }
    } catch (error) {
      console.error('Tag generation error:', error)
      setMessage({
        type: 'error',
        text: '태그 생성 중 오류가 발생했습니다.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (editedTags.length === 0) {
      setMessage({
        type: 'error',
        text: '최소 하나의 태그가 필요합니다.'
      })
      return
    }

    setIsSaving(true)
    setMessage(null)

    try {
      const result = await updateNoteTags(noteId, editedTags)
      
      if (result.success) {
        // NoteTag 형태로 변환
        const noteTags: NoteTag[] = result.data.tags.map((tag, index) => ({
          id: `${noteId}-${index}`,
          noteId,
          userId: '',
          tag,
          model: result.data.model,
          createdAt: result.data.createdAt
        }))

        onTagsUpdated(noteTags)
        setIsEditing(false)
        setMessage({
          type: 'success',
          text: '태그가 성공적으로 저장되었습니다.'
        })
      } else {
        setMessage({
          type: 'error',
          text: result.error
        })
      }
    } catch (error) {
      console.error('Tag save error:', error)
      setMessage({
        type: 'error',
        text: '태그 저장 중 오류가 발생했습니다.'
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (!isEditing) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              AI 태그
            </CardTitle>
            <Button
              onClick={handleEdit}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <Edit2 className="w-3 h-3 mr-1" />
              수정
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            {/* 기존 태그 표시 */}
            <div className="flex flex-wrap gap-2">
              {existingTags.map((tagItem) => (
                <span
                  key={tagItem.id}
                  className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {tagItem.tag}
                  <button
                    onClick={() => handleDeleteTag(tagItem.id)}
                    className="ml-2 hover:bg-blue-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            태그 편집
          </CardTitle>
          <div className="flex gap-2">
            <Button
              onClick={handleCancel}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              취소
            </Button>
            <Button
              onClick={handleSave}
              size="sm"
              className="text-xs"
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Save className="w-3 h-3 mr-1" />
              )}
              저장
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {/* 태그 목록 */}
          <div className="flex flex-wrap gap-2">
            {editedTags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {tag}
                <button
                  onClick={() => handleRemoveTag(index)}
                  className="ml-2 hover:bg-blue-200 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {/* 새 태그 추가 */}
          <div className="flex gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="새 태그 입력..."
              className="text-sm"
              onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <Button
              onClick={handleAddTag}
              size="sm"
              variant="outline"
              disabled={!newTag.trim()}
            >
              <Plus className="w-3 h-3 mr-1" />
              추가
            </Button>
          </div>

          {/* AI 태그 생성 */}
          <div className="flex gap-2">
            <Button
              onClick={handleGenerateTags}
              variant="outline"
              size="sm"
              disabled={isGenerating || noteContent.length < 30}
              className="text-xs"
            >
              {isGenerating ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Tag className="w-3 h-3 mr-1" />
              )}
              AI 태그 생성
            </Button>
            {noteContent.length < 30 && (
              <span className="text-xs text-gray-500">
                최소 30자 이상 필요
              </span>
            )}
          </div>

          {/* 메시지 표시 */}
          {message && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <span>{message.text}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
