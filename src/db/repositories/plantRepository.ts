import { db } from '../database'
import type { Plant, WateringLog, GrowthEvent, FloweringRecord } from '../models'
import { v4 as uuidv4 } from 'uuid'

export interface BulkLocationChangeOptions {
  plantIds: string[]
  newLocationId: string
  timestamp?: Date
}

export interface DivisionOptions {
  newPlantName: string
  copyWateringLogs?: boolean
  copyGrowthEvents?: boolean
  copyFloweringRecords?: boolean
  notes?: string
}

export const plantRepository = {
  async getAll(): Promise<Plant[]> {
    return db.plants.filter((p) => p.isActive).toArray()
  },

  async getById(id: string): Promise<Plant | undefined> {
    return db.plants.get(id)
  },

  async getByLocationId(locationId: string): Promise<Plant[]> {
    return db.plants
      .where('currentLocationId')
      .equals(locationId)
      .filter((p) => p.isActive)
      .toArray()
  },

  async create(
    data: Omit<Plant, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    const now = new Date()
    const id = uuidv4()
    await db.plants.add({
      ...data,
      id,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    })
    return id
  },

  async update(id: string, data: Partial<Plant>): Promise<void> {
    await db.plants.update(id, {
      ...data,
      updatedAt: new Date(),
    })
  },

  async delete(id: string): Promise<void> {
    await db.plants.update(id, {
      isActive: false,
      updatedAt: new Date(),
    })
  },

  async getChildPlants(parentPlantId: string): Promise<Plant[]> {
    return db.plants
      .where('parentPlantId')
      .equals(parentPlantId)
      .filter((p) => p.isActive)
      .toArray()
  },

  async divide(
    parentPlantId: string,
    options: DivisionOptions
  ): Promise<string> {
    const parentPlant = await db.plants.get(parentPlantId)
    if (!parentPlant) {
      throw new Error('親植物が見つかりません')
    }

    const now = new Date()
    const newPlantId = uuidv4()

    // 新しい植物を作成
    await db.plants.add({
      id: newPlantId,
      name: options.newPlantName,
      species: parentPlant.species,
      currentLocationId: parentPlant.currentLocationId,
      plantedAt: parentPlant.plantedAt,
      acquiredAt: now,
      notes: options.notes,
      isActive: true,
      isDead: false,
      parentPlantId: parentPlantId,
      dividedAt: now,
      createdAt: now,
      updatedAt: now,
    })

    // 水やり履歴を複製
    if (options.copyWateringLogs) {
      const wateringLogs = await db.wateringLogs
        .where('plantId')
        .equals(parentPlantId)
        .toArray()
      const newWateringLogs: WateringLog[] = wateringLogs.map((log) => ({
        ...log,
        id: uuidv4(),
        plantId: newPlantId,
        batchId: undefined, // バッチIDはリセット
      }))
      if (newWateringLogs.length > 0) {
        await db.wateringLogs.bulkAdd(newWateringLogs)
      }
    }

    // 成長イベントを複製（株分けイベントは除く）
    if (options.copyGrowthEvents) {
      const growthEvents = await db.growthEvents
        .where('plantId')
        .equals(parentPlantId)
        .toArray()
      const newGrowthEvents: GrowthEvent[] = growthEvents
        .filter((event) => event.eventType !== 'division')
        .map((event) => ({
          ...event,
          id: uuidv4(),
          plantId: newPlantId,
        }))
      if (newGrowthEvents.length > 0) {
        await db.growthEvents.bulkAdd(newGrowthEvents)
      }
    }

    // 開花記録を複製
    if (options.copyFloweringRecords) {
      const floweringRecords = await db.floweringRecords
        .where('plantId')
        .equals(parentPlantId)
        .toArray()
      const newFloweringRecords: FloweringRecord[] = floweringRecords.map(
        (record) => ({
          ...record,
          id: uuidv4(),
          plantId: newPlantId,
          createdAt: now,
          updatedAt: now,
        })
      )
      if (newFloweringRecords.length > 0) {
        await db.floweringRecords.bulkAdd(newFloweringRecords)
      }
    }

    // 親植物に株分けイベントを記録
    await db.growthEvents.add({
      id: uuidv4(),
      plantId: parentPlantId,
      timestamp: now,
      eventType: 'division',
      notes: `「${options.newPlantName}」を株分け`,
    })

    // 新しい植物に株分けイベントを記録
    await db.growthEvents.add({
      id: uuidv4(),
      plantId: newPlantId,
      timestamp: now,
      eventType: 'division',
      notes: `「${parentPlant.name}」から株分け`,
    })

    return newPlantId
  },

  async bulkChangeLocation(options: BulkLocationChangeOptions): Promise<void> {
    const { plantIds, newLocationId, timestamp } = options
    const eventTimestamp = timestamp || new Date()

    // 新しい場所名を取得
    const newLocation = await db.locations.get(newLocationId)
    const newLocationName = newLocation?.name || '不明'

    // 植物ごとに処理
    for (const plantId of plantIds) {
      const plant = await db.plants.get(plantId)
      if (!plant || !plant.isActive) continue

      // 現在の場所が同じ場合はスキップ
      if (plant.currentLocationId === newLocationId) continue

      // 変更前の場所名を取得
      const oldLocationName = plant.currentLocationId
        ? (await db.locations.get(plant.currentLocationId))?.name || '不明'
        : 'なし'

      // 場所変更イベントを記録
      await db.growthEvents.add({
        id: uuidv4(),
        plantId,
        timestamp: eventTimestamp,
        eventType: 'location_change',
        notes: `${oldLocationName} → ${newLocationName}`,
      })

      // 植物の場所を更新
      await db.plants.update(plantId, {
        currentLocationId: newLocationId,
        updatedAt: new Date(),
      })
    }
  },
}
