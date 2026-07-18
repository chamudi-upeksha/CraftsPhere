/**
 * @file AboutUs.jsx
 * @description Component that renders the 'About Us' section detailing the mission and vision of CraftSphere.
 */

import React from "react";

/**
 * AboutUs Component
 *
 * Renders a visually appealing section that describes the platform's dedication
 * to preserving Sri Lankan cultural heritage through local artisans.
 *
 * @returns {JSX.Element} The rendered AboutUs component.
 */
const AboutUs = () => {
  return (
    <section className="py-16 bg-surface bg-opacity-30 border-b border-surface border-opacity-30">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left side: Image with decorative elements */}
        <div className="relative">
          <div className="aspect-video sm:aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
            {/* The site logo used as a representative image for the mission */}
            <img
              src="/logo.png"
              alt="site logo"
              className="w-full h-full object-cover transform hover:scale-105 transition-all duration-500"
            />
          </div>
          {/* Decorative blurred background element */}
          <div className="absolute -bottom-6 -right-6 w-32 h-32 sm:w-48 sm:h-48 bg-primary rounded-full -z-10 blur-2xl opacity-20"></div>
        </div>

        {/* Right side: Mission statement and descriptive text */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text">
            Our Mission
          </h2>
          <div className="w-16 h-1 bg-primary rounded-full"></div>

          <p className="text-secondary leading-relaxed text-sm sm:text-base">
            At CraftSphere, we are dedicated to preserving the rich cultural
            heritage of Sri Lanka by empowering local artisans. We bridge the
            gap between traditional craftsmanship and the modern world,
            providing a platform for rural creators to showcase their
            extraordinary talents on a global stage.
          </p>

          <p className="text-secondary leading-relaxed text-sm sm:text-base">
            Every piece you purchase directly supports a family, a community,
            and a legacy. From intricate wooden masks hand-carved in Ambalangoda
            to timeless clay pottery from Kegalle, our collection represents the
            true spirit of Sri Lankan artistry.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
