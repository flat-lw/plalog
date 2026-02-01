import { useState, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { MapPin, Calendar, Search, X } from 'lucide-react'
import { db } from '@/db/database'
import { Modal, Button, Select, Input, Checkbox } from '@/components/ui'
import { plantRepository } from '@/db/repositories'
import { useToast } from '@/hooks/useToast'

interface BulkLocationChangeModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export function BulkLocationChangeModal({
  isOpen,
  onClose,
  onSuccess,
}: BulkLocationChangeModalProps) {
  const { showToast } = useToast()
  const [selectedPlantIds, setSelectedPlantIds] = useState<Set<string>>(new Set())
  const [newLocationId, setNewLocationId] = useState('')
  const [useCustomTimestamp, setUseCustomTimestamp] = useState(false)
  const [customTimestamp, setCustomTimestamp] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const plants = useLiveQuery(() => db.plants.filter((p) => p.isActive && !p.isDead).toArray())
  const locations = useLiveQuery(() => db.locations.toArray())

  // 検索フィルタリング
  const filteredPlants = useMemo(() => {
    if (!plants) return []
    if (!searchQuery.trim()) return plants
    return plants.filter((plant) =>
      plant.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [plants, searchQuery])

  const locationOptions = useMemo(() => {
    if (!locations) return []
    return locations.map((loc) => ({
      value: loc.id,
      label: loc.name,
    }))
  }, [locations])

  const getLocationName = (locationId?: string) => {
    if (!locationId || !locations) return 'なし'
    return locations.find((l) => l.id === locationId)?.name || 'なし'
  }

  const handleTogglePlant = (plantId: string) => {
    setSelectedPlantIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(plantId)) {
        newSet.delete(plantId)
      } else {
        newSet.add(plantId)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (!filteredPlants) return
    if (selectedPlantIds.size === filteredPlants.length) {
      setSelectedPlantIds(new Set())
    } else {
      setSelectedPlantIds(new Set(filteredPlants.map((p) => p.id)))
    }
  }

  const handleSubmit = async () => {
    if (selectedPlantIds.size === 0) {
      showToast('植物を選択してください', 'error')
      return
    }

    if (!newLocationId) {
      showToast('移動先の場所を選択してください', 'error')
      return
    }

    setIsSubmitting(true)
    try {
      let timestamp: Date | undefined
      if (useCustomTimestamp && customTimestamp) {
        timestamp = new Date(customTimestamp)
      }

      await plantRepository.bulkChangeLocation({
        plantIds: Array.from(selectedPlantIds),
        newLocationId,
        timestamp,
      })

      const locationName = getLocationName(newLocationId)
      showToast(`${selectedPlantIds.size}件の植物を「${locationName}」に移動しました`)

      // リセット
      setSelectedPlantIds(new Set())
      setNewLocationId('')
      setUseCustomTimestamp(false)
      setCustomTimestamp('')
      setSearchQuery('')

      onSuccess?.()
      onClose()
    } catch (error) {
      console.error('一括場所変更エラー:', error)
      showToast('場所の変更に失敗しました', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setSelectedPlantIds(new Set())
    setNewLocationId('')
    setUseCustomTimestamp(false)
    setCustomTimestamp('')
    setSearchQuery('')
    onClose()
  }

  // 現在の日時をdatetime-local形式で取得
  const getCurrentDateTimeLocal = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="一括場所変更">
      <div className="space-y-4">
        {/* 移動先の場所選択 */}
        <div className="flex items-center gap-2 mb-2">
          <MapPin size={18} className="text-gray-500" />
          <span className="font-medium text-gray-700">移動先の場所</span>
        </div>
        <Select
          options={locationOptions}
          placeholder="場所を選択"
          value={newLocationId}
          onChange={(e) => setNewLocationId(e.target.value)}
        />

        {/* 日時指定 */}
        <div className="border-t pt-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={18} className="text-gray-500" />
            <span className="font-medium text-gray-700">移動日時</span>
          </div>
          <div className="space-y-2">
            <Checkbox
              label="日時を手動で指定する"
              checked={useCustomTimestamp}
              onChange={(e) => {
                setUseCustomTimestamp(e.target.checked)
                if (e.target.checked && !customTimestamp) {
                  setCustomTimestamp(getCurrentDateTimeLocal())
                }
              }}
            />
            {useCustomTimestamp && (
              <Input
                type="datetime-local"
                value={customTimestamp}
                onChange={(e) => setCustomTimestamp(e.target.value)}
              />
            )}
            {!useCustomTimestamp && (
              <p className="text-sm text-gray-500">現在の日時が使用されます</p>
            )}
          </div>
        </div>

        {/* 植物選択 */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-700">
              移動する植物を選択 ({selectedPlantIds.size}件選択中)
            </span>
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              {filteredPlants && selectedPlantIds.size === filteredPlants.length
                ? '全て解除'
                : '全て選択'}
            </button>
          </div>

          {/* 検索フィールド */}
          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="植物を検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto border rounded-lg">
            {!filteredPlants || filteredPlants.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                {searchQuery ? '該当する植物がありません' : '植物がありません'}
              </div>
            ) : (
              filteredPlants.map((plant) => (
                <label
                  key={plant.id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                >
                  <input
                    type="checkbox"
                    checked={selectedPlantIds.has(plant.id)}
                    onChange={() => handleTogglePlant(plant.id)}
                    className="w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{plant.name}</p>
                    <p className="text-sm text-gray-500 truncate">
                      現在: {getLocationName(plant.currentLocationId)}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>

        {/* ボタン */}
        <div className="flex gap-3 pt-4 border-t">
          <Button
            variant="secondary"
            onClick={handleClose}
            className="flex-1"
            disabled={isSubmitting}
          >
            キャンセル
          </Button>
          <Button
            onClick={handleSubmit}
            className="flex-1"
            disabled={isSubmitting || selectedPlantIds.size === 0 || !newLocationId}
          >
            {isSubmitting ? '処理中...' : `${selectedPlantIds.size}件を移動`}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
