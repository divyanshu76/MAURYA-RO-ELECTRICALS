export interface Testimonial {
  quote: string;
  name: string;
  place: string;
  service: string;
}

/**
 * Add only real reviews, with the customer's permission. Example shape:
 * { quote: "...", name: "...", place: "Ratanpura", service: "RO installation" }
 * While this list is empty the homepage invites customers to send a review instead.
 */
export const testimonials: Testimonial[] = [];
