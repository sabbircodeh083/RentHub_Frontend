import type { BookingStatus, EquipmentStatus } from "@/lib/types"

export const SITE_NAME = "RentHub"

/** Canonical public URL used for metadata, sitemap and robots. */
export const SITE_URL = (
  process.env.BETTER_AUTH_URL || "https://renthub-frontend-chi.vercel.app"
).replace(/\/+$/, "")

export const EQUIPMENT_CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
] as const

export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const

export const EQUIPMENT_CONDITIONS = ["New", "Excellent", "Good", "Fair"] as const

export const EQUIPMENT_STATUSES: EquipmentStatus[] = [
  "pending",
  "approved",
  "rejected",
]

export const BOOKING_STATUSES: BookingStatus[] = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
]

export const CATEGORY_META: Record<
  string,
  { short: string; description: string }
> = {
  "Construction Equipment": {
    short: "Construction",
    description: "Excavators, mixers, drills, compactors and more.",
  },
  "Photography Equipment": {
    short: "Photography",
    description: "Cameras, lenses, lighting kits and gimbals.",
  },
  "Vehicles & Transportation": {
    short: "Vehicles",
    description: "Trucks, vans, trailers and passenger vehicles.",
  },
  "Agriculture Equipment": {
    short: "Agriculture",
    description: "Tractors, tillers, harvesters and irrigation pumps.",
  },
  Electronics: {
    short: "Electronics",
    description: "Laptops, projectors, sound systems and displays.",
  },
  "Event Equipment": {
    short: "Events",
    description: "Stages, seating, tents, speakers and party gear.",
  },
}

export const REVIEWS = [
  {
    name: "Nusrat Jahan",
    role: "Event planner, Dhaka",
    rating: 5,
    quote:
      "RentHub saved our conference. We booked a full sound system and stage lighting in ten minutes, and the owner delivered right on time.",
  },
  {
    name: "Arif Hossain",
    role: "Construction site manager",
    rating: 5,
    quote:
      "I used to call five rental shops for one excavator. Now I compare prices, check availability and pay securely in one place.",
  },
  {
    name: "Sadia Rahman",
    role: "Freelance photographer",
    rating: 4,
    quote:
      "The weekly lens rental rate was far better than buying. The booking details and payment status were crystal clear throughout.",
  },
  {
    name: "Tanvir Ahmed",
    role: "Small farm owner",
    rating: 5,
    quote:
      "Listed my power tiller on RentHub and got three paid bookings in the first month. The owner dashboard makes tracking easy.",
  },
]

export const WHY_CHOOSE_US = [
  {
    title: "Verified owners & listings",
    description:
      "Every piece of equipment is reviewed by our admin team before it goes live, so you always know what you are renting.",
    icon: "shield",
  },
  {
    title: "Transparent pricing",
    description:
      "Daily, weekly and monthly rates are shown up front, with the total calculated automatically before you pay.",
    icon: "wallet",
  },
  {
    title: "Secure Stripe checkout",
    description:
      "Pay by card through Stripe Checkout. Your booking is confirmed the moment the payment succeeds.",
    icon: "lock",
  },
  {
    title: "Flexible scheduling",
    description:
      "Live availability checks stop double bookings, and expired rentals are completed automatically.",
    icon: "calendar",
  },
  {
    title: "Real-time tracking",
    description:
      "Track booking and payment status from your dashboard, from request to completion.",
    icon: "activity",
  },
  {
    title: "Built for local owners",
    description:
      "Turn idle equipment into income with a free owner dashboard, earnings charts and simple rental management.",
    icon: "trending",
  },
]

export const HOW_IT_WORKS = [
  {
    title: "Find equipment",
    description:
      "Search by name, location or category and filter by rental type, price and availability.",
  },
  {
    title: "Book your dates",
    description:
      "Pick start and end dates, quantity, contact details and delivery address. We check availability instantly.",
  },
  {
    title: "Pay securely",
    description:
      "Complete payment through Stripe Checkout and receive an instant booking confirmation.",
  },
  {
    title: "Use & return",
    description:
      "Collect or receive the equipment, use it for your rental period and return it on the agreed date.",
  },
]

export const DEMO_ACCOUNTS = [
  {
    label: "Customer",
    email: "customer@renthub.com",
    password: "Customer@123",
    description: "Browse, favorite, book and pay for equipment.",
  },
  {
    label: "Owner",
    email: "owner@renthub.com",
    password: "Owner@123",
    description: "List equipment, manage rentals and track earnings.",
  },
  {
    label: "Admin",
    email: "admin@renthub.com",
    password: "Admin@123",
    description: "Approve listings, manage users and monitor rentals.",
  },
]

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "All Equipment" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
]

export const EQUIPMENT_STATUS_BADGE: Record<
  EquipmentStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
}

export const BOOKING_STATUS_BADGE: Record<
  BookingStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  confirmed: "default",
  active: "secondary",
  completed: "secondary",
  cancelled: "destructive",
}
