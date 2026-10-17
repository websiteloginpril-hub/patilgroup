const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');

function getBase64Image(filename) {
  const filePath = path.join(publicDir, filename);
  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    return '';
  }
  const ext = path.extname(filename).toLowerCase();
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  if (ext === '.webp') mimeType = 'image/webp';
  if (ext === '.svg') mimeType = 'image/svg+xml';

  const data = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${data.toString('base64')}`;
}

console.log('Reading and encoding images...');
const imgPorrSlap = getBase64Image('porr_slap.jpg');
const imgPg = getBase64Image('pg.png');
const imgPorrLogo = getBase64Image('Porr.png');
const imgPorr1 = getBase64Image('Porr (1).jpg');
const imgPorr2 = getBase64Image('Porr (2).jpg');
const imgPorr3 = getBase64Image('Porr (3).jpg');
const imgPorr4 = getBase64Image('Porr (4).jpg');
const imgAsset1 = getBase64Image('Asset 1.png');
const imgAsset2 = getBase64Image('Asset 2.png');
const imgAsset4 = getBase64Image('Asset 4.png');
const imgAsset5 = getBase64Image('Asset 5.png');
const imgAsset6 = getBase64Image('Asset 6.png');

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
        <img src="${imgPorrSlap}" alt="PORR Slab Track Systems" class="w-full h-full object-cover" />
      </div>
      <div class="relative z-10 p-4 px-6 text-left hero-content">
        <h1 class="hero-title font-bold text-white mb-2 animate-fadeInUp text-4xl">PORR Slab Track<br />Systems</h1>
      </div>

      <!-- Bottom Right Logo Overlay - Mobile -->
      <div class="absolute bottom-6 right-4 z-30 flex items-center gap-4">
        <img src="${imgPg}" alt="Patil Group Logo" class="h-28 w-auto object-contain drop-shadow-lg" />
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-80 drop-shadow flex-shrink-0">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        <img src="${imgPorrLogo}" alt="PORR Logo" class="h-20 w-auto object-contain drop-shadow-lg" />
      </div>
    </div>

    <!-- Desktop Layout Hero -->
    <div class="hidden md:block relative h-screen hero-section">
      <div class="absolute inset-0 hero-image">
        <img src="${imgPorrSlap}" alt="PORR Slab Track Systems" class="w-full h-full object-cover object-center z-0" />
      </div>
      <div class="absolute inset-0 bg-black opacity-50 z-10"></div>
      <div class="absolute inset-0 z-20 flex items-center text-left hero-content">
        <div class="px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          <h1 class="hero-title text-5xl md:text-6xl font-bold text-white mb-4 animate-fadeInUp">
            PORR Slab <br />Track Systems
          </h1>
        </div>
      </div>

      <!-- Bottom Right Logo Overlay (Patil Group Logo + X + PORR Slab Logo) -->
      <div class="absolute bottom-8 right-[8%] md:right-[10%] z-30 flex items-center gap-6 md:gap-8">
        <img src="${imgPg}" alt="Patil Group Logo" class="h-36 sm:h-40 md:h-48 w-auto object-contain drop-shadow-lg" />
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="opacity-80 drop-shadow md:w-9 md:h-9">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        <img src="${imgPorrLogo}" alt="PORR Logo" class="h-24 sm:h-28 md:h-32 w-auto object-contain drop-shadow-lg" />
      </div>
    </div>
  </div>

  <!-- CONTENT SECTION -->
  <div class="relative z-10 bg-white py-4 sm:py-16 md:py-20">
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

          <!-- Mobile-only Carousel -->
          <div id="mobile-carousel" class="block md:hidden relative rounded-xl shadow-xl overflow-hidden min-h-[300px] mt-4 mb-4">
            <div class="carousel-track flex transition-transform duration-700 ease-in-out h-[300px]">
              <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr1}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr2}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr3}" class="w-full h-full object-cover" /></div>
              <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr4}" class="w-full h-full object-cover" /></div>
            </div>
            <div class="absolute bottom-4 right-4 z-10">
              <button class="next-btn bg-black/50 text-white rounded-full p-2 border border-white/80 hover:bg-[#F2913F]">➔</button>
            </div>
            <div class="dots-container absolute bottom-4 left-4 z-10 flex gap-2"></div>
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

          <!-- Gradient Bar (Mobile) -->
          <div
            class="block md:hidden w-full h-4 sm:h-7 my-4 fade-in-section"
            style="background: linear-gradient(90deg, rgba(255, 245, 235, 1) 0%, rgba(255, 235, 205, 0.9) 10%, rgba(242, 145, 63, 0.6) 25%, #F2913F 40%, #1E3888 65%, #8A393B 100%)"
          ></div>
        </div>

        <!-- Right Column Carousel (Desktop) -->
        <div id="desktop-carousel" class="hidden md:block lg:col-span-5 relative rounded-xl shadow-xl overflow-hidden min-h-[380px] md:min-h-[440px] mt-6 lg:-mt-36">
          <div class="carousel-track flex transition-transform duration-700 ease-in-out h-[440px]">
            <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr1}" class="w-full h-full object-cover" /></div>
            <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr2}" class="w-full h-full object-cover" /></div>
            <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr3}" class="w-full h-full object-cover" /></div>
            <div class="w-full flex-shrink-0 h-full relative"><img src="${imgPorr4}" class="w-full h-full object-cover" /></div>
          </div>
          <div class="absolute bottom-6 right-6 z-10">
            <button class="next-btn bg-black/50 text-white rounded-full p-3 border-2 border-white/80 hover:bg-[#F2913F] transition-colors">➔</button>
          </div>
          <div class="dots-container absolute bottom-6 left-6 z-10 flex gap-2"></div>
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

    <!-- WHY PORR SLAB TRACK Section -->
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
          <div class="w-12 h-12 flex items-center justify-center mb-3"><img src="${imgAsset1}" alt="Load & stability icon" class="object-contain w-12 h-12" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Load & stability</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Large load-carrying capacity with high resistance to lateral displacement under dynamic loads.</p>
        </article>

        <!-- Card 2 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-3"><img src="${imgAsset6}" alt="Low vibration icon" class="object-contain w-12 h-12" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Low vibration</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Reduces vibration and ground-borne noise.</p>
        </article>

        <!-- Card 3 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-3"><img src="${imgAsset5}" alt="Faster installation icon" class="object-contain w-12 h-12" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Faster installation</h3>
          <p class="text-gray-500 text-sm leading-relaxed">High degree of prefabrication and top-down construction methodology speeds up installation.</p>
        </article>

        <!-- Card 4 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-3"><img src="${imgAsset2}" alt="Reduced maintenance icon" class="object-contain w-12 h-12" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Reduced maintenance</h3>
          <p class="text-gray-500 text-sm leading-relaxed">The repair concept built into the design keeps whole-life maintenance costs low.</p>
        </article>

        <!-- Card 5 -->
        <article class="stack-card">
          <div class="w-12 h-12 flex items-center justify-center mb-3"><img src="${imgAsset4}" alt="Broad Gauge ready icon" class="object-contain w-12 h-12" /></div>
          <h3 class="text-lg font-bold text-[#8A393B] mb-2">Broad Gauge ready</h3>
          <p class="text-gray-500 text-sm leading-relaxed">Adapted for Indian Broad Gauge Conditions.</p>
        </article>
      </div>

      <!-- Desktop Only: Features Grid Box -->
      <div class="hidden md:block fade-in-section">
        <!-- Top Row: 3 Columns -->
        <div class="grid grid-cols-3 divide-x divide-gray-200 border border-gray-200 rounded-t-lg bg-white shadow-sm">
          <!-- Item 1 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${imgAsset1}" alt="Load & stability icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Load & stability</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              Large load-carrying capacity with high resistance to lateral displacement under dynamic loads.
            </p>
          </div>

          <!-- Item 2 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${imgAsset6}" alt="Low vibration icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Low vibration</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              Reduces vibration and ground-borne noise.
            </p>
          </div>

          <!-- Item 3 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${imgAsset5}" alt="Faster installation icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Faster installation</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              High degree of prefabrication and top-down construction methodology speeds up installation.
            </p>
          </div>
        </div>

        <!-- Bottom Row: 2 Centered Cards -->
        <div class="w-2/3 mx-auto grid grid-cols-2 divide-x divide-gray-200 border border-gray-200 rounded-b-lg bg-white shadow-sm -mt-[1px]">
          <!-- Item 4 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${imgAsset2}" alt="Reduced maintenance icon" class="w-12 h-12 object-contain" />
            </div>
            <h3 class="text-lg font-bold text-[#8A393B]">Reduced maintenance</h3>
            <p class="text-gray-500 text-sm leading-relaxed">
              The repair concept built into the design keeps whole-life maintenance costs low.
            </p>
          </div>

          <!-- Item 5 -->
          <div class="p-8 sm:p-10 space-y-4 hover:bg-orange-50/20 transition-colors">
            <div class="w-12 h-12 flex items-center justify-center">
              <img src="${imgAsset4}" alt="Broad Gauge ready icon" class="w-12 h-12 object-contain" />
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
  <footer class="bg-black text-white py-12">
    <div class="max-w-7xl mx-auto px-8 lg:px-16">
      <div class="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-gray-500 text-xs">
          CIN: U60100TG1996PTC023894 | © 2025 Patil Rail Infrastructure Pvt. Ltd. (PRIL) | <strong class="text-gray-400">All rights reserved.</strong>
        </p>
        <button onclick="window.scrollTo({ top: 0, behavior: 'smooth' })" class="bg-[#F2913F] p-3 rounded-full text-black hover:bg-orange-400 transition-colors" aria-label="Scroll to top">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"></line>
            <polyline points="5 12 12 5 19 12"></polyline>
          </svg>
        </button>
      </div>
    </div>
  </footer>

  <script>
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

      if (nextBtn) nextBtn.addEventListener('click', nextSlide);
      setInterval(nextSlide, 3500);
    }

    document.addEventListener('DOMContentLoaded', () => {
      setupCarousel('mobile-carousel');
      setupCarousel('desktop-carousel');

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
console.log('Successfully written standalone portable HTML file to:', outputPath);
