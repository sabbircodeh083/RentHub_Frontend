import { ImageResponse } from "next/og"

export const alt = "RentHub — Rent equipment from verified local owners"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#17151f",
          color: "#fbfaf7",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "84px",
              height: "84px",
              borderRadius: "24px",
              background: "#e8a33d",
              color: "#1b1a17",
              fontSize: "44px",
              fontWeight: 800,
            }}
          >
            R
          </div>
          <div style={{ display: "flex", fontSize: "40px", fontWeight: 700 }}>
            RentHub
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            Rent the right equipment, right when you need it.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "30px",
              color: "#c9c4bb",
            }}
          >
            Verified owners · Live availability · Secure Stripe checkout
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "23px",
            color: "#c9c4bb",
          }}
        >
          <span>
            Construction · Photography · Vehicles · Agriculture · Electronics ·
            Events
          </span>
          <span style={{ color: "#e8a33d" }}>RentHub</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
