/**
 * SUSARU Naturals — Product Catalog Data File
 * ===========================================
 * නව නිෂ්පාදනයක් එක් කිරීමට (How to add a new product):
 * 1. පහත `SUSARU_DEFAULT_PRODUCTS` array එකට නව object එකක් එක් කරන්න, නැතහොත්
 * 2. වෙබ් අඩවියේ ඇති "+ නව නිෂ්පාදන එක් කරන්න" (Manage Products) බොත්තම ඔබා
 *    නව නිෂ්පාදනය එක් කර "products.js බාගත කරන්න" මගින් මෙම ගොනුව update කරන්න.
 */

window.SUSARU_CONFIG = {
  brandName: 'SUSARU Naturals',
  brandSinhala: 'සුසරු නැචුරල්ස්',
  whatsappNumberDisplay: '075 430 3080',
  whatsappInternational: '94754303080',
  telHref: 'tel:+94754303080',
  currency: 'රු.'
};

window.SUSARU_DEFAULT_PRODUCTS = [
  {
    id: 'susaru-vermiwash-1l',
    nameSi: 'SUSARU Naturals Vermiwash – කාබනික දියර පොහොර (1L)',
    nameEn: 'Vermiwash – Organic Liquid Nutrition',
    subtitle: 'තේ වගාව සඳහා විශේෂිත 100% ස්වභාවික දියර පොහොර',
    category: 'liquid-fertilizer',
    categoryLabel: 'කාබනික දියර පොහොර',
    size: 'ලීටර් 1 බෝතලය (1 Liter)',
    price: 350,
    badge: '100% ස්වභාවිකයි',
    image: 'assets/images/vermiwash-bottle.png',
    inStock: true,
    descriptionSi:
      'තේ වගාවේ දලු අස්වැන්න (Flush) වැඩි කර ගැනීමටත්, පඳුරුවල සෞඛ්‍ය සම්පන්න වර්ධනය හා පෝෂණය ඉහළ නැංවීමටත් නිපදවූ පිරිසිදු වර්මිවොෂ් (Vermiwash) කාබනික දියර පොහොරයි. කෘත්‍රිම රසායනික ද්‍රව්‍ය කිසිවක් අඩංගු නොවේ.',
    highlights: [
      'නයිට්‍රජන් (N), පොස්පරස් (P), පොටෑසියම් (K) හා සින්ක් (Zn) අඩංගුයි',
      'ස්වභාවික Auxins, Cytokinins සහ හිතකර ක්ෂුද්‍රජීවීන්ගෙන් සමන්විතයි',
      'සාමාන්‍ය යෙදීම 1:5 අනුපාතයෙන් (අක්කරයකට ලීටර් 7–10)',
      '100% පරිසර හිතකාමී හා රසායනික අපද්‍රව්‍යවලින් තොරයි'
    ],
    dosageNote: 'ලීටර් 16 ටැංකියකට වර්මිවොෂ් ලීටර් 2.5 + ක්ලෝරීන් රහිත ජලය ලීටර් 13.5'
  }
];
