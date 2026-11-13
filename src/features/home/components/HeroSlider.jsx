import HeroCarousel from '../../../shared/components/HeroCarousel'

/** @param {{ slides: Array<{ id: string, imageUrl: string, linkUrl?: string }> }} props */
export default function HeroSlider({ slides }) {
  return <HeroCarousel slides={slides} />
}
