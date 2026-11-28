export type Lang = "en" | "rw" | "fr";

type Dict = Record<string, string>;

const en: Dict = {
  "nav.music": "Music",
  "nav.videos": "Videos",
  "nav.events": "Events",
  "nav.store": "Store",
  "nav.news": "News",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.tickets": "Get tickets",
  "nav.menu": "Menu",
  "nav.close": "Close",
  "nav.feeds": "Feeds",
  "nav.register": "Register your event",
  "nav.login": "Login",
  "nav.signup": "Sign up",
  "nav.apps": "Apps",
  "nav.language": "Language",
  "nav.country": "Country",
  "nav.lightMode": "Light mode",
  "nav.darkMode": "Dark mode",

  "hero.eyebrow": "GURATIKE · Kigali, Rwanda",
  "hero.title": "The sound of",
  "hero.titleItalic": "salvation",
  "hero.cta1": "Listen to the new single",
  "hero.cta2": "Get event tickets",
  "hero.play": "Play the film",

  "search.placeholder": "Search events, organizers, categories...",
  "search.anywhere": "Anywhere",
  "search.anyDate": "Any date",

  "filters.title": "Filters",
  "filters.reset": "Reset filters",
  "filters.sort": "Sort",
  "filters.when": "When",
  "filters.categories": "Categories",
  "filters.show": "Show events",

  "categories.search": "Search categories...",
  "categories.none": "No categories found",
  "categories.all": "All",

  "home.near": "Happening near you",
  "home.eventsIn": "Events in {place}",
  "home.viewAll": "View all",
  "home.featured": "Featured events",
  "home.active": "Active events",
  "home.live": "Live updates",
  "home.noMatch": "No events match your filters.",
  "home.noActive": "No active events right now.",

  "section.latest": "Latest release",
  "section.schedule": "The schedule",
  "section.videos": "Watch",
  "section.news": "News & press",
  "section.store": "Merch & albums",
  "section.newsletter": "Join the list",

  "footer.rights": "All rights reserved.",

  // en
"events.title": "Events",
"events.subtitle": "Find concerts, worship nights, festivals and more across Rwanda.",
"events.results": "{n} events",
"events.allCities": "All cities",

};

const rw: Dict = {
  "nav.music": "Indirimbo",
  "nav.videos": "Videwo",
  "nav.events": "Ibitaramo",
  "nav.store": "Isoko",
  "nav.news": "Amakuru",
  "nav.about": "Abo turibo",
  "nav.contact": "Duhamagare",
  "nav.tickets": "Amatike",
  "nav.menu": "Ibindi",
  "nav.close": "Funga",
  "nav.feeds": "Ibishya",
  "nav.register": "IYANDIKISHE",
  "nav.login": "Injira",
  "nav.signup": "Iyandikishe",
  "nav.apps": "Porogaramu",
  "nav.language": "Indimi",
  "nav.country": "Igihugu",
  "nav.lightMode": "Umucyo",
  "nav.darkMode": "Umwijima",

  "hero.eyebrow": "GURATIKE · Kigali, Rwanda",
  "hero.title": "Umutwe",
  "hero.titleItalic": "agakiza",
  "hero.cta1": "Umva indirimbo nshya",
  "hero.cta2": "Gura itike ya konseri",
  "hero.play": "Kina",

  "search.placeholder": "Shakisha ibirori, abategura, ibyiciro...",
  "search.anywhere": "Hose",
  "search.anyDate": "Itariki iyo ari yo yose",

  "filters.title": "Umutwe",
  "filters.reset": "Siba",
  "filters.sort": "Tondeka",
  "filters.when": "Ryari",
  "filters.categories": "Ibyiciro",
  "filters.show": "Erekana",

  "categories.search": "Shakisha ibyiciro...",
  "categories.none": "Nta cyiciro cyabonetse",
  "categories.all": "Byose",

  "home.near": "Ibiri hafi yawe",
  "home.eventsIn": "Ibirori muri {place}",
  "home.viewAll": "Reba byose",
  "home.featured": "Ibirori by'ingenzi",
  "home.active": "Ibirori bikiri imbere",
  "home.live": "Kanokanya",
  "home.noMatch": "Nta birori bihuye n'ibyo wahisemo.",
  "home.noActive": "Nta birori biri imbere ubu.",

  "section.latest": "Ibigezweho",
  "section.schedule": "Igenabihe",
  "section.videos": "Amashusho",
  "section.news": "Amakuru",
  "section.store": "Iguriro",
  "section.newsletter": "Ubutumwa",

  "footer.rights": "Amategeko n' amabwiriza birakurikizwa.",

  // rw
"events.title": "Ibirori",
"events.subtitle": "Shaka ibitaramo, iminsi mikuru n'ibindi mu Rwanda hose.",
"events.results": "Ibirori {n}",
"events.allCities": "Imigi yose",

};

const fr: Dict = {
  "nav.music": "Musique",
  "nav.videos": "Vidéos",
  "nav.events": "Événements",
  "nav.store": "Boutique",
  "nav.news": "Actualités",
  "nav.about": "À propos",
  "nav.contact": "Contact",
  "nav.tickets": "Billets",
  "nav.menu": "Menu",
  "nav.close": "Fermer",
  "nav.feeds": "Actus",
  "nav.register": "Publier un événement",
  "nav.login": "Connexion",
  "nav.signup": "S'inscrire",
  "nav.apps": "Applis",
  "nav.language": "Langue",
  "nav.country": "Pays",
  "nav.lightMode": "Mode clair",
  "nav.darkMode": "Mode sombre",

  "hero.eyebrow": "GURATIKE · Kigali, Rwanda",
  "hero.title": "Le son du",
  "hero.titleItalic": "salut",
  "hero.cta1": "Écouter le nouveau single",
  "hero.cta2": "Réserver un billet",
  "hero.play": "Voir le film",

  "search.placeholder": "Rechercher événements, organisateurs, catégories...",
  "search.anywhere": "Partout",
  "search.anyDate": "Toutes les dates",

  "filters.title": "Filtres",
  "filters.reset": "Réinitialiser",
  "filters.sort": "Trier",
  "filters.when": "Quand",
  "filters.categories": "Catégories",
  "filters.show": "Voir les événements",

  "categories.search": "Rechercher une catégorie...",
  "categories.none": "Aucune catégorie",
  "categories.all": "Tous",

  "home.near": "Près de chez vous",
  "home.eventsIn": "Événements - {place}",
  "home.viewAll": "Tout voir",
  "home.featured": "À la une",
  "home.active": "Événements à venir",
  "home.live": "En direct",
  "home.noMatch": "Aucun événement ne correspond à vos filtres.",
  "home.noActive": "Aucun événement à venir pour le moment.",

  "section.latest": "Dernière sortie",
  "section.schedule": "Le programme",
  "section.videos": "Regarder",
  "section.news": "Actus & presse",
  "section.store": "Merch & albums",
  "section.newsletter": "Rejoindre la liste",

  "footer.rights": "Tous droits réservés.",

  // fr
"events.title": "Événements",
"events.subtitle": "Trouvez concerts, soirées de louange, festivals et plus au Rwanda.",
"events.results": "{n} événements",
"events.allCities": "Toutes les villes",


};

const dicts: Record<Lang, Dict> = { en, rw, fr };

export function normaliseLang(value?: string | null): Lang {
  return value === "rw" || value === "fr" ? value : "en";
}

export function t(lang: Lang | string | undefined, key: string): string {
  const l = normaliseLang(typeof lang === "string" ? lang : "en");
  return dicts[l][key] ?? en[key] ?? key;
}

export const languageNames: Record<Lang, string> = {
  en: "English",
  rw: "Kinyarwanda",
  fr: "Français",
};