import { Suspense } from "react"
import type { Metadata } from "next"
import {
  EquipmentDetails,
  EquipmentDetailsSkeleton,
} from "@/components/equipment/equipment-details"
import { API_URL } from "@/lib/api"
import type { Equipment } from "@/lib/types"

type EquipmentDetailsPageProps = {
  params: Promise<{ id: string }>
}

async function getEquipmentForMetadata(id: string): Promise<Equipment | null> {
  try {
    const response = await fetch(`${API_URL}/equipment/${id}`, {
      cache: "no-store",
    })

    if (!response.ok) return null

    return (await response.json()) as Equipment
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: EquipmentDetailsPageProps): Promise<Metadata> {
  const { id } = await params
  const equipment = await getEquipmentForMetadata(id)

  if (!equipment) {
    return { title: "Equipment Details" }
  }

  return {
    title: equipment.name,
    description: equipment.description.slice(0, 160),
  }
}

export default async function EquipmentDetailsPage({
  params,
}: EquipmentDetailsPageProps) {
  const { id } = await params

  return (
    <Suspense fallback={<EquipmentDetailsSkeleton />}>
      <EquipmentDetails key={id} equipmentId={id} />
    </Suspense>
  )
}
