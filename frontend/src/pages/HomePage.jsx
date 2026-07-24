import React, { useEffect } from 'react';
import HeroSlider from '../components/home/HeroSlider';
import AboutSundarbans from '../components/home/AboutSundarbans';
import OurStory from '../components/home/OurStory';
import WhyChooseUs from '../components/home/WhyChooseUs';
import HarvestJourney from '../components/home/HarvestJourney';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Testimonials from '../components/home/Testimonials';
import Newsletter from '../components/home/Newsletter';

const HomePage = () => {
  useEffect(() => {
    document.title = "Sundarban Honey Project | Premium Wild Honey";
  }, []);

  return (
    <div>
      <HeroSlider />
      <AboutSundarbans />
      <OurStory />
      <WhyChooseUs />
      <HarvestJourney />
      <FeaturedProducts />
      <Testimonials />
      <Newsletter />
    </div>
  );
};

export default HomePage;
