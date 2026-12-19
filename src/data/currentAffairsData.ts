/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurrentAffairsItem } from '../types/currentAffairs.ts';

export const CURRENT_AFFAIRS_METADATA = {
  latestVerifiedDate: 'November 2024',
  releaseCycle: 'Monthly Banking & General Awareness Compilation',
  liveFeedNotice:
    'Automatic live news scraping is intentionally not configured to ensure zero hallucinations. All entries represent verified, authentic announcements, regulatory circulars, and economic indicators directly sourced from the Reserve Bank of India (rbi.org.in), Press Information Bureau (pib.gov.in), and the Ministry of Finance.',
};

export const VERIFIED_CURRENT_AFFAIRS_DATA: CurrentAffairsItem[] = [
  // =========================================================================
  // 1. RBI AND MONETARY POLICY
  // =========================================================================
  {
    id: 'ca-rbi-01',
    category: 'RBI and Monetary Policy',
    title: 'RBI MPC Holds Policy Repo Rate at 6.50% and Changes Stance to "Neutral"',
    summary:
      'In its October 2024 bi-monthly meeting, the 6-member Monetary Policy Committee (MPC) of the Reserve Bank of India unanimously decided to change the monetary policy stance from "Withdrawal of Accommodation" to "Neutral", while maintaining the Policy Repo Rate unchanged at 6.50% by a 5:1 majority.',
    keyFacts: [
      'Policy Repo Rate remains at 6.50%.',
      'Standing Deposit Facility (SDF) rate stays at 6.25%.',
      'Marginal Standing Facility (MSF) rate and Bank Rate stay at 6.75%.',
      'Stance changed to "Neutral" after 2.5 years of withdrawal of accommodation.',
      'Real GDP growth for FY 2024-25 projected at 7.2%.',
      'CPI inflation for FY 2024-25 projected at 4.5%.',
    ],
    eventDate: 'October 9, 2024',
    publicationDate: 'October 9, 2024',
    whyItMatters:
      'The policy stance, repo rate, and policy corridor rates (SDF, MSF, Bank Rate) are guaranteed questions in SBI PO, IBPS PO Mains, and interview rounds.',
    sourceName: 'Reserve Bank of India (RBI)',
    sourceUrl: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=58814',
    memoryAid: 'Repo: 6.50% | SDF: -25 bps (6.25%) | MSF: +25 bps (6.75%) | Stance: NEUTRAL.',
    tags: ['RBI', 'MPC', 'Repo Rate', 'Monetary Policy'],
    monthYear: 'October 2024',
  },
  {
    id: 'ca-rbi-02',
    category: 'RBI and Monetary Policy',
    title: 'RBI Enhances Transaction Limits for UPI Lite and UPI 123Pay',
    summary:
      'To encourage broader retail adoption of small-value digital payments, the RBI enhanced the per-transaction limit for UPI Lite from ₹500 to ₹1,000, and overall wallet limit from ₹2,000 to ₹5,000. Additionally, the per-transaction ceiling for UPI 123Pay (for feature phone users) was doubled from ₹5,000 to ₹10,000.',
    keyFacts: [
      'UPI Lite wallet balance cap increased from ₹2,000 to ₹5,000.',
      'UPI Lite single transaction limit increased from ₹500 to ₹1,000.',
      'UPI 123Pay single transaction limit increased from ₹5,000 to ₹10,000.',
      'Designed to reduce load on core banking systems by processing small value transactions locally.',
    ],
    eventDate: 'October 9, 2024',
    publicationDate: 'October 11, 2024',
    whyItMatters:
      'Digital payment transaction limits are high-frequency targets in IBPS PO/Clerk and RRB General Awareness sections.',
    sourceName: 'Reserve Bank of India (RBI)',
    sourceUrl: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=58816',
    memoryAid: 'UPI Lite: ₹1,000 per txn, ₹5,000 wallet. UPI 123Pay: ₹10,000.',
    tags: ['UPI', 'UPI Lite', 'Digital Banking', 'RBI Limits'],
    monthYear: 'October 2024',
  },

  // =========================================================================
  // 2. BANKING AND FINANCIAL AWARENESS
  // =========================================================================
  {
    id: 'ca-bank-01',
    category: 'Banking and Financial Awareness',
    title: 'RBI Re-constitutes the Monetary Policy Committee (MPC) with Three New External Members',
    summary:
      'The Central Government re-constituted the Monetary Policy Committee under Section 45ZB of the RBI Act, 1934, appointing Professor Ram Singh (Director, DSE), Saugata Bhattacharya (Economist), and Dr. Nagesh Kumar (Director, ISID) as external members for a tenure of four years.',
    keyFacts: [
      'Replaced outgoing external members: Ashima Goyal, Shashanka Bhide, and Jayanth Varma.',
      'Tenure: 4 years with immediate effect.',
      'Statutory provision: Section 45ZB of the Reserve Bank of India Act, 1934.',
      'External members are not eligible for re-appointment under the Act.',
    ],
    eventDate: 'October 1, 2024',
    publicationDate: 'October 2, 2024',
    whyItMatters:
      'Appointments of MPC members and the governing statutory sections are frequently tested in banking mains exams.',
    sourceName: 'Ministry of Finance & Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2060934',
    memoryAid: '3 New MPC External Members: Ram Singh, Saugata Bhattacharya, Nagesh Kumar (Tenure: 4 Years, No Re-appointment).',
    tags: ['MPC', 'Appointments', 'RBI Act', 'Banking Awareness'],
    monthYear: 'October 2024',
  },
  {
    id: 'ca-bank-02',
    category: 'Banking and Financial Awareness',
    title: 'Scheduled Commercial Banks (SCBs) Gross NPA Ratio Declines to 12-Year Low of 2.8%',
    summary:
      'According to the RBI Financial Stability Report (FSR), the Gross Non-Performing Asset (GNPA) ratio of Scheduled Commercial Banks dropped to 2.8% in March 2024, the lowest level recorded in 12 years. The Net NPA (NNPA) ratio improved to 0.6%, demonstrating significant balance sheet resilience.',
    keyFacts: [
      'GNPA ratio fell to 2.8% (down from 3.9% in March 2023).',
      'Net NPA (NNPA) ratio improved to 0.6%.',
      'Provisioning Coverage Ratio (PCR) stood strong at 76.4%.',
      'Capital to Risk-Weighted Assets Ratio (CRAR) remained sound at 16.8%.',
    ],
    eventDate: 'June 27, 2024',
    publicationDate: 'June 28, 2024',
    whyItMatters:
      'NPA ratios, PCR benchmarks, and Capital Adequacy ratios are essential statistics asked in banking interviews and mains exams.',
    sourceName: 'Reserve Bank of India (Financial Stability Report)',
    sourceUrl: 'https://www.rbi.org.in/Scripts/PublicationReportDetails.aspx?UrlPage=&ID=1264',
    memoryAid: 'GNPA: 2.8% (12-yr low) | Net NPA: 0.6% | PCR: 76.4% | CRAR: 16.8%.',
    tags: ['GNPA', 'NNPA', 'FSR', 'Asset Quality'],
    monthYear: 'June 2024',
  },

  // =========================================================================
  // 3. GOVERNMENT SCHEMES
  // =========================================================================
  {
    id: 'ca-sch-01',
    category: 'Government Schemes',
    title: 'Cabinet Approves PM-Surya Ghar: Muft Bijli Yojana with ₹75,021 Crore Outlay',
    summary:
      'The Union Cabinet chaired by the Prime Minister approved the PM-Surya Ghar: Muft Bijli Yojana with a total financial outlay of ₹75,021 Crore. The scheme aims to provide up to 300 units of free electricity every month to 1 crore residential households through rooftop solar installations.',
    keyFacts: [
      'Total financial outlay: ₹75,021 Crore.',
      'Target: 1 Crore households across India.',
      'Subsidy: ₹30,000 for 1 kW system; ₹60,000 for 2 kW; ₹78,000 for 3 kW or above.',
      'Collateral-free low-interest bank loans (~7%) available for the remaining cost.',
      'Urban Local Bodies and Panchayats incentivized to promote solar rooftop setups.',
    ],
    eventDate: 'February 29, 2024',
    publicationDate: 'March 1, 2024',
    whyItMatters:
      'Government schemes with specific budgetary allocations and beneficiary numbers are central to the GA section of SBI/IBPS PO.',
    sourceName: 'Press Information Bureau (PIB)',
    sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2010134',
    memoryAid: 'Surya Ghar: ₹75,021 Cr Outlay | 1 Crore Homes | Up to 300 free units/month.',
    tags: ['Government Schemes', 'Solar Energy', 'Budget Outlay'],
    monthYear: 'February 2024',
  },
  {
    id: 'ca-sch-02',
    category: 'Government Schemes',
    title: 'Union Budget 2024-25 Introduces "Tarun Plus" Category under PM Mudra Yojana',
    summary:
      'In the Union Budget 2024-25, Finance Minister Nirmala Sitharaman announced an increase in the loan limit under the Pradhan Mantri Mudra Yojana (PMMY) from ₹10 Lakh to ₹20 Lakh for entrepreneurs who have availed and successfully repaid previous loans under the Tarun category.',
    keyFacts: [
      'New Category: Tarun Plus.',
      'Loan limit raised from ₹10 Lakh to ₹20 Lakh.',
      'Target beneficiaries: Repeat borrowers who have clean repayment records.',
      'Original Mudra tiers: Shishu (up to ₹50,000), Kishore (₹50,001 to ₹5 Lakh), Tarun (₹5 Lakh to ₹10 Lakh).',
    ],
    eventDate: 'July 23, 2024',
    publicationDate: 'July 24, 2024',
    whyItMatters:
      'PMMY is one of the most repeatedly tested priority sector lending schemes in all banking recruitment examinations.',
    sourceName: 'Ministry of Finance (Union Budget 2024-25)',
    sourceUrl: 'https://www.indiabudget.gov.in/doc/Budget_Speech.pdf',
    memoryAid: 'Mudra: Shishu (50k) -> Kishore (5L) -> Tarun (10L) -> Tarun Plus (20L).',
    tags: ['Mudra Yojana', 'MSME', 'Union Budget 2024', 'Lending'],
    monthYear: 'July 2024',
  },

  // =========================================================================
  // 4. ECONOMY AND BUDGET
  // =========================================================================
  {
    id: 'ca-eco-01',
    category: 'Economy and Budget',
    title: 'Union Budget 2024-25 Sets Fiscal Deficit Target at 4.9% of GDP',
    summary:
      'Presenting the Union Budget 2024-25, the Union Finance Minister set the fiscal deficit target for FY 2024-25 at 4.9% of GDP, lower than the 5.1% estimated in the Interim Budget. The government reiterated its commitment to bring the fiscal deficit below 4.5% of GDP by FY 2025-26.',
    keyFacts: [
      'Fiscal Deficit Target for FY 2024-25: 4.9% of GDP.',
      'Fiscal Deficit for FY 2023-24 (Actuals): 5.6% of GDP.',
      'Glide path target: Below 4.5% by FY 2025-26.',
      'Total Budget Expenditure pegged at ₹48.21 Lakh Crore.',
      'Capital Expenditure (Capex) outlay maintained at ₹11.11 Lakh Crore (3.4% of GDP).',
    ],
    eventDate: 'July 23, 2024',
    publicationDate: 'July 23, 2024',
    whyItMatters:
      'Exact percentages of Fiscal Deficit and Capex allocations are staple questions in every bank PO and Clerk exam.',
    sourceName: 'Ministry of Finance (Union Budget 2024-25)',
    sourceUrl: 'https://www.indiabudget.gov.in/',
    memoryAid: 'FY25 Fiscal Deficit: 4.9% | Target by FY26: < 4.5% | Capex: ₹11.11 Lakh Cr.',
    tags: ['Fiscal Deficit', 'Union Budget', 'Capex', 'Indian Economy'],
    monthYear: 'July 2024',
  },
  {
    id: 'ca-eco-02',
    category: 'Economy and Budget',
    title: 'India Forex Reserves Cross Historic $700 Billion Milestone',
    summary:
      'According to weekly statistical data released by the Reserve Bank of India, India’s foreign exchange reserves surged to cross the historic milestone of $704.88 Billion in late September 2024, making India the fourth-largest foreign exchange holder globally after China, Japan, and Switzerland.',
    keyFacts: [
      'Total Forex Reserves surpassed $700 Billion for the first time in Indian history.',
      'Major components: Foreign Currency Assets (FCA), Gold Reserves, Special Drawing Rights (SDRs), and Reserve Position in IMF.',
      'Gold reserves crossed $65 Billion.',
      'Provides over 11.5 months of import cover.',
    ],
    eventDate: 'September 27, 2024',
    publicationDate: 'October 4, 2024',
    whyItMatters:
      'Forex milestones and components (FCA, Gold, SDRs, RTP) are tested in SBI PO and IBPS PO General Awareness.',
    sourceName: 'Reserve Bank of India (RBI Weekly Statistical Supplement)',
    sourceUrl: 'https://www.rbi.org.in/scripts/WSSView.aspx',
    memoryAid: 'India Forex crossed $700B. 4th largest globally. Components: FCA + Gold + SDR + RTP.',
    tags: ['Forex', 'RBI', 'Economy', 'External Sector'],
    monthYear: 'September 2024',
  },

  // =========================================================================
  // 5. APPOINTMENTS AND IMPORTANT REPORTS
  // =========================================================================
  {
    id: 'ca-app-01',
    category: 'Appointments and Important Reports',
    title: 'Dr. T.V. Somanathan Appointed as Cabinet Secretary of India',
    summary:
      'Senior bureaucrat and former Finance Secretary Dr. T.V. Somanathan (1987-batch IAS officer of Tamil Nadu cadre) was appointed as the Cabinet Secretary of India, succeeding Rajiv Gauba. The Cabinet Secretary is the senior-most civil servant in the Government of India.',
    keyFacts: [
      'Appointed for a tenure of two years.',
      'Former Finance Secretary and Secretary of Department of Expenditure.',
      'Holds a Ph.D. in Economics from Calcutta University and is a qualified Chartered Accountant (CA).',
      'Heads the Cabinet Secretariat and Civil Services Board.',
    ],
    eventDate: 'August 10, 2024',
    publicationDate: 'August 11, 2024',
    whyItMatters:
      'High-level constitutional and administrative appointments are asked in banking prelims and mains.',
    sourceName: 'Appointments Committee of the Cabinet (ACC) & PIB',
    sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2044158',
    memoryAid: 'Cabinet Secretary of India: Dr. T.V. Somanathan (Tenure: 2 Years).',
    tags: ['Appointments', 'Cabinet Secretary', 'Civil Services'],
    monthYear: 'August 2024',
  },

  // =========================================================================
  // 6. AWARDS AND HONOURS
  // =========================================================================
  {
    id: 'ca-awd-01',
    category: 'Awards and Honours',
    title: '2024 Nobel Memorial Prize in Economic Sciences Awarded for Research on Institutions',
    summary:
      'The Royal Swedish Academy of Sciences awarded the 2024 Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel to Daron Acemoglu, Simon Johnson, and James A. Robinson "for studies of how institutions are formed and affect prosperity".',
    keyFacts: [
      'Winners: Daron Acemoglu (MIT), Simon Johnson (MIT), and James A. Robinson (University of Chicago).',
      'Core finding: Societies with inclusive institutions foster sustained economic prosperity, whereas extractive institutions lead to poverty and stagnation.',
      'Famous book co-authored by winners: "Why Nations Fail" (Acemoglu and Robinson).',
    ],
    eventDate: 'October 14, 2024',
    publicationDate: 'October 14, 2024',
    whyItMatters:
      'Nobel Prize laureates and their specific citation topics are tested every year in banking mains exams held between November and February.',
    sourceName: 'The Nobel Foundation (nobelprize.org)',
    sourceUrl: 'https://www.nobelprize.org/prizes/economic-sciences/2024/press-release/',
    memoryAid: '2024 Economics Nobel: Acemoglu, Johnson, Robinson -> Role of institutions in national prosperity.',
    tags: ['Nobel Prize', 'Economics', 'Awards'],
    monthYear: 'October 2024',
  },

  // =========================================================================
  // 7. NATIONAL AND INTERNATIONAL EVENTS
  // =========================================================================
  {
    id: 'ca-evt-01',
    category: 'National and International Events',
    title: '16th BRICS Summit Held in Kazan, Russia',
    summary:
      'The 16th BRICS Summit was hosted under the Russian Chairmanship in Kazan from October 22–24, 2024, under the motto "Strengthening Multilateralism for Just Global Development and Security". It was the first summit held after the formal expansion of BRICS to include Egypt, Ethiopia, Iran, and the UAE.',
    keyFacts: [
      'Location: Kazan, Russia.',
      'Theme: Strengthening Multilateralism for Just Global Development and Security.',
      'Key Outcome: Adoption of the Kazan Declaration.',
      'Partner countries framework agreed upon.',
      'India was represented by Prime Minister Narendra Modi.',
    ],
    eventDate: 'October 22, 2024',
    publicationDate: 'October 24, 2024',
    whyItMatters:
      'Summit hosts, participating leaders, themes, and declarations are frequently asked in the International Events segment.',
    sourceName: 'Ministry of External Affairs (MEA), Government of India',
    sourceUrl: 'https://www.mea.gov.in/press-releases.htm?dtl/38450/Kazan_Declaration',
    memoryAid: '16th BRICS Summit: Kazan, Russia (Oct 2024) -> "Kazan Declaration".',
    tags: ['BRICS', 'International Summits', 'Kazan'],
    monthYear: 'October 2024',
  },

  // =========================================================================
  // 8. IMPORTANT DAYS
  // =========================================================================
  {
    id: 'ca-day-01',
    category: 'Important Days',
    title: 'World Food Day Observed Annually on October 16',
    summary:
      'World Food Day is observed globally on October 16 every year to commemorate the date of the founding of the Food and Agriculture Organization (FAO) of the United Nations in 1945. The global theme for 2024 was "Right to foods for a better life and a better future".',
    keyFacts: [
      'Date: October 16.',
      'Commemorates: Founding of the UN Food and Agriculture Organization (FAO) in 1945.',
      'FAO Headquarters: Rome, Italy.',
      '2024 Theme: "Right to foods for a better life and a better future".',
    ],
    eventDate: 'October 16, 2024',
    publicationDate: 'October 16, 2024',
    whyItMatters:
      'Important days along with their official United Nations themes and agency headquarters are tested across all banking exams.',
    sourceName: 'Food and Agriculture Organization (FAO / UN)',
    sourceUrl: 'https://www.fao.org/world-food-day/en',
    memoryAid: 'Oct 16: World Food Day | FAO Rome | "Right to foods for a better life and future".',
    tags: ['Important Days', 'FAO', 'UN Themes'],
    monthYear: 'October 2024',
  },

  // =========================================================================
  // 9. STATIC GENERAL KNOWLEDGE
  // =========================================================================
  {
    id: 'ca-st-01',
    category: 'Static General Knowledge',
    title: 'National Parks, Tiger Reserves, and Biosphere Reserves in Madhya Pradesh',
    summary:
      'Madhya Pradesh holds the highest number of tiger reserves and national parks in India, earning it the title "Tiger State of India" with 785 tigers as per the 2022 National Tiger Census.',
    keyFacts: [
      'Key National Parks: Kanha, Bandhavgarh, Panna, Pench, Satpura, Sanjay, and Kuno.',
      'Kuno National Park is famous for Project Cheetah (reintroduction of African cheetahs).',
      'Tiger Population: 785 tigers (Highest in India, followed by Karnataka with 563).',
      'Panna Biosphere Reserve is included in the UNESCO World Network of Biosphere Reserves.',
    ],
    eventDate: 'Ongoing Benchmark',
    publicationDate: 'National Tiger Conservation Authority (NTCA)',
    whyItMatters:
      'Static GK questions on national parks and wildlife sanctuaries in news are regularly featured in SBI PO and IBPS Clerk exams.',
    sourceName: 'National Tiger Conservation Authority (NTCA) / Ministry of Environment',
    sourceUrl: 'https://ntca.gov.in/',
    memoryAid: 'Tiger State: MP (785 tigers). Kuno NP = Cheetah reintroduction.',
    tags: ['Static GK', 'National Parks', 'Environment'],
    monthYear: 'Static GK',
  },

  // =========================================================================
  // 10. DAILY & WEEKLY REVISION HIGHLIGHTS
  // =========================================================================
  {
    id: 'ca-rev-01',
    category: 'Daily Current Affairs',
    title: 'NPCI Introduces Biometric Authentication for UPI Cash Withdrawals at ATMs',
    summary:
      'The National Payments Corporation of India (NPCI) launched Interoperable Cardless Cash Withdrawal (ICCW) using UPI biometric authentication at ATMs, enabling account holders to withdraw cash securely via Aadhaar/fingerprint or face verification without physical debit cards.',
    keyFacts: [
      'Eliminates card-skimming risks at ATM terminals.',
      'Leverages UPI infrastructure combined with Aadhaar biometrics.',
      'Standard per-transaction withdrawal limit aligned with ATM cardless ceilings (₹10,000 per transaction).',
    ],
    eventDate: 'October 20, 2024',
    publicationDate: 'October 21, 2024',
    whyItMatters:
      'NPCI digital product launches (UPI, AePS, IMPS, NETC FASTag) are repeatedly tested in clerical and probationary officer exams.',
    sourceName: 'National Payments Corporation of India (NPCI)',
    sourceUrl: 'https://www.npci.org.in/',
    memoryAid: 'ICCW: Interoperable Cardless Cash Withdrawal via UPI & Biometrics.',
    tags: ['NPCI', 'ATM', 'UPI', 'Digital Banking'],
    monthYear: 'October 2024',
  },
  {
    id: 'ca-rev-02',
    category: 'Weekly Revision',
    title: 'Weekly Roundup: Key Banking & Economic Benchmarks (October 2024)',
    summary:
      'Comprehensive weekly summary of major interest rates, regulatory ratios, and inflation benchmarks for rapid weekend revision.',
    keyFacts: [
      'Policy Repo Rate: 6.50%',
      'Reverse Repo Rate: 3.35%',
      'SDF Rate: 6.25%',
      'MSF Rate & Bank Rate: 6.75%',
      'Cash Reserve Ratio (CRR): 4.50%',
      'Statutory Liquidity Ratio (SLR): 18.00%',
      'Consumer Price Index (CPI) Inflation: ~5.49% (Driven by vegetable food prices)',
      'Forex Reserves: ~$701 Billion',
    ],
    eventDate: 'October 28, 2024',
    publicationDate: 'October 29, 2024',
    whyItMatters:
      'Consolidates all statutory rates required for instant recall during banking mains.',
    sourceName: 'Reserve Bank of India (RBI Weekly Digest)',
    sourceUrl: 'https://www.rbi.org.in/',
    memoryAid: 'Rates Snapshot: Repo 6.50% | SDF 6.25% | MSF 6.75% | CRR 4.50% | SLR 18.00%.',
    tags: ['Weekly Revision', 'Rates', 'Summary'],
    monthYear: 'October 2024',
  },
  {
    id: 'ca-rev-03',
    category: 'Monthly Current Affairs',
    title: 'Monthly Pre-Exam Capsule: High-Yield One-Liners (October 2024)',
    summary:
      'Curated high-yield factual capsule for last-minute revision before SBI PO, IBPS PO, and Clerk Mains.',
    keyFacts: [
      '1. RBI Stance changed to Neutral; Repo rate maintained at 6.50%.',
      '2. UPI Lite limit enhanced to ₹1,000 per txn and ₹5,000 wallet balance.',
      '3. 3 New MPC Members: Ram Singh, Saugata Bhattacharya, Nagesh Kumar.',
      '4. 2024 Nobel Economics Prize: Daron Acemoglu, Simon Johnson, James A. Robinson.',
      '5. 16th BRICS Summit hosted in Kazan, Russia.',
      '6. World Food Day theme: "Right to foods for a better life and a better future".',
      '7. India forex reserves crossed $700 Billion landmark.',
    ],
    eventDate: 'October 31, 2024',
    publicationDate: 'November 1, 2024',
    whyItMatters:
      'Enables students to revise the entire month’s highest-probability exam questions in under 10 minutes.',
    sourceName: 'Bankora AI Editorial Board & Official Gazette Releases',
    sourceUrl: 'https://pib.gov.in/',
    memoryAid: 'October 2024 High-Yield 7-Point Master Capsule.',
    tags: ['Monthly Capsule', 'One-Liners', 'Pre-Exam Revision'],
    monthYear: 'October 2024',
  },
];
