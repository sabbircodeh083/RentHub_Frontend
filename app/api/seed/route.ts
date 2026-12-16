import { ObjectId } from "mongodb"
import { getAuth } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const DAY_MS = 86_400_000
const TIME_ZONE = "Asia/Dhaka"

type SeedRole = "admin" | "owner" | "customer"

type SeedAccount = {
  key: string
  name: string
  email: string
  password: string
  role: SeedRole
  phone: string
  address: string
  image: string | null
}

type SeedEquipment = {
  key: string
  name: string
  description: string
  category: string
  location: string
  rentalPrice: number
  rentalType: "Daily" | "Weekly" | "Monthly"
  availableQuantity: number
  condition: "New" | "Excellent" | "Good" | "Fair"
  brand: string
  model: string
  imageUrl: string
  terms: string
  status: "approved" | "pending"
  createdAt: Date
}

type SeedBooking = {
  key: string
  equipmentKey: string
  customerKey: string
  createdAt: Date
  startDate: string
  endDate: string
  quantity: number
  bookingStatus: "pending" | "confirmed" | "active" | "completed" | "cancelled"
  paymentStatus: "paid" | "unpaid"
  notes: string
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@renthub.com"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123"

const ACCOUNTS: SeedAccount[] = [
  {
    key: "admin",
    name: "RentHub Admin",
    email: ADMIN_EMAIL.toLowerCase(),
    password: ADMIN_PASSWORD,
    role: "admin",
    phone: "+8801700000000",
    address: "RentHub HQ, Gulshan Avenue, Dhaka 1212",
    image: null,
  },
  {
    key: "owner",
    name: "Rafiq Equipment Co.",
    email: "owner@renthub.com",
    password: "Owner@123",
    role: "owner",
    phone: "+8801711000001",
    address: "Tejgaon Industrial Area, Dhaka 1208",
    image: null,
  },
  {
    key: "customer",
    name: "Nusrat Jahan",
    email: "customer@renthub.com",
    password: "Customer@123",
    role: "customer",
    phone: "+8801722000002",
    address: "House 12, Road 5, Dhanmondi, Dhaka 1205",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
  {
    key: "arif",
    name: "Arif Hossain",
    email: "arif@renthub.com",
    password: "Customer@123",
    role: "customer",
    phone: "+8801733000003",
    address: "Plot 8, Sector 7, Uttara, Dhaka 1230",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
  },
  {
    key: "sadia",
    name: "Sadia Rahman",
    email: "sadia@renthub.com",
    password: "Customer@123",
    role: "customer",
    phone: "+8801744000004",
    address: "Road 11, Banani, Dhaka 1213",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80",
  },
]

const DEFAULT_TERMS =
  "By booking this equipment you agree to return it in the same condition and on the agreed end date. Delivery is available within Dhaka city for an additional fee arranged with the owner."

const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`

function dhakaDateString(date: Date) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date)
}

function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * DAY_MS)
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 3_600_000)
}

function rentalUnits(
  startDate: string,
  endDate: string,
  rentalType: SeedEquipment["rentalType"]
) {
  const start = new Date(`${startDate}T00:00:00Z`).getTime()
  const end = new Date(`${endDate}T00:00:00Z`).getTime()
  const days = Math.max(1, Math.floor((end - start) / DAY_MS) + 1)

  if (rentalType === "Weekly") return Math.ceil(days / 7)
  if (rentalType === "Monthly") return Math.ceil(days / 30)
  return days
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function buildEquipment(): SeedEquipment[] {
  const base = {
    terms: DEFAULT_TERMS,
    status: "approved" as const,
  }

  const approved: Omit<SeedEquipment, "createdAt">[] = [
    {
      ...base,
      key: "excavator",
      name: "CAT 320D Hydraulic Excavator",
      description:
        "Reliable 20-ton hydraulic excavator with a 1.2 m³ bucket, ideal for earthworks, foundation digging and site preparation. Includes a certified operator on request and standard safety kit.",
      category: "Construction Equipment",
      location: "Tejgaon, Dhaka",
      rentalPrice: 420,
      rentalType: "Daily",
      availableQuantity: 2,
      condition: "Excellent",
      brand: "Caterpillar",
      model: "320D",
      imageUrl: UNSPLASH("photo-1504307651254-35680f356dfd"),
    },
    {
      ...base,
      key: "rotary-hammer",
      name: "Bosch GBH 5-40 Rotary Hammer Drill",
      description:
        "Heavy-duty SDS-max rotary hammer for concrete drilling and light demolition. Comes with a carry case, auxiliary handle and a set of drill bits and chisels.",
      category: "Construction Equipment",
      location: "Mirpur, Dhaka",
      rentalPrice: 25,
      rentalType: "Daily",
      availableQuantity: 6,
      condition: "New",
      brand: "Bosch",
      model: "GBH 5-40 DCE",
      imageUrl: UNSPLASH("photo-1504148455328-c376907d081c"),
    },
    {
      ...base,
      key: "camera-kit",
      name: "Canon EOS R6 Mark II Camera Kit",
      description:
        "Full-frame mirrorless camera kit with a 24-105mm f/4L lens, two batteries, dual charger and a 128GB card. Perfect for events, product shoots and travel documentaries.",
      category: "Photography Equipment",
      location: "Gulshan, Dhaka",
      rentalPrice: 85,
      rentalType: "Daily",
      availableQuantity: 3,
      condition: "Excellent",
      brand: "Canon",
      model: "EOS R6 Mark II",
      imageUrl: UNSPLASH("photo-1516035069371-29a1b244cc32"),
    },
    {
      ...base,
      key: "telephoto-lens",
      name: "Sony FE 70-200mm f/2.8 GM Lens",
      description:
        "Professional telephoto zoom lens for sports, weddings and wildlife. Sharp across the frame with fast autofocus; includes lens hood, tripod collar and padded case.",
      category: "Photography Equipment",
      location: "Banani, Dhaka",
      rentalPrice: 180,
      rentalType: "Weekly",
      availableQuantity: 2,
      condition: "Excellent",
      brand: "Sony",
      model: "FE 70-200mm f/2.8 GM II",
      imageUrl: UNSPLASH("photo-1502920917128-1aa500764cbd"),
    },
    {
      ...base,
      key: "cargo-van",
      name: "Toyota Hiace Cargo Van",
      description:
        "Spacious cargo van with a 6-seater layout and folding rear seats for moving equipment and goods. Well maintained, air conditioned and available with a driver on request.",
      category: "Vehicles & Transportation",
      location: "Uttara, Dhaka",
      rentalPrice: 95,
      rentalType: "Daily",
      availableQuantity: 2,
      condition: "Good",
      brand: "Toyota",
      model: "Hiace",
      imageUrl: UNSPLASH("photo-1449965408869-eaa3f722e40d"),
    },
    {
      ...base,
      key: "tractor",
      name: "Mahindra 575 DI Tractor",
      description:
        "45 HP diesel tractor suitable for ploughing, tilling and hauling on small and medium farms. Comes with a disc plough attachment and an experienced operator.",
      category: "Agriculture Equipment",
      location: "Savar, Dhaka",
      rentalPrice: 260,
      rentalType: "Weekly",
      availableQuantity: 1,
      condition: "Good",
      brand: "Mahindra",
      model: "575 DI",
      imageUrl: UNSPLASH("photo-1500937386664-56d1dfef3854"),
    },
    {
      ...base,
      key: "water-pump",
      name: "Honda WB30XT Petrol Water Pump",
      description:
        "Portable 3-inch petrol water pump for irrigation, draining and construction sites. Delivers up to 1,100 litres per minute with a 20-metre hose included.",
      category: "Agriculture Equipment",
      location: "Keraniganj, Dhaka",
      rentalPrice: 18,
      rentalType: "Daily",
      availableQuantity: 8,
      condition: "Excellent",
      brand: "Honda",
      model: "WB30XT",
      imageUrl: UNSPLASH("photo-1581092160562-40aa08e78837"),
    },
    {
      ...base,
      key: "laptop",
      name: "Dell Latitude 15 Business Laptop",
      description:
        "Core i7 laptop with 16GB RAM and a 512GB SSD for presentations, field work and training sessions. Includes a charger and a padded carrying bag.",
      category: "Electronics",
      location: "Dhanmondi, Dhaka",
      rentalPrice: 110,
      rentalType: "Weekly",
      availableQuantity: 5,
      condition: "Excellent",
      brand: "Dell",
      model: "Latitude 5540",
      imageUrl: UNSPLASH("photo-1517336714731-489689fd1ca8"),
    },
    {
      ...base,
      key: "sound-system",
      name: "JBL EON715 Powered Sound System (Pair)",
      description:
        "Pair of 15-inch powered speakers with stands, cables and a compact mixer. Clear, punchy sound for corporate events, weddings and small concerts for up to 300 guests.",
      category: "Event Equipment",
      location: "Bashundhara, Dhaka",
      rentalPrice: 130,
      rentalType: "Daily",
      availableQuantity: 4,
      condition: "Excellent",
      brand: "JBL",
      model: "EON715",
      imageUrl: UNSPLASH("photo-1470229722913-7c0e2dbbafd3"),
    },
    {
      ...base,
      key: "event-stage",
      name: "20ft × 20ft Event Stage & Canopy",
      description:
        "Modular raised stage with a weather-resistant canopy, side walls and stairs. Ideal for outdoor programmes, product launches and cultural events.",
      category: "Event Equipment",
      location: "Mohakhali, Dhaka",
      rentalPrice: 210,
      rentalType: "Daily",
      availableQuantity: 2,
      condition: "Good",
      brand: "Custom",
      model: "Stage-2020",
      imageUrl: UNSPLASH("photo-1519167758481-83f550bb49b3"),
    },
  ]

  const equipment: SeedEquipment[] = approved.map((item, index) => ({
    ...item,
    // Oldest first so the catalogue ordering is stable and spread over time.
    createdAt: daysAgo(28 - index * 2),
  }))

  // One pending submission so admins have something to review and approve.
  equipment.push({
    ...base,
    status: "pending",
    key: "drone",
    name: "DJI Air 3 Drone Fly More Combo",
    description:
      "Dual-camera drone with the Fly More Combo kit: three batteries, charging hub, ND filters and a carrying case. Great for real estate shoots, events and survey planning.",
    category: "Photography Equipment",
    location: "Badda, Dhaka",
    rentalPrice: 65,
    rentalType: "Daily",
    availableQuantity: 2,
    condition: "Excellent",
    brand: "DJI",
    model: "Air 3",
    imageUrl: UNSPLASH("photo-1473968512647-3e447244af8f"),
    createdAt: hoursAgo(6),
  })

  return equipment
}

function buildBookings(): SeedBooking[] {
  const today = dhakaDateString(new Date())

  return [
    {
      key: "booking-excavator-jul",
      equipmentKey: "excavator",
      customerKey: "customer",
      createdAt: daysAgo(150),
      startDate: addDays(dhakaDateString(daysAgo(150)), 1),
      endDate: addDays(dhakaDateString(daysAgo(150)), 3),
      quantity: 1,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Foundation digging for a residential project. Operator required.",
    },
    {
      key: "booking-camera-aug",
      equipmentKey: "camera-kit",
      customerKey: "arif",
      createdAt: daysAgo(120),
      startDate: addDays(dhakaDateString(daysAgo(120)), 1),
      endDate: addDays(dhakaDateString(daysAgo(120)), 2),
      quantity: 2,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Two-day product photoshoot at a studio in Banani.",
    },
    {
      key: "booking-tractor-sep",
      equipmentKey: "tractor",
      customerKey: "sadia",
      createdAt: daysAgo(85),
      startDate: addDays(dhakaDateString(daysAgo(85)), 1),
      endDate: addDays(dhakaDateString(daysAgo(85)), 7),
      quantity: 1,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Ploughing five acres in Savar. Please include the disc plough.",
    },
    {
      key: "booking-laptop-oct",
      equipmentKey: "laptop",
      customerKey: "customer",
      createdAt: daysAgo(60),
      startDate: addDays(dhakaDateString(daysAgo(60)), 1),
      endDate: addDays(dhakaDateString(daysAgo(60)), 5),
      quantity: 2,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Training sessions for a team of ten.",
    },
    {
      key: "booking-lens-nov",
      equipmentKey: "telephoto-lens",
      customerKey: "arif",
      createdAt: daysAgo(32),
      startDate: addDays(dhakaDateString(daysAgo(32)), 1),
      endDate: addDays(dhakaDateString(daysAgo(32)), 7),
      quantity: 1,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Weekend wedding coverage in Gazipur.",
    },
    {
      key: "booking-sound-nov",
      equipmentKey: "sound-system",
      customerKey: "customer",
      createdAt: daysAgo(20),
      startDate: addDays(dhakaDateString(daysAgo(20)), 1),
      endDate: addDays(dhakaDateString(daysAgo(20)), 1),
      quantity: 2,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Corporate town hall at a hotel in Gulshan.",
    },
    {
      key: "booking-stage-dec",
      equipmentKey: "event-stage",
      customerKey: "sadia",
      createdAt: daysAgo(12),
      startDate: addDays(dhakaDateString(daysAgo(12)), 1),
      endDate: addDays(dhakaDateString(daysAgo(12)), 2),
      quantity: 1,
      bookingStatus: "completed",
      paymentStatus: "paid",
      notes: "Outdoor cultural programme. Delivery before 8 AM.",
    },
    {
      key: "booking-camera-upcoming",
      equipmentKey: "camera-kit",
      customerKey: "customer",
      createdAt: daysAgo(2),
      startDate: addDays(today, 3),
      endDate: addDays(today, 4),
      quantity: 1,
      bookingStatus: "confirmed",
      paymentStatus: "paid",
      notes: "Engagement shoot in Old Dhaka. Pick up from Gulshan.",
    },
    {
      key: "booking-excavator-active",
      equipmentKey: "excavator",
      customerKey: "arif",
      createdAt: daysAgo(1),
      startDate: addDays(today, -1),
      endDate: addDays(today, 2),
      quantity: 1,
      bookingStatus: "active",
      paymentStatus: "paid",
      notes: "Trenching work at a site in Tejgaon. Contact site manager on arrival.",
    },
    {
      key: "booking-pump-pending",
      equipmentKey: "water-pump",
      customerKey: "customer",
      createdAt: hoursAgo(3),
      startDate: addDays(today, 5),
      endDate: addDays(today, 6),
      quantity: 1,
      bookingStatus: "pending",
      paymentStatus: "unpaid",
      notes: "Draining a basement before renovation.",
    },
    {
      key: "booking-laptop-cancelled",
      equipmentKey: "laptop",
      customerKey: "sadia",
      createdAt: daysAgo(9),
      startDate: addDays(dhakaDateString(daysAgo(9)), 2),
      endDate: addDays(dhakaDateString(daysAgo(9)), 5),
      quantity: 1,
      bookingStatus: "cancelled",
      paymentStatus: "unpaid",
      notes: "Event was rescheduled by the client.",
    },
  ]
}

function isAuthorized(request: Request, secret: string) {
  const headerSecret = request.headers.get("x-seed-secret")
  const bearer = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "")

  return headerSecret === secret || bearer === secret
}

export async function POST(request: Request) {
  const secret = process.env.SEED_SECRET

  if (!secret) {
    return Response.json(
      { message: "Seeding is not configured. Set SEED_SECRET first." },
      { status: 503 }
    )
  }

  if (!isAuthorized(request, secret)) {
    return Response.json(
      { message: "Invalid seed secret." },
      { status: 401 }
    )
  }

  try {
    const { auth, db } = await getAuth()
    const users = db.collection("user")
    const equipmentCollection = db.collection("equipment")
    const bookingsCollection = db.collection("bookings")
    const paymentsCollection = db.collection("payments")
    const favoritesCollection = db.collection("favorites")

    const created = {
      users: 0,
      equipment: 0,
      bookings: 0,
      payments: 0,
      favorites: 0,
    }

    // ---------------------------------------------------------------- users
    const userDocs = new Map<string, Record<string, unknown>>()

    for (const account of ACCOUNTS) {
      const existing = await users.findOne({ email: account.email })

      if (!existing) {
        const signUpBody: Record<string, unknown> = {
          name: account.name,
          email: account.email,
          password: account.password,
          image: account.image ?? undefined,
        }

        // The Better Auth hook only accepts "owner" or "customer" at signup;
        // the admin role is promoted directly in the database below.
        if (account.role === "owner") {
          signUpBody.role = "owner"
        }

        await auth.api.signUpEmail({ body: signUpBody as never })
        created.users += 1
      }

      const saved = await users.findOne({ email: account.email })

      if (!saved) {
        throw new Error(`Could not create the ${account.role} demo account.`)
      }

      await users.updateOne(
        { _id: saved._id },
        {
          $set: {
            name: account.name,
            role: account.role,
            phone: account.phone,
            address: account.address,
            image: account.image,
            emailVerified: true,
            updatedAt: new Date(),
          },
        }
      )

      userDocs.set(account.key, {
        ...saved,
        name: account.name,
        email: account.email,
        role: account.role,
        phone: account.phone,
        address: account.address,
        image: account.image,
      })
    }

    const owner = userDocs.get("owner") as {
      _id: ObjectId
      name: string
      email: string
      image: string | null
    }

    // ------------------------------------------------------------ equipment
    const equipmentByKey = new Map<string, Record<string, unknown>>()
    const equipmentSeeds = buildEquipment()

    for (const seed of equipmentSeeds) {
      const existing = await equipmentCollection.findOne({
        seedKey: seed.key,
      })

      if (existing) {
        equipmentByKey.set(seed.key, existing)
        continue
      }

      const now = new Date()
      const document = {
        seedKey: seed.key,
        name: seed.name,
        description: seed.description,
        category: seed.category,
        location: seed.location,
        rentalPrice: seed.rentalPrice,
        rentalType: seed.rentalType,
        availableQuantity: seed.availableQuantity,
        condition: seed.condition,
        brand: seed.brand,
        model: seed.model,
        imageUrl: seed.imageUrl,
        terms: seed.terms,
        status: seed.status,
        ownerId: owner._id.toString(),
        ownerName: owner.name,
        ownerEmail: owner.email,
        ownerImage: owner.image ?? null,
        createdAt: seed.createdAt,
        updatedAt: now,
      }

      const result = await equipmentCollection.insertOne(document)
      equipmentByKey.set(seed.key, { ...document, _id: result.insertedId })
      created.equipment += 1
    }

    // ------------------------------------------------------------- bookings
    const bookingSeeds = buildBookings()

    for (const seed of bookingSeeds) {
      const existingBooking = await bookingsCollection.findOne({
        seedKey: seed.key,
      })

      if (existingBooking) continue

      const item = equipmentByKey.get(seed.equipmentKey)
      const customer = userDocs.get(seed.customerKey)

      if (!item || !customer) continue

      const units = rentalUnits(
        seed.startDate,
        seed.endDate,
        item.rentalType as SeedEquipment["rentalType"]
      )
      const totalAmount = roundMoney(
        Number(item.rentalPrice) * units * seed.quantity
      )
      const paid = seed.paymentStatus === "paid"
      const sessionId = paid ? `seed_cs_${seed.key}` : null
      const intentId = paid ? `seed_pi_${seed.key}` : null
      const paidAt = paid
        ? new Date(seed.createdAt.getTime() + 3_600_000)
        : null
      const completedAt =
        seed.bookingStatus === "completed"
          ? new Date(`${seed.endDate}T12:00:00Z`)
          : null
      const updatedAt =
        completedAt && completedAt > seed.createdAt
          ? completedAt
          : new Date(seed.createdAt.getTime() + 3_600_000)

      const booking = {
        seedKey: seed.key,
        equipmentId: (item._id as ObjectId).toString(),
        equipmentName: item.name,
        equipmentImage: item.imageUrl,
        equipmentCategory: item.category,
        equipmentLocation: item.location,
        rentalPrice: item.rentalPrice,
        rentalType: item.rentalType,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        ownerEmail: item.ownerEmail,
        ownerImage: item.ownerImage ?? null,
        customerId: (customer._id as ObjectId).toString(),
        customerName: customer.name,
        customerEmail: customer.email,
        customerImage: customer.image ?? null,
        startDate: seed.startDate,
        endDate: seed.endDate,
        quantity: seed.quantity,
        contactNumber: customer.phone,
        deliveryAddress: customer.address,
        notes: seed.notes,
        durationUnits: units,
        totalAmount,
        paymentStatus: seed.paymentStatus,
        bookingStatus: seed.bookingStatus,
        stripeSessionId: sessionId,
        stripePaymentIntentId: intentId,
        paidAt,
        completedAt,
        createdAt: seed.createdAt,
        updatedAt,
      }

      const result = await bookingsCollection.insertOne(booking)
      created.bookings += 1

      if (paid && sessionId) {
        const paymentExists = await paymentsCollection.findOne({
          stripeSessionId: sessionId,
        })

        if (!paymentExists) {
          await paymentsCollection.insertOne({
            bookingId: result.insertedId.toString(),
            customerId: booking.customerId,
            customerName: booking.customerName,
            customerEmail: booking.customerEmail,
            ownerId: booking.ownerId,
            ownerName: booking.ownerName,
            equipmentId: booking.equipmentId,
            equipmentName: booking.equipmentName,
            amount: totalAmount,
            currency: "USD",
            status: "succeeded",
            stripeSessionId: sessionId,
            stripePaymentIntentId: intentId,
            transactionId: intentId,
            createdAt: paidAt,
          })
          created.payments += 1
        }
      }
    }

    // ------------------------------------------------------------ favorites
    const demoCustomer = userDocs.get("customer") as { _id: ObjectId }
    const favoriteKeys = ["camera-kit", "excavator", "sound-system"]

    for (const key of favoriteKeys) {
      const item = equipmentByKey.get(key)
      if (!item) continue

      const equipmentId = (item._id as ObjectId).toString()
      const result = await favoritesCollection.updateOne(
        { userId: demoCustomer._id.toString(), equipmentId },
        {
          $setOnInsert: {
            userId: demoCustomer._id.toString(),
            equipmentId,
            createdAt: new Date(),
          },
        },
        { upsert: true }
      )

      if (result.upsertedCount > 0) created.favorites += 1
    }

    return Response.json({
      message: "Seed complete.",
      created,
      accounts: ACCOUNTS.map((account) => ({
        role: account.role,
        email: account.email,
        name: account.name,
      })),
    })
  } catch (error) {
    console.error("Seed failed:", error)

    return Response.json(
      {
        message:
          error instanceof Error ? error.message : "Seeding failed unexpectedly.",
      },
      { status: 500 }
    )
  }
}
