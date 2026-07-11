import fs from 'fs';
import path from 'path';

const LOGO_OVERRIDES = {
  '148-1489316_ohio-bobcats-logo-png-transparent-ohio-bobcats.png': 'ohio',
  'Akron_Zips_logo_2022.png': 'akron',
  'Air_Force_Falcons_logo.svg.webp': 'air-force',
  'Alabama-Crimson-Tide-Logo.png': 'alabama',
  'Arizona-Wildcats-logo.png': 'arizona',
  'Arizona_State_Sun_Devils_logo.png': 'arizona-state',
  'Arkansas-Razorbacks-logo.png': 'arkansas',
  'Austin-Peay-Governors-logo.png': 'austin-peay',
  'Auburn-Tigers-logo.png': 'auburn',
  'Ball-State-Cardinals-logo.png': 'ball-state',
  'Belmont_Bruins_logo.png': 'belmont',
  'BGfalcon.png': 'bowling-green',
  'Boise-State-Broncos-Secondary-Logo.png': 'boise-state',
  'BYU-Cougars-Logo.png': 'brigham-young',
  'bethune-cookman.png': 'bethune-cookman',
  'Boston_College_Eagles_logo.png': 'boston-college',
  'Cal-State-Fullerton-Titans-Logo.png': 'fullerton-state',
  'Cal-State-Northridge-Matadors-Logo-2006.png': 'northridge-state',
  'California-Baptist-Lancers-Logo.png': 'california-baptist',
  'California-Golden-Bears-Alternate-Logo.png': 'california',
  'Cal_Poly_Mustangs_logo.png': 'cal-poly',
  'Campbell-Fighting-Camels-Logo-2008.png': 'campbell',
  'Central_Michigan_Chippewas_logo.svg.webp': 'central-michigan',
  'Clemson-Tigers-Logo.png': 'clemson',
  'cleveland_state_vikings_logo_secondary_2007_sportslogosnet-6035.png': 'cleveland-state',
  'Colgate_University.png': 'colgate',
  'Colorado-Buffaloes-Logo.png': 'colorado',
  'Colorado-State-Rams-Logo-1982.png': 'colorado-state',
  'college_of_charleston_cougars_logo_secondary_20131241.png': 'charleston',
  'Davidson-Wildcats-Logo.png': 'davidson',
  'Denver-Pioneers-Logo.png': 'denver',
  'delaware_blue_hens_logo_secondary_20097220.png': 'delaware',
  'detroitmercy_2001_transparent.png': 'detroit-mercy',
  'duquesne_dukes_logo_primary_20197905.png': 'duquesne',
  'Duke_Athletics_logo.png': 'duke',
  'East_Tennessee_State_Buccaneers_logo.png': 'east-tennessee-state',
  'Eastern-Michigan-Eagles-logo.png': 'eastern-michigan',
  'Eastern_Washington_Eagles_logo.svg.webp': 'eastern-washington',
  'farleighdickinson.png': 'fairleigh-dickinson',
  'Florida-Atlantic-Owls-logo.png': 'florida-atlantic',
  'florida-gators-logo-png-transparent1.png': 'florida',
  'Florida-Gulf-Coast-Eagles-secondary-logo.png': 'florida-gulf-coast',
  'Florida_State_Seminoles_logo.png': 'florida-state',
  'Fordham-Rams-Basketball-Logo-.png': 'fordham',
  'Fort-Wayne-Mastodons-Logo-2016.png': 'fort-wayne',
  'Fresno-State-Bulldogs-Logo.png': 'fresno-state',
  'Furman-Paladins-logo.png': 'furman',
  'Gardner-Webb-Runnin-Bulldogs-Logo.png': 'gardner-webb',
  'georgetown-hoyas-logo-png_seeklogo-516724.png': 'georgetown',
  'george_mason.png': 'george-mason',
  'Georgia-State-Panthers-alternate-logo.png': 'georgia-state',
  'Georgia_Bulldogs_logo.png': 'georgia',
  'Georgia_Tech_Yellow_Jackets_logo.png': 'georgia-tech',
  'Gonzaga-Bulldogs-secondary-logo.png': 'gonzaga',
  'Hartford_Hawks_logo.svg': 'hartford',
  'Hawaii-Warriors-logo.png': 'hawaii',
  'hofstra.png': 'hofstra',
  'Illinois_Block_I.png': 'illinois',
  'Indiana_Hoosiers_logo.svg.webp': 'indiana',
  'Iona-Gaels-Logo-2003.png': 'iona',
  'iowa-hawkeyes-logo-png_seeklogo-449362.png': 'iowa',
  'Jacksonville-State-Gamecocks-Logo-1998.png': 'jacksonville-state',
  'james-madison-dukes-logo-png-transparent.png': 'james-madison',
  'Kentucky_Wildcats_logo_2015.png': 'kentucky',
  'Lehigh-Mountain-Hawks-logo.png': 'lehigh',
  'LSU-logo.png': 'lsu',
  'LIU_Sharks_logo.svg': 'liu-brooklyn',
  'Liberty_university.png': 'liberty',
  'lipscomb_bisons_logo_secondary_2020sportslogosnet7305.png': 'lipscomb',
  'long-beach-state-logo-png_seeklogo-306226.png': 'long-beach-state',
  'longwood.png': 'longwood',
  'Louisville_Cardinals_logo.png': 'louisville',
  'LoyolaMD_WordmarkLogo.png': 'loyola-md',
  'loyola_marymount_university.png': 'loyola-marymount',
  'Manhattan College.png': 'manhattan',
  'Marist-Red-Foxes-Logo-1981.png': 'marist',
  'Michigan_Wolverines_Block_M.png': 'michigan',
  'michigan-state-university-logo-png-transparent.png': 'michigan-state',
  'Mississippi-State-Bulldogs-alternate-logo.png': 'mississippi-state',
  'Missouri-Tigers-logo.png': 'missouri',
  'Marquette_mu_small.png': 'marquette',
  'maryland_terrapins_2012-pres.webp': 'maryland',
  'Miami-Ohio-RedHawks-Logo.png': 'miami-oh',
  'Miami_Hurricanes_logo.png': 'miami',
  'monmouth_university.png': 'monmouth',
  'Murray_State_Racers_logo.png': 'murray-state',
  'nevada-wolf-pack-logo-300x300.webp': 'nevada',
  'NC_State_Wolfpack_logo.png': 'nc-state',
  'Niagara_Purple_Eagles_New_Logo.png': 'niagara',
  'Nicholls-State-Colonels-logo.png': 'nicholls-state',
  'ohiostate.png': 'ohio-state',
  'Old_Dominion_Athletics_logo_wordmark.svg.webp': 'old-dominion',
  'Oakland-Golden-Grizzlies-Logo-2013.png': 'oakland',
  'ole-miss-logo-png_seeklogo-628396.png': 'ole-miss',
  'Oregon-State-Beavers-logo.png': 'oregon-state',
  'Oregon_Ducks_logo.png': 'oregon',
  'Nebraska-Cornhuskers-Logo.png': 'nebraska',
  'Northwestern_Wildcats_logo.svg.webp': 'northwestern',
  'njit_highlanders_2006-pres_s.png': 'njit',
  'northeastern.png': 'northeastern',
  'NorthCarolinaA&T_Interlock_Lettermark.png': 'nc-a-t',
  'northern-colorado-bears-logo-png_seeklogo-306895.png': 'northern-colorado',
  'Northern_Kentucky_Norse_logo.png': 'northern-kentucky',
  'notredame.png': 'notre-dame',
  'north_carolina.png': 'north-carolina',
  'Pacific-Tigers-Logo.png': 'pacific',
  'Portland-State-Vikings-logo.png': 'portland-state',
  'Penn-State-Nittany-Lions-logo.png': 'penn-state',
  'Pepperdine_baseball_logo.png': 'pepperdine',
  'Pittsburgh-Panthers-logo.png': 'pittsburgh',
  'Providence_Friars_logo.svg': 'providence',
  'Purdue-Boilermakers-Logo.png': 'purdue',
  'Rhode_Island_Rams_logo.svg.webp': 'rhode-island',
  'Radford_Highlanders_logo.png': 'radford',
  '2000px-Rutgers_athletics_logo.svg_.png': 'rutgers',
  '2268_buffalo_bulls-alternate-2007.png': 'buffalo',
  'richmond-spiders-1-logo-png-transparent.png': 'richmond',
  'rider.png': 'rider',
  'robert-morris-colonials-logo.png': 'robert-morris',
  'Sacramento_State_Hornets_logo.png': 'sacramento-state',
  'saint-josephs-hawks-logo-png_seeklogo-347426.png': 'st-joseph-s',
  'Seton-Hall-Pirates-logo.png': 'seton-hall',
  'Seattle_redhawks_logo.png': 'seattle',
  "St._John's_Athletics_logo.png": 'st-john-s',
  'Saint-Marys-Gaels-logo.png': 'st-mary-s',
  'Saint_Painters_Mascot_Head_rgb.png': 'st-peter-s',
  'San-Jose-State-Spartans-logo.png': 'san-jose-state',
  'San_Diego_State_Aztecs_logo.png': 'san-diego-state',
  'san-diego-logo.png': 'san-diego',
  'San-Francisco-Dons-Logo-2001.png': 'san-francisco',
  'siena-saints-6-logo-png-transparent.png': 'siena',
  'south-carolina-gamecocks-block-c-logo-png_seeklogo-317258.png': 'south-carolina',
  'South-Florida-Bulls-Logo.png': 'south-florida',
  'southern-miss-golden-eagles-logo-png_seeklogo-408202.png': 'southern-mississippi',
  'st-francis-terriers-logo-png_seeklogo-195944.png': 'st-francis',
  'Stony_Brook_Seawolves_logo.png': 'stony-brook',
  'stanford.png': 'stanford',
  'st_bonaventure_bonnies_2025-pres_a.png': 'st-bonaventure',
  'Syracuse-Orange-logo.png': 'syracuse',
  'temple-university-owls-ncaa-logo-sticker-u4e69-5833-x418.png': 'temple',
  'Tennessee-Volunteers-logo.png': 'tennessee',
  'Texas_A&M_Aggies_Primary_Logo_(2021-Present).png': 'texas-a-m',
  'Toledo-Rockets-logo.png': 'toledo',
  'Tulane-Green-Wave-logo.png': 'tulane',
  'UCF_Knights_logo.svg': 'central-florida',
  'UNLV-Rebels-logo.png': 'unlv',
  'uconn-huskies-logo.png': 'connecticut',
  'UCLA_Bruins_logo.png': 'ucla',
  'uc-davis-aggies-9-logo-png-transparent.png': 'uc-davis',
  'UCI_Anteaters_logo.png': 'uc-irvine',
  'UCSB-Gauchos-logo.png': 'uc-santa-barbara',
  'UC_Riverside_Athletics_Logo_2020.png': 'uc-riverside',
  'uncgreensboro.png': 'unc-greensboro',
  'University-of-Minnesota-Emblem.png': 'minnesota',
  'usc_logo.png': 'usc',
  'Utah-Valley-Wolverines-logo.png': 'utah-valley',
  'Utah_State_Aggies_logo.svg.webp': 'utah-state',
  'utah-utes-2-logo-png-transparent.png': 'utah',
  'VCU_Athletics_Logo.png': 'vcu',
  'Vermont-Catamounts-logo.png': 'vermont',
  'Vanderbilt-Commodores-Logo.png': 'vanderbilt',
  'Villanova_Wildcats_logo.svg.webp': 'villanova',
  'Virginia-Tech-Hokies-Logo.png': 'virginia-tech',
  'virginia_cavs.png': 'virginia',
  'Wagner.png': 'wagner',
  'weber_state_wildcats_logo_wordmark_2023_sportslogosnet-8988.png': 'weber-state',
  'Wake_Forest_University_Athletic_logo.png': 'wake-forest',
  'Washington_Huskies_logo.png': 'washington',
  'washington-state-cougars-logo-png_seeklogo-324842.png': 'washington-state',
  'westernmichigan.png': 'western-michigan',
  'Wisconsin_Badgers_logo.svg.webp': 'wisconsin',
  'William_&_Mary_Athletics_logo.png': 'william-mary',
  'Winthrop-Eagles-logo.png': 'winthrop',
  'Wofford_Terriers_logo.png': 'wofford',
  'Wyoming_Athletics_logo.svg.webp': 'wyoming',
  'Wright-State-Raiders-logo.png': 'wright-state',
  'army_black_knights_logo_primary_20062917.png': 'army',
  'Brown-Bears-Logo.png': 'brown',
  'Columbia_Lions_logo.svg': 'columbia',
  'Cornell-Big-Red-Logo.png': 'cornell',
  'Dartmouth-Big-Green-logo.png': 'dartmouth',
  'Harvard-Crimson-Logo-2002.png': 'harvard',
  'Maine-Black-Bears-logo.png': 'maine',
  'UMass_Amherst_athletics_logo.svg.webp': 'massachusetts',
  'navy college.png': 'navy',
  'New-Hampshire-Wildcats-Logo.png': 'new-hampshire',
  'norfolkstate.png': 'norfolk-state',
  'Penn-Quakers-logo.png': 'pennsylvania',
  'princeton_tigers_logo_secondary_20048875.png': 'princeton',
  'umass_lowell_river_hawks_logo_secondary_2016_sportslogosnet-1602.png': 'umass-lowell',
  'UMBCretrievers_JUSTHEAD-on-white-or-black.png': 'umbc',
  'Yale-Bulldogs-logo.png': 'yale',
  'Drake_Bulldogs_logo.svg': 'drake',
  'Idaho_Vandals_logo.svg': 'idaho',
  'idaho-state-ncaa-logo-sticker-u76a1-7627-x418.png': 'idaho-state',
  'illinoisstate.png': 'illinois-state',
  'Missouri_State_Athletics_logo.svg': 'missouri-state',
  'Montana_logo_from_NCAA.svg.webp': 'montana',
  'MontanaState.webp': 'montana-state',
  'umkc.svg': 'missouri-kc',
  'NIU.png': 'northern-illinois',
  'northern iowa.png': 'northern-iowa',
  'North-Dakota-Fighting-Hawks-logo.png': 'north-dakota',
  'North_Dakota_State_Bison_logo.svg': 'north-dakota-state',
  'South-Dakota-State-Jackrabbits-Logo-500x281.png': 'south-dakota-state',
  'South_Dakota_Coyotes_logo.svg.webp': 'south-dakota',
  'southern_illinois_salukis_2001-presw-1.webp': 'southern-illinois',
  'university-of-nebraska-omaha-logo-png_seeklogo-433374.png': 'omaha',
  'Baylor-Bears-Logo-2005.png': 'baylor',
  'Flying WV - Gold w Blue-310x310-310x291.png': 'west-virginia',
  'favicon-300x300-1.png': 'louisiana-tech',
  'University_of_Houston_Logo.svg.webp': 'houston',
  'Iowa-State-Cyclones-logo.png': 'iowa-state',
  'Kansas-State-Wildcats-logo.png': 'kansas-state',
  'KUMarks_Jayhawk.png': 'kansas',
  'University-of-Louisiana-Lafayette_Icon.webp': 'louisiana-lafayette',
  'Oklahoma-Sooners-logo.png': 'oklahoma',
  'oklahomastate.png': 'oklahoma-state',
  'SMU-Mustangs-logo.png': 'southern-methodist',
  'spirit-logo-purple-rgb.png': 'stephen-f-austin',
  'TCU-Logo.png': 'texas-christian',
  'Texas-Tech-Red-Raiders-Logo-2007.png': 'texas-tech',
  'texas-longhorns-ncaa-logo-sticker-uec75-33e5-x418.png': 'texas',
  'Tulsa-Golden-Hurricane-Logo-2016.png': 'tulsa',
  'arkansas-state-red-wolves-logo.png': 'arkansas-state',
  'convert.webp': 'north-texas',
  'Grand-Canyon-Antelopes-Logo.png': 'grand-canyon',
  'lamar-cardinals-logo-png_seeklogo-618210.png': 'lamar',
  'New-Mexico-State-Aggies-Logo-2006.png': 'new-mexico-state',
  'New_Mexico_Lobos_logo.svg': 'new-mexico',
  'NorthernArizona.png': 'northern-arizona',
  'oral_roberts_golden_eagles_logo_secondary_2017_sportslogosnet-5878.png': 'oral-roberts',
  'Prairie-View-AM-Panthers-logo.png': 'prairie-view-a-m',
  'rice_owls_logo_alternate_2017_sportslogosnet-9045.png': 'rice',
  'Sam-Houston-State-Bearkats-logo.png': 'sam-houston-state',
  'southernutah.png': 'southern-utah',
  'Texas_Southern_Tigers_logo.svg.webp': 'texas-southern',
  'texasstate.png': 'texas-state',
  'UT_Arlington_Mavericks_logo.svg.webp': 'ut-arlington',
  'UTSA_Athletics_logo.svg': 'utsa',
  'Bradley_Braves_logo.svg': 'bradley',
  'Butler-Bulldogs-Logo-2015.png': 'butler',
  'Cincinatti.png': 'cincinnati',
  'Creighton_Bluejays_logo.svg': 'creighton',
  'dayton.png': 'dayton',
  'DePaul_Athletics_Logo_NEW2025.png': 'depaul',
  'Indiana_State_Sycamores_logo.svg': 'indiana-state',
  'Loyola-Ramblers-logo.png': 'loyola-chicago',
  'Marshall_Thundering_Herd_logo.svg': 'marshall',
  'Memphis_Tigers_logo.svg': 'memphis',
  'Middle-Tennessee-Blue-Raiders-logo.png': 'middle-tennessee-state',
  'Saint_Louis_Billikens_logo.svg.webp': 'st-louis',
  'valparaiso.webp': 'valparaiso',
  'Western-Kentucky-Hilltoppers-logo.png': 'western-kentucky',
  'Wichita_State_Shockers_logo.svg': 'wichita-state',
  'Xavier_Musketeers_logo.svg.webp': 'xavier',
};

function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function scoreMatch(filename, school) {
  const fileNorm = normalize(path.basename(filename, path.extname(filename)));
  const nameNorm = normalize(school.name);
  const slugNorm = normalize(school.slug);

  if (fileNorm === nameNorm || fileNorm === slugNorm) return 200;
  if (fileNorm.includes(nameNorm) || nameNorm.includes(fileNorm)) return 150;
  if (fileNorm.includes(slugNorm) || slugNorm.includes(fileNorm)) return 140;

  const words = school.name
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 && !['state', 'the'].includes(w));

  let score = 0;
  for (const word of words) {
    const w = normalize(word);
    if (w.length > 2 && fileNorm.includes(w)) score += 35;
  }
  return score;
}

export function matchLogosToSchools(schools, logosDir) {
  if (!fs.existsSync(logosDir)) {
    return { logoMap: new Map(), files: [], version: 0, unmatched: [] };
  }

  const files = fs.readdirSync(logosDir).filter((f) => /\.(png|jpe?g|svg|webp)$/i.test(f));
  const slugToFile = new Map();
  const usedFiles = new Set();
  const unmatched = [];

  for (const file of files) {
    if (LOGO_OVERRIDES[file]) {
      slugToFile.set(LOGO_OVERRIDES[file], file);
      usedFiles.add(file);
    }
  }

  for (const school of schools) {
    if (slugToFile.has(school.slug)) continue;

    let best = null;
    let bestScore = 0;
    for (const file of files) {
      if (usedFiles.has(file)) continue;
      const score = scoreMatch(file, school);
      if (score > bestScore) {
        bestScore = score;
        best = file;
      }
    }
    if (best && bestScore >= 70) {
      slugToFile.set(school.slug, best);
      usedFiles.add(best);
    }
  }

  for (const file of files) {
    if (!usedFiles.has(file)) unmatched.push(file);
  }

  let version = 0;
  for (const file of slugToFile.values()) {
    const stat = fs.statSync(path.join(logosDir, file));
    version = Math.max(version, stat.mtimeMs);
  }

  return { logoMap: slugToFile, files, version: Math.floor(version), unmatched };
}

export function publishLogos(logoMap, logosDir, publicLogosDir) {
  fs.mkdirSync(publicLogosDir, { recursive: true });

  for (const existing of fs.readdirSync(publicLogosDir)) {
    if (/\.(png|jpe?g|svg|webp)$/i.test(existing)) {
      fs.unlinkSync(path.join(publicLogosDir, existing));
    }
  }

  const published = new Map();
  for (const [slug, file] of logoMap) {
    const ext = path.extname(file).toLowerCase() || '.png';
    const outName = `${slug}${ext}`;
    fs.copyFileSync(path.join(logosDir, file), path.join(publicLogosDir, outName));
    published.set(slug, outName);
  }
  return published;
}
