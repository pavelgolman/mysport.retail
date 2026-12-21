export type SiteFact = { strong: string; span: string }
export type SiteCard = { swatch: string; title: string; text: string }
export type SiteFeature = { title: string; text: string }
export type SiteStep = { num: string; title: string; text: string }
export type SiteDeliveryItem = { dt: string; dd: string }
export type SiteFaqItem = { q: string; a: string }

export type SiteContent = {
  seo: {
    title: string
    description: string
    og_title: string
    og_description: string
  }
  brand: {
    name: string
    subtitle: string
    mark: string
    logo_aria: string
  }
  nav: {
    about: string
    catalog: string
    order: string
    delivery: string
    contacts: string
    skip: string
    menu_open: string
    menu_close: string
    main_aria: string
    footer_aria: string
  }
  phone: {
    display: string
    tel: string
    call: string
    fab_aria: string
  }
  hero: {
    eyebrow: string
    title_before: string
    title_em: string
    title_after: string
    lead: string
    cta_catalog: string
    cta_call: string
    facts: SiteFact[]
    badge_num: string
    badge_text: string
  }
  ticker: string[]
  about: {
    eyebrow: string
    title: string
    paragraphs: string[]
    checks: string[]
    stamp: string
  }
  features: {
    eyebrow: string
    title: string
    items: SiteFeature[]
  }
  catalog: {
    eyebrow: string
    title: string
    lead: string
    tabs_aria: string
    tab_fabrics: string
    tab_trims: string
    fabrics: SiteCard[]
    trims: SiteCard[]
    note_before: string
    note_link: string
    note_after: string
  }
  order: {
    eyebrow: string
    title: string
    steps: SiteStep[]
  }
  delivery: {
    eyebrow: string
    title: string
    lead: string
    cta: string
    items: SiteDeliveryItem[]
  }
  faq: {
    eyebrow: string
    title: string
    items: SiteFaqItem[]
  }
  contacts: {
    eyebrow: string
    title: string
    status_open: string
    status_off: string
    phone_label: string
    address_label: string
    address: string
    hours_label: string
    hours: string
    call: string
    route: string
    maps_url: string
    maps_embed: string
    maps_title: string
  }
  footer: {
    tag: string
    address: string
    rights: string
    top: string
  }
  stubs: {
    soon: string
    soon_lead: string
    home: string
    not_found_title: string
    not_found_lead: string
    catalog: string
    delivery: string
    contacts: string
  }
}

export type PromoSiteResponse = {
  host: string
  content: SiteContent
}
