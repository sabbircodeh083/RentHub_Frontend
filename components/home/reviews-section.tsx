"use client"

import { motion } from "framer-motion"
import { Quote, Star } from "lucide-react"
import { SectionHeading } from "@/components/site/section-heading"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { REVIEWS } from "@/lib/constants"
import { initials } from "@/lib/format"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"

export function ReviewsSection() {
  return (
    <section className="border-y border-border/70 bg-muted/40 py-16 sm:py-24">
      <div className="page-shell">
        <SectionHeading
          eyebrow="Customer stories"
          title="Trusted by renters and owners"
          description="Real feedback from people who book and list equipment on RentHub."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {REVIEWS.map((review) => (
            <motion.figure
              key={review.name}
              variants={fadeUp}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={
                        index < review.rating
                          ? "size-4 fill-primary text-primary"
                          : "size-4 text-muted-foreground/40"
                      }
                    />
                  ))}
                </div>
                <Quote className="size-5 text-primary/50" />
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                “{review.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-border/70 pt-4">
                <Avatar className="size-9 border border-border">
                  <AvatarFallback className="bg-primary/20 text-xs font-semibold text-foreground">
                    {initials(review.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {review.role}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
