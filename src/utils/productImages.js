const FALLBACKS = {
  Vegetables: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&h=500&fit=crop&q=80",
  Fruits: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=700&h=500&fit=crop&q=80",
  Grains: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&h=500&fit=crop&q=80",
  Pulses: "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=700&h=500&fit=crop&q=80",
  Spices: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=700&h=500&fit=crop&q=80",
  Irrigation: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=700&h=500&fit=crop&q=80",
};
export function getProductImageFallback(category) {
  return FALLBACKS[category] || "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700&h=500&fit=crop&q=80";
}
