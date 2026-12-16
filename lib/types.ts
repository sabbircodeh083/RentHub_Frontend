export type UserRole = "customer" | "owner" | "admin"

export type EquipmentStatus = "pending" | "approved" | "rejected"

export type RentalType = "Daily" | "Weekly" | "Monthly"

export type PaymentStatus = "unpaid" | "paid" | "refunded"

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"

export type AppUser = {
  _id: string
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  phone: string
  address: string
  createdAt?: string
  updatedAt?: string
}

export type Equipment = {
  _id: string
  id: string
  name: string
  description: string
  category: string
  location: string
  rentalPrice: number
  rentalType: RentalType
  availableQuantity: number
  condition: string
  brand: string
  model: string
  imageUrl: string
  terms: string
  status: EquipmentStatus
  ownerId: string
  ownerName: string
  ownerEmail: string
  ownerImage: string | null
  createdAt: string
  updatedAt: string
  /** Only present on items returned by `GET /favorites`. */
  favoritedAt?: string
}

export type EquipmentFormValues = {
  name: string
  description: string
  category: string
  location: string
  rentalPrice: string
  rentalType: RentalType
  availableQuantity: string
  condition: string
  brand: string
  model: string
  imageUrl: string
  terms: string
}

export type Booking = {
  _id: string
  id: string
  equipmentId: string
  equipmentName: string
  equipmentImage: string
  equipmentCategory: string
  equipmentLocation: string
  rentalPrice: number
  rentalType: RentalType
  ownerId: string
  ownerName: string
  ownerEmail: string
  ownerImage: string | null
  customerId: string
  customerName: string
  customerEmail: string
  customerImage: string | null
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes: string
  durationUnits: number
  totalAmount: number
  paymentStatus: PaymentStatus
  bookingStatus: BookingStatus
  stripeSessionId: string | null
  stripePaymentIntentId?: string | null
  paidAt?: string | null
  completedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type Payment = {
  _id: string
  id: string
  bookingId: string
  customerId: string
  customerName: string
  customerEmail: string
  ownerId: string
  ownerName: string
  equipmentId: string
  equipmentName: string
  amount: number
  currency: string
  status: "succeeded" | "refunded" | "failed"
  stripeSessionId: string
  stripePaymentIntentId: string | null
  transactionId: string
  createdAt: string
}

export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type AnalyticsSeriesPoint = {
  key: string
  month: string
  value: number
}

export type AdminAnalytics = {
  totalUsers: number
  totalCustomers: number
  totalOwners: number
  totalAdmins: number
  totalEquipment: number
  approvedEquipment: number
  pendingEquipment: number
  pendingApprovals: number
  totalBookings: number
  completedRentals: number
  totalRevenue: number
  monthlyBookings: AnalyticsSeriesPoint[]
  monthlyRevenue: AnalyticsSeriesPoint[]
  recentBookings: Booking[]
}

export type OwnerAnalytics = {
  totalEquipment: number
  approvedEquipment: number
  pendingEquipment: number
  totalBookings: number
  completedRentals: number
  totalEarnings: number
  monthlyEarnings: AnalyticsSeriesPoint[]
  monthlyBookings: AnalyticsSeriesPoint[]
  recentBookings: Booking[]
}

export type BookingFormValues = {
  startDate: string
  endDate: string
  quantity: string
  contactNumber: string
  deliveryAddress: string
  notes: string
}

export type ProfileFormValues = {
  name: string
  phone: string
  address: string
  image: string
}
