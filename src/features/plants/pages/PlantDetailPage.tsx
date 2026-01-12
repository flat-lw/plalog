import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Droplets, Flower2, Calendar, ChevronRight, FileDown, Split } from 'lucide-react'
import { db } from '@/db/database'
import { Header, PageLayout } from '@/components/layout'
import { Button, Modal } from '@/components/ui'
import { PlantForm, type PlantFormData } from '@/features/plants'
import { PlantDivisionModal } from '@/features/plants/components/PlantDivisionModal'
import { WateringTab } from '@/features/watering/components/WateringTab'
import { FloweringTab } from '@/features/flowering/components/FloweringTab'
import { GrowthEventTab } from '@/features/growth-events/components/GrowthEventTab'
import { plantRepository, growthEventRepository } from '@/db/repositories'
import { useToast } from '@/hooks/useToast'
import { formatDate } from '@/utils/date'
import type { Plant } from '@/db/models'

type TabType = 'watering' | 'flowering' | 'events'

export function PlantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<TabType>('watering')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDivisionModalOpen, setIsDivisionModalOpen] = useState(false)
  const [stablePlant, setStablePlant] = useState<Plant | null>(null)

  const plant = useLiveQuery(async () => {
    if (!id) return undefined
    const p = await db.plants.get(id)
    if (!p) return null

    // 日付データをDateオブジェクトに変換（文字列の場合に対応）
    return {
      ...p,
      plantedAt: p.plantedAt ? new Date(p.plantedAt) : undefined,
      acquiredAt: p.acquiredAt ? new Date(p.acquiredAt) : undefined,
      createdAt: new Date(p.createdAt),
      updatedAt: new Date(p.updatedAt),
      inheritedFrom: p.inheritedFrom ? {
        ...p.inheritedFrom,
        importedAt: new Date(p.inheritedFrom.importedAt),
      } : undefined,
    }
  }, [id])

  const location = useLiveQuery(async () => {
    if (!stablePlant?.currentLocationId) return undefined
    const loc = await db.locations.get(stablePlant.currentLocationId)
    if (!loc) return null

    // 日付データをDateオブジェクトに変換（文字列の場合に対応）
    return {
      ...loc,
      createdAt: new Date(loc.createdAt),
      updatedAt: new Date(loc.updatedAt),
    }
  }, [stablePlant?.currentLocationId])

  // 親植物（株分け元）を取得
  const parentPlant = useLiveQuery(async () => {
    if (!stablePlant?.parentPlantId) return undefined
    const p = await db.plants.get(stablePlant.parentPlantId)
    if (!p) return null
    return p
  }, [stablePlant?.parentPlantId])

  // 子植物（株分けで作成された植物）を取得
  const childPlants = useLiveQuery(async () => {
    if (!stablePlant?.id) return []
    return plantRepository.getChildPlants(stablePlant.id)
  }, [stablePlant?.id])

  // plantが有効な値の時のみstablePlantを更新
  useEffect(() => {
    console.log('[PlantDetailPage] plant changed:', plant ? 'valid object' : plant)
    if (plant) {
      setStablePlant(plant)
      console.log('[PlantDetailPage] stablePlant updated')
    } else if (plant === null) {
      // データが存在しない場合はstablePlantもnullにする
      setStablePlant(null)
      console.log('[PlantDetailPage] plant is null, cleared stablePlant')
    }
  }, [plant])

  // useLiveQueryの初期undefined状態と、データが存在しない状態を区別
  // plantがundefinedでない（nullまたは有効なオブジェクト）場合、クエリは完了している
  const isLoading = plant === undefined && stablePlant === null

  if (isLoading) {
    return (
      <>
        <Header title="読み込み中..." showBack />
        <PageLayout>
          <div className="text-center text-gray-500 py-8">読み込み中...</div>
        </PageLayout>
      </>
    )
  }

  // データが存在しない場合（plantがnullまたはstablePlantがnull）
  if (!stablePlant) {
    return (
      <>
        <Header title="植物詳細" showBack />
        <PageLayout>
          <div className="text-center text-gray-500 py-8">植物が見つかりません</div>
        </PageLayout>
      </>
    )
  }

  const handleUpdate = async (data: PlantFormData) => {
    // 場所が変更されたか確認
    const locationChanged = stablePlant.currentLocationId !== data.currentLocationId

    if (locationChanged) {
      // 変更前後の場所名を取得
      const oldLocationName = stablePlant.currentLocationId
        ? (await db.locations.get(stablePlant.currentLocationId))?.name || '不明'
        : 'なし'
      const newLocationName = data.currentLocationId
        ? (await db.locations.get(data.currentLocationId))?.name || '不明'
        : 'なし'

      // 場所変更イベントを記録
      await growthEventRepository.create({
        plantId: stablePlant.id,
        timestamp: new Date(),
        eventType: 'location_change',
        notes: `${oldLocationName} → ${newLocationName}`,
      })
    }

    await plantRepository.update(stablePlant.id, data)
    setIsEditModalOpen(false)
    showToast('植物を更新しました')
  }

  const handleDelete = async () => {
    if (confirm('この植物を削除しますか？')) {
      await plantRepository.delete(stablePlant.id)
      showToast('植物を削除しました')
      navigate('/plants')
    }
  }

  const handleDivisionSuccess = (newPlantId: string) => {
    showToast('株分けが完了しました')
    navigate(`/plants/${newPlantId}`)
  }

  const tabs = [
    { id: 'watering' as const, label: '水やり', icon: Droplets },
    { id: 'flowering' as const, label: '開花', icon: Flower2 },
    { id: 'events' as const, label: 'イベント', icon: Calendar },
  ]

  return (
    <>
      <Header
        title={stablePlant.name}
        showBack
        rightAction={
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setIsDivisionModalOpen(true)}
              title="株分け"
            >
              <Split size={16} />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/plants/${stablePlant.id}/passport`)}
            >
              <FileDown size={16} />
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setIsEditModalOpen(true)}>
              編集
            </Button>
          </div>
        }
      />
      <PageLayout noPadding>
        {/* 植物情報 */}
        <div className="p-4 bg-white border-b">
          {stablePlant.isDead && (
            <p className="text-sm text-gray-500 mb-1">☠️ 枯死済み</p>
          )}
          {stablePlant.species && (
            <button
              onClick={() => navigate(`/species/${encodeURIComponent(stablePlant.species!)}`)}
              className="flex items-center text-sm text-primary-600 hover:text-primary-700 hover:underline"
            >
              種名: {stablePlant.species}
              <ChevronRight size={16} className="ml-1" />
            </button>
          )}
          {location && (
            <button
              onClick={() => navigate(`/locations/${location.id}`)}
              className="flex items-center text-sm text-primary-600 hover:text-primary-700 hover:underline"
            >
              場所: {location.name}
              <ChevronRight size={16} className="ml-1" />
            </button>
          )}
          {stablePlant.acquiredAt && (
            <p className="text-sm text-gray-600">入手日: {formatDate(stablePlant.acquiredAt)}</p>
          )}
          {stablePlant.notes && (
            <p className="text-sm text-gray-600 mt-2">{stablePlant.notes}</p>
          )}

          {/* 株分け元植物 */}
          {parentPlant && (
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-gray-500 mb-1">株分け元</p>
              <button
                onClick={() => navigate(`/plants/${parentPlant.id}`)}
                className="flex items-center text-sm text-primary-600 hover:text-primary-700 hover:underline"
              >
                {parentPlant.name}
                <ChevronRight size={16} className="ml-1" />
              </button>
              {stablePlant.dividedAt && (
                <p className="text-xs text-gray-500 mt-1">
                  株分け日: {formatDate(new Date(stablePlant.dividedAt))}
                </p>
              )}
            </div>
          )}

          {/* 株分けされた植物 */}
          {childPlants && childPlants.length > 0 && (
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs text-gray-500 mb-1">
                株分けで作成した植物 ({childPlants.length})
              </p>
              <div className="space-y-1">
                {childPlants.map((child) => (
                  <button
                    key={child.id}
                    onClick={() => navigate(`/plants/${child.id}`)}
                    className="flex items-center text-sm text-primary-600 hover:text-primary-700 hover:underline"
                  >
                    {child.name}
                    <ChevronRight size={16} className="ml-1" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* タブ */}
        <div className="flex border-b bg-white">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-500'
                  : 'border-transparent text-gray-500'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* タブコンテンツ */}
        <div className="p-4">
          {activeTab === 'watering' && <WateringTab plantId={stablePlant.id} />}
          {activeTab === 'flowering' && <FloweringTab plantId={stablePlant.id} />}
          {activeTab === 'events' && <GrowthEventTab plantId={stablePlant.id} />}
        </div>
      </PageLayout>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="植物を編集"
      >
        <PlantForm
          plant={stablePlant}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditModalOpen(false)}
        />
        <div className="mt-4 pt-4 border-t">
          <Button variant="danger" onClick={handleDelete} className="w-full">
            この植物を削除
          </Button>
        </div>
      </Modal>

      <PlantDivisionModal
        isOpen={isDivisionModalOpen}
        onClose={() => setIsDivisionModalOpen(false)}
        plant={stablePlant}
        onSuccess={handleDivisionSuccess}
      />
    </>
  )
}
