import { useState } from 'react'
import { Modal, Button, Input, TextArea, Checkbox } from '@/components/ui'
import type { Plant } from '@/db/models'
import { plantRepository, DivisionOptions } from '@/db/repositories/plantRepository'

interface PlantDivisionModalProps {
  isOpen: boolean
  onClose: () => void
  plant: Plant
  onSuccess: (newPlantId: string) => void
}

export function PlantDivisionModal({
  isOpen,
  onClose,
  plant,
  onSuccess,
}: PlantDivisionModalProps) {
  const [newPlantName, setNewPlantName] = useState(`${plant.name} (株分け)`)
  const [notes, setNotes] = useState('')
  const [copyWateringLogs, setCopyWateringLogs] = useState(true)
  const [copyGrowthEvents, setCopyGrowthEvents] = useState(true)
  const [copyFloweringRecords, setCopyFloweringRecords] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPlantName.trim()) return

    setIsSubmitting(true)
    try {
      const options: DivisionOptions = {
        newPlantName: newPlantName.trim(),
        copyWateringLogs,
        copyGrowthEvents,
        copyFloweringRecords,
        notes: notes.trim() || undefined,
      }
      const newPlantId = await plantRepository.divide(plant.id, options)
      onSuccess(newPlantId)
      onClose()
    } catch (error) {
      console.error('株分けに失敗しました:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="株分け">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            「{plant.name}」から株分けを行います。
            過去の管理履歴を複製した新しい植物を登録できます。
          </p>
        </div>

        <Input
          label="新しい植物の名前"
          value={newPlantName}
          onChange={(e) => setNewPlantName(e.target.value)}
          placeholder="例: モンステラ 2号"
          required
        />

        <TextArea
          label="メモ"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="株分けに関するメモ"
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">
            複製する履歴を選択
          </p>
          <div className="space-y-2 pl-1">
            <Checkbox
              label="水やり履歴"
              checked={copyWateringLogs}
              onChange={(e) => setCopyWateringLogs(e.target.checked)}
            />
            <Checkbox
              label="成長イベント（播種、発芽、植え替えなど）"
              checked={copyGrowthEvents}
              onChange={(e) => setCopyGrowthEvents(e.target.checked)}
            />
            <Checkbox
              label="開花記録"
              checked={copyFloweringRecords}
              onChange={(e) => setCopyFloweringRecords(e.target.checked)}
            />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="flex-1"
            disabled={isSubmitting}
          >
            キャンセル
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? '株分け中...' : '株分けする'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
