export const CATEGORIES = [
  { slug: "perfumes",    name: "Perfumes"    },
  { slug: "shoes",       name: "Shoes"       },
  { slug: "electronics", name: "Electronics" },
  { slug: "jewellery",   name: "Jewellery"   },
  { slug: "toys",        name: "Toys"        },
] as const;

export const SEARCH_TERMS = {
  valid:      "Nike",
  noResults:  "xyzzy_no_such_product_12345",
  category:   "perfume",
  budget:     "armani",
} as const;

export const SAMPLE_PRODUCT = {
  name:        "Test Product",
  description: "A product created by the automation suite.",
  price:       1999,
  stock:       10,
  images:      ["https://picsum.photos/seed/test/600/600"],
} as const;

export const DELIVERY_DATA = {
  full_name: "Automation Tester",
  phone:     "03001234567",
  address:   "123 Test Street, DHA Phase 5",
  city:      "Karachi",
  notes:     "Leave at gate",
} as const;
