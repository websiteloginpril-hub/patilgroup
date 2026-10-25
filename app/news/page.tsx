"use client";

import React from 'react';

const cards = [
  {
    image: '/IIT Tirupati.png',
    title: 'Patil Group Signs MoU with IIT Tirupati',
    paragraphs: [
      "Patil Group is proud to announce a strategic MoU with IIT Tirupati, bridging academia and industry in service of India's infrastructure future.",
    ],
    bullets: [
      'Research Collaboration: Joint work on real-world challenges across civil engineering, AI/ML and allied domains.',
      'Advanced Testing Facility: Co-developing a first-of-its-kind lab capable of testing track systems and slab structures up to 24 metres.',
      'Talent Development: Shaping the next generation of infrastructure leaders through live industry exposure and technical engagement.'
    ],
    afterText: 'Building enduring value for Indian rail infrastructure "Make in Bharat for the World."',
  },
  {
    image: '/indianrailways.jpg',
    title: 'Honoured by CII for our top railway innovation',
    paragraphs: [
      "Patil Group has been recognised by the Confederation of Indian Industry (CII) as one of the top 10 Indian innovations in the railway sector for its indigenous Stricter Tolerance Track Fastening System, designed to enhance safety and ride comfort on semi-high-speed corridors including Vande Bharat routes.",
    ],
    bullets: [
      'Maintains precise ±1 mm track gauge for superior stability',
      'Proven performance with over a year of sustained improvement on live tracks',
      'No change in existing sleeper or rail components required',
      'Enhances ride quality, reduces track irregularities, and improves safety',
      'Supports the Viksit Bharat vision under Atmanirbhar Bharat',
    ],
  },
  {
    image: '/highspeedtrain.jpg',
    title: 'Modern fastening for high-speed trains',
    paragraphs: [
      "Under the Atmanirbhar Bharat initiative, Patil Group has developed a modern fastening system for Indian Railways' ballasted tracks, supporting semi‑high‑speed (200 km/h) and heavy axle‑load operations with ±1 mm gauge tolerance.",
    ],
    bullets: [
      'High-precision PSC sleeper manufacturing',
      'Specialized molds for accurate rail seat placement',
      'GFN liners with tight tolerance controls',
    ],
  },
  {
    image: '/foundrynews.jpg',
    title: "India's largest foundry opened in Bokaro by Patil Group",
    paragraphs: [
      "Established in 2020, Patil Foundry Bokaro is one of India's largest manufacturers of ductile iron castings, serving global railways and general engineering sectors.",
      "With Indian Railways as a key customer, the foundry features a Disa high-pressure automatic molding line, auto pouring, and sand testing facilities. Focused on quality, it aims for global market leadership.",
    ],
    bullets: [],
  },
  {
    image: '/Bharat fastening1.png',
    title: 'Patil Group Selected for Bharat Fastening Initiative by Indian Railways',
    paragraphs: [
      "Patil Group has been selected under the Bharat Fastening Initiative led by the Ministry of Railways and RDSO for the development of an indigenous modern rail fastening system for Indian Railways.",
      "Only seven Indian manufacturers have been shortlisted under this programme, which focuses on Make in India development of high-performance fastening systems meeting stringent RDSO requirements.",
      "The initiative targets fastening systems designed for mixed traffic conditions: 25T axle load, speeds up to 200 kmph for passenger traffic on ballasted track infrastructure with enhanced safety, durability, and lifecycle reliability.",
      "The programme mandates in-India design and manufacturing, FEM analysis, endurance testing, and compliance with international standards EN 13481 and EN 13146, adapted to Indian railway operating conditions.",
      "Patil Group's selection reflects its five-decade legacy in railway track engineering, backward-integrated manufacturing, and proven expertise in rail fastening systems, aligned with Indian Railways' vision of self-reliant, future-ready rail infrastructure.",
    ],
    bullets: [],
  },
  {
    image: '/whistleblowerpolicynews.jpg',
    title: 'Introducing the whistleblower policy',
    paragraphs: [
      "Patil Group's whistleblower policy enables confidential, anonymous reporting of misconduct or policy violations without fear of retaliation. Aligned with our values of trust and accountability, it fosters a safe, ethical, and transparent work environment.",
    ],
    bullets: [
      'Anonymous & confidential reporting',
      'Zero retaliation',
      'Strong focus on integrity and fairness',
    ],
  },
  {
    image: '/apnatech.jpg',
    title: "Patil Group acquires ApnaTech",
    paragraphs: [
      "Patil Group has acquired Apna Technologies (ApnaTech), a market leader in railway track diagnostics systems. ApnaTech specializes in safety‑enhancing solutions like wheel‑impact load detectors, hot‑box detectors, and onboard systems. This strategic move strengthens Patil Group's position in the growing railway infrastructure sector.",
    ],
    bullets: [],
  },
  {
    image: '/railwaytunnel.jpg',
    title: "India's longest railway tunnel opens to traffic",
    paragraphs: [
      "Patil Group is proud to be part of Asia's second‑longest railway tunnel project, connecting Qazigund and Banihal through an 11 km stretch in Jammu & Kashmir. As a complete system solution provider, Patil supplies RHEDA® bi‑block sleepers and Vossloh 300‑1U fastenings, and offers design and technical support for ballastless track installation. The tunnel enables travel between the regions in just 6.6 minutes.",
    ],
    bullets: [],
  },
  {
    image: '/newstrack.jpg',
    title: "India's first high‑speed ballastless track rail corridor",
    paragraphs: [
      "We are proud to announce the opening of India's first high‑speed ballastless‑track rail corridor—turning a new chapter in high‑speed rail—by M/s Patil Rail Infrastructure Pvt. Ltd., in partnership with the Delhi Airport Metro Express Link (DAMEL).",
    ],
    bullets: [],
  },
];

const NewsPage = () => {
  return (
    <div className="bg-[#F1EFF0] text-gray-800 overflow-hidden min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[50vh] sm:h-[60vh] overflow-hidden hero-section">
        <div className="absolute inset-0 w-full h-full hero-video">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            preload="metadata"
          >
            <source src="/innews.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>

        <div className="absolute inset-0 bg-black/40" />

        <div className="absolute inset-0 z-10 hero-content">
          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:bottom-8 md:left-8 lg:bottom-12 lg:left-12">
            <h1 className="text-white font-bold leading-none text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl">
              News&amp;Events
            </h1>
          </div>
        </div>
      </section>

      {/* Our Latest News Section */}
      <section className="relative py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-clash font-bold mb-6 sm:mb-8 md:mb-10 text-transparent bg-clip-text bg-gradient-to-r from-[#F2913F] to-[#8A393B] text-center lg:text-left">
            Our Latest
          </h2>

          {/* Clean, fitted news boxes with zero empty space and no inner scrolling */}
          <div className="space-y-6 sm:space-y-8">
            {cards.map((newsCard, cardIndex) => (
              <div
                key={cardIndex}
                className="bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row items-stretch">
                  {/* Left image column: perfectly matched to text height, no empty void */}
                  <div className="w-full lg:w-[35%] min-h-[220px] sm:min-h-[260px] lg:min-h-0 relative overflow-hidden flex-shrink-0 bg-neutral-100">
                    <img
                      src={newsCard.image}
                      alt={newsCard.title}
                      className={`w-full h-full transition-transform duration-500 hover:scale-105 ${
                        newsCard.image.includes('Bharat fastening')
                          ? 'object-contain p-4 bg-white'
                          : newsCard.image.includes('IIT Tirupati')
                            ? 'object-cover object-top'
                            : 'object-cover'
                      } absolute inset-0`}
                    />
                  </div>

                  {/* Right content column: wraps text snugly with zero extra whitespace */}
                  <div className="w-full lg:w-[65%] p-6 sm:p-7 md:p-8 flex flex-col justify-center">
                    <h3 className="text-xl sm:text-2xl font-bold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#F2913F] to-[#8A393B] mb-3">
                      {newsCard.title}
                    </h3>

                    <div className="space-y-2.5">
                      {newsCard.paragraphs.map((paragraph, paragraphIndex) => (
                        <p
                          key={paragraphIndex}
                          className="text-gray-700 text-sm sm:text-base leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}

                      {newsCard.bullets && newsCard.bullets.length > 0 && (
                        <div className="pt-2">
                          <p className="text-gray-900 font-semibold text-sm sm:text-base mb-2">
                            Key innovations include:
                          </p>
                          <ul className="space-y-1.5 text-gray-700 text-sm sm:text-base">
                            {newsCard.bullets.map((bullet, bulletIndex) => (
                              <li key={bulletIndex} className="flex items-start">
                                <span className="mt-2 mr-2.5 block h-1.5 w-1.5 rounded-full bg-[#F2913F] flex-shrink-0" />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {newsCard.afterText && (
                        <p className="pt-2 text-gray-700 text-sm sm:text-base leading-relaxed font-medium">
                          {newsCard.afterText}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default NewsPage;
