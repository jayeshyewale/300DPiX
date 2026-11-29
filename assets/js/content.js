/* Collection data for the static site.
   Add a photograph by placing a file in assets/images and appending an item:
   { title, category, slug, src, alt, caption, wide? } */
window.DPIX = {
  photography: [
    {
      title: "Selected frame",
      category: "Travel",
      slug: "travel",
      src: "assets/images/hero-photo.png",
      alt: "A photographer with a backpack sits on a rocky cliff at sunset, camera raised over a river valley.",
      caption: "A frame from the photography collection.",
      wide: true
    },
    {
      title: "Nature · 01",
      category: "Nature",
      slug: "nature",
      src: "assets/images/covers/nature-a.svg",
      alt: "Cover for the nature collection",
      caption: "Nature photography."
    },
    {
      title: "Nature · 02",
      category: "Nature",
      slug: "nature",
      src: "assets/images/covers/nature-b.svg",
      alt: "Cover for the nature collection",
      caption: "Nature photography."
    },
    {
      title: "Travel · 02",
      category: "Travel",
      slug: "travel",
      src: "assets/images/covers/travel-a.svg",
      alt: "Cover for the travel collection",
      caption: "Travel photography."
    },
    {
      title: "Travel · 03",
      category: "Travel",
      slug: "travel",
      src: "assets/images/covers/travel-b.svg",
      alt: "Cover for the travel collection",
      caption: "Travel photography.",
      wide: true
    },
    {
      title: "Street · 01",
      category: "Street",
      slug: "street",
      src: "assets/images/covers/street-a.svg",
      alt: "Cover for the street collection",
      caption: "Street photography."
    },
    {
      title: "Street · 02",
      category: "Street",
      slug: "street",
      src: "assets/images/covers/street-b.svg",
      alt: "Cover for the street collection",
      caption: "Street photography."
    }
  ],
  ai: [
    {
      title: "Landscapes · 01",
      category: "Landscapes",
      slug: "landscapes",
      src: "assets/images/covers/ai-land.svg",
      alt: "Cover for AI landscapes",
      caption: "Exploring imaginative worlds through AI.",
      wide: true
    },
    {
      title: "Landscapes · 02",
      category: "Landscapes",
      slug: "landscapes",
      src: "assets/images/covers/ai-concept.svg",
      alt: "Cover for AI landscapes",
      caption: "Exploring imaginative worlds through AI."
    },
    {
      title: "Concept · 01",
      category: "Concept",
      slug: "concept",
      src: "assets/images/covers/ai-concept.svg",
      alt: "Cover for AI concept art",
      caption: "Creative visual experiments powered by AI."
    },
    {
      title: "Concept · 02",
      category: "Concept",
      slug: "concept",
      src: "assets/images/covers/ai-land.svg",
      alt: "Cover for AI concept art",
      caption: "Creative visual experiments powered by AI.",
      wide: true
    }
  ],
  places: [
    { id: "mumbai", name: "Mumbai", region: "Maharashtra", lat: 19.076, lng: 72.8777 },
    { id: "pune", name: "Pune", region: "Maharashtra", lat: 18.5204, lng: 73.8567 },
    { id: "goa", name: "Goa", region: "Goa", lat: 15.2993, lng: 74.124 },
    { id: "mahabaleshwar", name: "Mahabaleshwar", region: "Maharashtra", lat: 17.9239, lng: 73.6477 }
  ]
};
