const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

function getBase64(filename) {
  const filePath = path.join(publicDir, filename);
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return '';
  }
  const ext = path.extname(filename).toLowerCase();
  let mime = 'image/jpeg';
  if (ext === '.png') mime = 'image/png';
  if (ext === '.svg') mime = 'image/svg+xml';
  const data = fs.readFileSync(filePath);
  return `data:${mime};base64,${data.toString('base64')}`;
}

console.log('Encoding images...');
const porrSlap = getBase64('porr_slap.jpg');
const pgLogo = getBase64('pg.png');
const porrLogo = getBase64('porr.png');
const porr1 = getBase64('Porr (1).jpg');
const porr2 = getBase64('Porr (2).jpg');
const porr3 = getBase64('Porr (3).jpg');
const porr4 = getBase64('Porr (4).jpg');
const asset1 = getBase64('Asset 1.png');
const asset2 = getBase64('Asset 2.png');
const asset3 = getBase64('Asset 3.png');
const asset4 = getBase64('Asset 4.png');
const asset5 = getBase64('Asset 5.png');
const asset6 = getBase64('Asset 6.png');

console.log('Generating HTML content...');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PORR Slab Track Systems | Patil Group</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
      color: #1a202c;
    }
    
    .stack-container {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      padding-bottom: 2rem;
    }

    .stack-card {
      position: sticky;
      top: 100px;
      background: white;
      border-radius: 24px;
      padding: 2.5rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
      border: 1px solid rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .stack-card:nth-child(1) { top: 100px; z-index: 1; }
    .stack-card:nth-child(2) { top: 140px; z-index: 2; }
    .stack-card:nth-child(3) { top: 180px; z-index: 3; }
    .stack-card:nth-child(4) { top: 220px; z-index: 4; }
    .stack-card:nth-child(5) { top: 260px; z-index: 5; }
    .stack-card:nth-child(6) { top: 300px; z-index: 6; }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-fadeInUp {
      animation: fadeInUp 0.8s ease-out forwards;
    }

    .fade-in-section {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.6s ease-out, transform 0.6s ease-out;
    }

    .fade-in-section.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body>

  <!-- HERO SECTION -->
  <div class="relative">
    <!-- Mobile Layout Hero -->
    <div class="md:hidden relative h-screen bg-black flex items-center justify-start hero-section">
      <div class="absolute inset-0 opacity-50 hero-image">
        <img src="${porrSlap}" alt="PORR Slab Track Systems" class="w-full h-full object-cover" />
      </div>
      <div class="relative z-10 p-4 px-6 text-left hero-content">
        <h1 class="text-4xl font-bold text-white mb-2 animate-fadeInUp leading-tight">PORR Slab Track<br />Systems</h1>
      </div>

      <!-- Bottom Right Logo Overlay - Mobile -->
      <div class="absolute bottom-6 right-4 z-30 flex items-center gap-4">
        <img src="${pgLogo}" alt="Patil Group Logo" class="h-28 w-auto object-contain drop-shadow-lg" />
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-80 drop-shadow flex-shrink-0">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        <img src="${porrLogo}" alt="PORR Logo" class="h-20 w-auto object-contain drop-shadow-lg" />
      </div>
    </div>

    <!-- Desktop Layout Hero -->
    <div class="hidden md:block relative h-screen hero-section">
      <div class="absolute inset-0 hero-image">
        <img src="${porrSlap}" alt="PORR Slab Track Systems" class="w-full h-full object-cover object-center z-0" />
      </div>
      <div class="absolute inset-0 bg-black opacity-50 z-10"></div>
      <div class="absolute inset-0 z-20 flex items-center text-left hero-content">
        <div class="px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          <h1 class="text-5xl sm:text-6xl md:text-7xl font-bold text-white mb-4 animate-fadeInUp leading-tight">
            PORR Slab <br />Track Systems
          </h1>
        </div>
      </div>

      <!-- Bottom Right Logo Overlay Desktop -->
      <div class="absolute bottom-8 right-[8%] md:right-[10%] z-30 flex items-center gap-6 md:gap-8">
        <img src="${pgLogo}" alt="Patil Group Logo" class="h-36 sm:h-40 md:h-48 w-auto object-contain drop-shadow-lg" />
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-80 drop-shadow md:w-9 md:h-9">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        <img src="${porrLogo}" alt="PORR Logo" class="h-24 sm:h-28 md:h-32 w-auto object-contain drop-shadow-lg" />
      </div>
    </div>
  </div>

  <!-- MAIN CONTENT SECTION -->
  <div class="relative z-10 bg-white py-8 sm:py-16 md:py-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <!-- Section Main Title -->
      <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#8A393B] tracking-tight mb-4 md:mb-8 sm:mb-12 fade-in-section">
        Engineered for speed,<br />built for the long run.
      </h2>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start fade-in-section">
        <!-- Left Column Text -->
        <div class="lg:col-span-7 space-y-6 text-[#4A5568] text-base sm:text-lg leading-relaxed">
          <p>
            The <strong class="font-extrabold text-[#F2913F]">PORR Slab Track System</strong> is a precast modular slab track technology widely used across the world's high-speed and other railway applications.
          </p>

          <p>
            <strong class="font-extrabold text-[#F2913F]">Patil Group</strong> has sealed a strategic, long-term agreement with <strong class="font-extrabold text-[#F2913F]">PORR</strong>, a distinguished Austrian engineering group with more than <strong class="font-extrabold text-[#F2913F]">150 years of legacy</strong>, to manufacture and install the system in India.
          </p>

          <p>
            Operating under license, <strong class="font-extrabold text-[#F2913F]">Patil Group</strong> will take charge of producing, installing and distributing the technology across the country.
          </p>

          <!-- Mobile Carousel -->
          <div class="block md:hidden rounded-xl shadow-xl overflow-hidden min-h-[300px] my-4">
            <div class="carousel-container relative overflow-hidden h-[300px] rounded-xl" id="mobile-carousel">
              <div class="carousel-track flex h-full transition-transform duration-700 ease-in-out">
                <div class="w-full flex-shrink-0 relative h-full"><img src="${porr1}" class="w-full h-full object-cover" /></div>
                <div class="w-full flex-shrink-0 relative h-full"><img src="${porr2}" class="w-full h-full object-cover" /></div>
                <div class="w-full flex-shrink-0 relative h-full"><img src="${porr3}" class="w-full h-full object-cover" /></div>
                <div class="w-full flex-shrink-0 relative h-full"><img src="${porr4}" class="w-full h-full object-cover" /></div>
              </div>
              <button class="next-btn absolute bottom-4 right-4 z-10 bg-black/50 text-white rounded-full p-3 border-2 border-white/80 hover:bg-[#F2913F] hover:border-[#F2913F] transition-colors backdrop-blur-sm">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
              <div class="dots-container absolute bottom-4 left-4 z-10 flex gap-2"></div>
            </div>
          </div>

          <p>
            The system has been selected for India's prestigious <strong class="font-extrabold text-[#F2913F]">RRTS</strong> network & is currently deployed on the <strong class="font-extrabold text-[#F2913F]">Delhi-Meerut corridor</strong>.
          </p>

          <p>
            The design involves stitching the base and <strong class="font-extrabold text-[#F2913F]">the precast slab</strong> by using <strong class="font-extrabold text-[#F2913F]">self compacting concrete</strong>.
          </p>

          <p>
            The topdown construction using <strong class="font-extrabold text-[#F2913F]">spindle bars</strong> assures precise dimensional <strong class="font-extrabold text-[#F2913F]">accuracy and durability</strong> demanded by modern rail networks.
          </p>

          <!-- Gradient Bar Mobile -->
          <div
            class="block md:hidden w-full h-4 sm:h-7 my-4 fade-in-section"
            style="background: linear-gradient(90deg, rgba(255, 245, 235, 1) 0%, rgba(255, 235, 205, 0.9) 10%, rgba(242, 145, 63, 0.6) 25%, #F2913F 40%, #1E3888 65%, #8A393B 100%)"
          ></div>
        </div>

        <!-- Right Column Desktop Carousel -->
        <div class="hidden md:block lg:col-span-5 rounded-xl shadow-xl overflow-hidden min-h-[380px] md:min-h-[440px] mt-6 lg:-mt-36">
          <div class="carousel-container relative overflow-hidden h-[440px] rounded-xl" id="desktop-carousel">
            <div class="carousel-track flex h-full transition-transform duration-700 ease-in-out">
              <div class="w-full flex-shrink-0 relative h-full"><img src="${porr1}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 relative h-full"><img src="${porr2}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 relative h-full"><img src="${porr3}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 relative h-full"><img src="${porr4}" class="w-full h-full object-cover" /></div>
            </div>
            <button class="next-btn absolute bottom-6 right-6 z-10 bg-black/50 text-white rounded-full p-3 border-2 border-white/80 hover:bg-[#F2913F] hover:border-[#F2913F] transition-colors backdrop-blur-sm">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <div class="dots-container absolute bottom-6 left-6 z-10 flex gap-2"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Highlighted Red/Burgundy Banner Section -->
    <div
      class="mt-16 sm:mt-20 py-8 sm:py-10 px-6 sm:px-12 text-white fade-in-section"
      style="background: linear-gradient(90deg, #8A393B 0%, #6E2A2C 50%, #8A393B 100%)"
    >
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-10">
        <!-- 165 km Big Stat -->
        <div class="flex items-baseline shrink-0 md:pr-8 md:border-r md:border-white/30">
          <span class="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight">165</span>
          <span class="text-xl sm:text-2xl font-bold ml-1 text-[#F2913F]">km</span>
        </div>

        <!-- Banner Text -->
        <div class="text-white text-base sm:text-lg md:text-xl font-normal leading-relaxed text-center md:text-left">
          Through the PORR Patil Group partnership, <strong class="font-extrabold text-white">165 km of PORR Slab Track has already been laid across India</strong>, making it one of the largest deployments of semi high-speed slab track technology in the country.
        </div>
      </div>
    </div>

    <!-- WHY PORR SLAB TRACK SECTION -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-12">
      <!-- Section Subtitle -->
      <span class="text-[#F2913F] font-semibold text-xs sm:text-sm tracking-widest uppercase block mb-3 fade-in-section">
        WHY PORR SLAB TRACK
      </span>

      <!-- Section Main Title -->
      <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#8A393B] tracking-tight mb-10 sm:mb-14 fade-in-section">
        Built for performance, designed for long life.
      </h2>

      <!-- Mobile Only: Stacking Cards Layout -->
      <div class="block md:hidden stack-container">
        <!-- Card 1 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset1}" alt="Load & stability icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Load & stability</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Large load-carrying capacity with high resistance to lateral displacement under dynamic loads.</p>
        </article>

        <!-- Card 2 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset2}" alt="Reduced maintenance icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Reduced maintenance</h3>
          <p class="text-gray-500 text-sm leading-relaxed">The repair concept built into the design keeps whole-life maintenance costs low.</p>
        </article>

        <!-- Card 3 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset6}" alt="Low vibration icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Low vibration</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Reduces vibration and ground-borne noise .</p>
        </article>

        <!-- Card 4 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset3}" alt="Compact profile icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Compact profile</h3>
          <p class="text-gray-500 text-sm leading-relaxed"></p>
        </article>

        <!-- Card 5 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset5}" alt="Faster installation icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Faster installation</h3>
          <p class="text-gray-500 text-sm leading-relaxed">High degree of prefabrication and top-down construction methodology speeds up installation.</p>
        </article>

        <!-- Card 6 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-4"><img src="${asset4}" alt="Broad Gauge ready icon" class="w-12 h-12 object-contain" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Broad Gauge ready</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Adapted for Indian Broad Gauge Conditions.</p>
        </article>
      </div>

      <!-- Desktop Only: Features Grid Box -->
      <div class="hidden md:grid border border-gray-200 rounded-lg overflow-hidden bg-white grid-cols-3 divide-x divide-gray-200 shadow-sm fade-in-section">
        <!-- Column 1 -->
        <div class="divide-y divide-gray-200">
          <!-- Item 1 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset1}" alt="Load & stability icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Load & stability</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              Large load-carrying capacity with high resistance to lateral displacement under dynamic loads.
            </p>
          </div>

          <!-- Item 4 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset2}" alt="Reduced maintenance icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Reduced maintenance</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              The repair concept built into the design keeps whole-life maintenance costs low.
            </p>
          </div>
        </div>

        <!-- Column 2 -->
        <div class="divide-y divide-gray-200">
          <!-- Item 2 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset6}" alt="Low vibration icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Low vibration</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              Reduces vibration and ground-borne noise.
            </p>
          </div>

          <!-- Item 5 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset3}" alt="Compact profile icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Compact profile</h3>
            <p class="text-gray-500 text-sm leading-relaxed">

            </p>
          </div>
        </div>

        <!-- Column 3 -->
        <div class="divide-y divide-gray-200">
          <!-- Item 3 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset5}" alt="Faster installation icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Faster installation</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              High degree of prefabrication and top-down construction methodology speeds up installation.
            </p>
          </div>

          <!-- Item 6 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${asset4}" alt="Broad Gauge ready icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Broad Gauge ready</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              Adapted for Indian Broad Gauge Conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- FOOTER -->
  <footer class="bg-black text-white">
    <!-- MOBILE FOOTER (below md) -->
    <div class="md:hidden px-4 py-6">
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0 flex-1">
          <address class="not-italic text-[11px] font-semibold leading-snug">
            6-3-1239/B/111 Raj Bhavan Rd,<br />
            Raj Bhavan Quarters Colony,<br />
            Somajiguda, Hyderabad,<br />
            Telangana India, 500082
          </address>

          <div class="mt-3 space-y-0.5 text-[11px] leading-snug text-gray-300">
            <p><a href="mailto:info@patilgroup.com" class="break-all transition-colors hover:text-orange-400">info@patilgroup.com</a></p>
            <p><a href="tel:+914039556700" class="whitespace-nowrap transition-colors hover:text-orange-400">Tel: +91 40 3955 6700/6800</a></p>
            <p><a href="tel:+914039556750" class="transition-colors hover:text-orange-400">Fax: +91 40 3955 6750</a></p>
          </div>
        </div>

        <nav class="shrink-0 text-right">
          <ul class="space-y-1 text-[12px] text-gray-200">
            <li><a href="/about" class="transition-colors hover:text-orange-400">About Us</a></li>
            <li><a href="/products" class="transition-colors hover:text-orange-400">Products</a></li>
            <li><a href="/systems" class="transition-colors hover:text-orange-400">Systems</a></li>
            <li><a href="/projects" class="transition-colors hover:text-orange-400">Projects</a></li>
            <li><a href="/cme" class="transition-colors hover:text-orange-400">CME</a></li>
            <li><a href="/careers" class="transition-colors hover:text-orange-400">Careers</a></li>
          </ul>
        </nav>
      </div>

      <div class="mt-4 flex items-start justify-between gap-3">
        <div class="flex flex-col items-start gap-2">
          <a href="/contact" class="inline-block rounded-full bg-[#F2913F] px-3 py-1.5 text-[10px] font-bold text-black transition-colors hover:bg-orange-400">CONTACT US</a>
          <a href="/whistleblower" class="inline-block rounded-full bg-[#F2913F] px-3 py-1.5 text-[10px] font-bold text-black transition-colors hover:bg-orange-400">WHISTLEBLOWER</a>
          <a href="/privacy-policy" class="inline-block rounded-full bg-[#F2913F] px-3 py-1.5 text-[10px] font-bold text-black transition-colors hover:bg-orange-400">PRIVACY POLICY</a>
        </div>

        <div class="flex items-center gap-2">
          <button onclick="window.open('https://maps.app.goo.gl/Hyms5ZonVwVXRy6t7?g_st=aw', '_blank')" class="rounded-full bg-[#F2913F] p-1.5 text-black transition-colors hover:bg-orange-400" aria-label="View location on Google Maps">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          </button>
          <a href="https://www.linkedin.com/company/patil-group/" target="_blank" rel="noopener noreferrer" class="flex h-7 w-7 items-center justify-center rounded-full bg-gray-800 transition-colors hover:bg-orange-400" aria-label="Visit Patil Group on LinkedIn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
          </a>
          <button onclick="scrollToTop()" class="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2913F] text-black transition-colors hover:bg-orange-400" aria-label="Scroll to top">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
          </button>
        </div>
      </div>

      <div class="mt-4 border-t border-gray-800 pt-3">
        <p class="text-center text-[10px] leading-snug text-gray-400">
          CIN: U60100TG1996PTC023894 | &copy; 2025 Patil Rail Infrastructure Pvt. Ltd. (PRIL) | <strong>All rights reserved.</strong>
        </p>
        <p class="mt-1 text-center text-[10px] leading-snug text-gray-400">
          Mr. Santosh Sinha, GM - Compliance | +91 9930495226
        </p>
      </div>
    </div>

    <!-- DESKTOP FOOTER (>=md) -->
    <div class="hidden md:block bg-black text-white">
      <div class="max-w-7xl mx-auto px-8 lg:px-16 pt-14 pb-10">
        <div class="grid grid-cols-3 gap-8">
          <!-- Col 1: Address -->
          <div class="flex flex-col items-start">
            <h4 class="text-[#F2913F] font-bold text-lg mb-5 tracking-wide">Address</h4>
            <address class="not-italic">
              <p class="text-white text-[15px] font-medium leading-relaxed mb-4">
                6-3-1239/B/111 Raj Bhavan Rd, Raj Bhavan<br />
                Quarters Colony, Somajiguda, Hyderabad,<br />
                Telangana India, 500082
              </p>
              <div class="text-gray-400 text-[14px] space-y-1">
                <p><a href="mailto:info@patilgroup.com" class="hover:text-[#F2913F] transition-colors">info@patilgroup.com</a></p>
                <p><a href="tel:+914039556700" class="hover:text-[#F2913F] transition-colors">+91 40 3955 6700/6800</a></p>
                <p><a href="tel:+914039556750" class="hover:text-[#F2913F] transition-colors">Fax: +91 40 3955 6750</a></p>
              </div>
            </address>
            <div class="flex gap-3 mt-6">
              <button onclick="window.open('https://maps.app.goo.gl/Hyms5ZonVwVXRy6t7?g_st=aw', '_blank')" class="w-10 h-10 rounded-full bg-[#1a1a1a] border border-gray-700 flex items-center justify-center text-gray-300 hover:text-[#F2913F] hover:border-[#F2913F] transition-all duration-200" aria-label="View location on Google Maps">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              </button>
              <a href="https://www.linkedin.com/company/patil-group/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-[#1a1a1a] border border-gray-700 flex items-center justify-center text-gray-300 hover:text-[#F2913F] hover:border-[#F2913F] transition-all duration-200" aria-label="Visit Patil Group on LinkedIn">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
              </a>
            </div>
          </div>

          <!-- Col 2: Quick Links -->
          <div class="flex flex-col items-start pl-8">
            <h4 class="text-[#F2913F] font-bold text-lg mb-5 tracking-wide">Quick Links</h4>
            <ul class="space-y-3 text-gray-400 text-[14px]">
              <li><a href="/about" class="hover:text-[#F2913F] transition-colors">About Us</a></li>
              <li><a href="/products" class="hover:text-[#F2913F] transition-colors">Products</a></li>
              <li><a href="/systems" class="hover:text-[#F2913F] transition-colors">Systems</a></li>
              <li><a href="/projects" class="hover:text-[#F2913F] transition-colors">Projects</a></li>
              <li><a href="/cme" class="hover:text-[#F2913F] transition-colors">CME</a></li>
              <li><a href="/careers" class="hover:text-[#F2913F] transition-colors">Careers</a></li>
            </ul>
          </div>

          <!-- Col 3: Action Buttons -->
          <div class="flex flex-col gap-4 items-end justify-start pt-1">
            <a href="/contact" class="w-full max-w-[260px] bg-[#7a2d2d] hover:bg-[#8a393b] text-white font-bold text-[13px] tracking-widest uppercase py-4 px-6 rounded-xl text-center transition-all duration-200 hover:brightness-110">CONTACT US</a>
            <a href="/whistleblower" class="w-full max-w-[260px] bg-[#111] hover:bg-[#1a1a1a] text-white font-bold text-[13px] tracking-widest uppercase py-4 px-6 rounded-xl text-center border border-gray-700 hover:border-gray-500 transition-all duration-200">WHISTLEBLOWER POLICY</a>
            <a href="/privacy-policy" class="w-full max-w-[260px] bg-[#111] hover:bg-[#1a1a1a] text-white font-bold text-[13px] tracking-widest uppercase py-4 px-6 rounded-xl text-center border border-gray-700 hover:border-gray-500 transition-all duration-200">PRIVACY POLICY</a>
          </div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-gray-800">
        <div class="max-w-7xl mx-auto px-8 lg:px-16 py-5 flex items-center justify-between">
          <div class="flex-1 text-center">
            <p class="text-gray-500 text-[13px]">
              CIN: U60100TG1996PTC023894 | © 2025 Patil Rail Infrastructure Pvt. Ltd. (PRIL) | <strong class="text-gray-400 font-semibold">All rights reserved.</strong>
            </p>
            <p class="text-gray-500 text-[13px] mt-1">
              Mr. Santosh Sinha, General Manager - Compliance, Mobile: +91 9930495226
            </p>
          </div>
          <button onclick="scrollToTop()" class="shrink-0 ml-6 bg-[#F2913F] w-12 h-12 rounded-full flex items-center justify-center text-black hover:bg-orange-400 transition-all duration-300 shadow-lg hover:-translate-y-1" aria-label="Scroll to top">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  </footer>

  <script>
    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Carousel Logic
    function setupCarousel(containerId) {
      const container = document.getElementById(containerId);
      if (!container) return;

      const track = container.querySelector('.carousel-track');
      const slides = track.children;
      const totalSlides = slides.length;
      const nextBtn = container.querySelector('.next-btn');
      const dotsContainer = container.querySelector('.dots-container');

      let currentIndex = 0;

      // Render Dots
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.className = \`h-2.5 rounded-full transition-all duration-300 \${i === 0 ? 'bg-[#F2913F] w-6' : 'bg-white/60 hover:bg-white w-2.5'}\`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
      }

      function updateDots() {
        const dots = dotsContainer.children;
        for (let i = 0; i < dots.length; i++) {
          if (i === currentIndex) {
            dots[i].className = 'h-2.5 rounded-full transition-all duration-300 bg-[#F2913F] w-6';
          } else {
            dots[i].className = 'h-2.5 rounded-full transition-all duration-300 bg-white/60 hover:bg-white w-2.5';
          }
        }
      }

      function goToSlide(index) {
        currentIndex = index;
        track.style.transform = \`translateX(-\${currentIndex * 100}%)\`;
        updateDots();
      }

      function nextSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        goToSlide(currentIndex);
      }

      nextBtn.addEventListener('click', nextSlide);
      setInterval(nextSlide, 3500);
    }

    document.addEventListener('DOMContentLoaded', () => {
      setupCarousel('mobile-carousel');
      setupCarousel('desktop-carousel');

      // Scroll Fade-in Intersection Observer
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      }, { threshold: 0.1 });

      document.querySelectorAll('.fade-in-section').forEach(section => {
        observer.observe(section);
      });
    });
  </script>
</body>
</html>
`;

const outputPath = path.join(__dirname, '..', 'porr-slab-track-systems.html');
fs.writeFileSync(outputPath, htmlContent, 'utf8');
console.log(`Standalone HTML with Footer successfully generated at: ${outputPath}`);
