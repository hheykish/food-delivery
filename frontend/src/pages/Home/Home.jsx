import { useState } from 'react';
import Header from '../../components/Header/Header'
import FeaturesStrip from '../../components/FeaturesStrip/FeaturesStrip'
import ExploreMenu from '../../components/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../components/FoodDisplay/FoodDisplay'
import HowItWorks from '../../components/HowItWorks/HowItWorks'
import Testimonials from '../../components/Testimonials/Testimonials'
import FeatureShowcase from '../../components/FeatureShowcase/FeatureShowcase'

const Home = () => {
  const [category, setCategory] = useState("All")

  return (
    <>
      <Header />
      <FeaturesStrip />
      <ExploreMenu setCategory={setCategory} category={category} />
      <FoodDisplay category={category} />
      <HowItWorks />
      <Testimonials />
      <FeatureShowcase />
    </>
  )
}

export default Home
