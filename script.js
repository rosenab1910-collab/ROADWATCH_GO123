const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const ROAD_DATA = [
  {
    id: "RW-R001",
    name: "NH-48 Delhi Jaipur Corridor",
    type: "NH",
    state: "Rajasthan",
    district: "Jaipur",
    length_km: 42.6,
    condition_score: 4.1,
    last_repair_date: "2024-10-18",
    next_scheduled_repair: "2025-06-12",
    contractor_name: "Shree Ganesh Infra Works Pvt. Ltd.",
    contractor_contact: "+91-98100-11420",
    construction_year: 2008,
    coordinates: { lat: 26.9124, lng: 75.7873 },
    condition_history: [
      { month: "2024-01", score: 4.0 },
      { month: "2024-02", score: 4.1 },
      { month: "2024-03", score: 4.0 },
      { month: "2024-04", score: 3.9 },
      { month: "2024-05", score: 4.0 },
      { month: "2024-06", score: 4.1 },
      { month: "2024-07", score: 4.0 },
      { month: "2024-08", score: 3.9 },
      { month: "2024-09", score: 4.0 },
      { month: "2024-10", score: 4.2 },
      { month: "2024-11", score: 4.1 },
      { month: "2024-12", score: 4.1 },
    ],
    issues_reported: 14,
  },
  {
    id: "RW-R002",
    name: "SH-1 Ahmedabad Mehsana Highway",
    type: "SH",
    state: "Gujarat",
    district: "Mehsana",
    length_km: 28.4,
    condition_score: 3.7,
    last_repair_date: "2024-08-05",
    next_scheduled_repair: "2025-04-28",
    contractor_name: "Narmada Road Builders",
    contractor_contact: "+91-98250-44019",
    construction_year: 2011,
    coordinates: { lat: 23.5677, lng: 72.3693 },
    condition_history: [
      { month: "2024-01", score: 3.6 },
      { month: "2024-02", score: 3.6 },
      { month: "2024-03", score: 3.5 },
      { month: "2024-04", score: 3.5 },
      { month: "2024-05", score: 3.6 },
      { month: "2024-06", score: 3.6 },
      { month: "2024-07", score: 3.7 },
      { month: "2024-08", score: 3.8 },
      { month: "2024-09", score: 3.8 },
      { month: "2024-10", score: 3.7 },
      { month: "2024-11", score: 3.7 },
      { month: "2024-12", score: 3.7 },
    ],
    issues_reported: 11,
  },
  {
    id: "RW-R003",
    name: "MDR-17 Pune Shirur Link Road",
    type: "MDR",
    state: "Maharashtra",
    district: "Pune",
    length_km: 19.8,
    condition_score: 3.2,
    last_repair_date: "2024-07-22",
    next_scheduled_repair: "2025-03-16",
    contractor_name: "Konkan Civil Contractors",
    contractor_contact: "+91-98703-88112",
    construction_year: 2014,
    coordinates: { lat: 18.5204, lng: 73.8567 },
    condition_history: [
      { month: "2024-01", score: 3.3 },
      { month: "2024-02", score: 3.3 },
      { month: "2024-03", score: 3.2 },
      { month: "2024-04", score: 3.1 },
      { month: "2024-05", score: 3.1 },
      { month: "2024-06", score: 3.0 },
      { month: "2024-07", score: 3.2 },
      { month: "2024-08", score: 3.2 },
      { month: "2024-09", score: 3.2 },
      { month: "2024-10", score: 3.3 },
      { month: "2024-11", score: 3.2 },
      { month: "2024-12", score: 3.2 },
    ],
    issues_reported: 18,
  },
  {
    id: "RW-R004",
    name: "Village Road to Bhadrachalam Block",
    type: "Village",
    state: "Telangana",
    district: "Bhadradri Kothagudem",
    length_km: 12.7,
    condition_score: 2.9,
    last_repair_date: "2024-06-14",
    next_scheduled_repair: "2025-02-20",
    contractor_name: "Deccan Rural Roads Co.",
    contractor_contact: "+91-98480-22590",
    construction_year: 2016,
    coordinates: { lat: 17.6681, lng: 80.8923 },
    condition_history: [
      { month: "2024-01", score: 3.0 },
      { month: "2024-02", score: 3.0 },
      { month: "2024-03", score: 2.9 },
      { month: "2024-04", score: 2.8 },
      { month: "2024-05", score: 2.8 },
      { month: "2024-06", score: 2.9 },
      { month: "2024-07", score: 2.9 },
      { month: "2024-08", score: 2.8 },
      { month: "2024-09", score: 2.8 },
      { month: "2024-10", score: 2.9 },
      { month: "2024-11", score: 2.9 },
      { month: "2024-12", score: 2.9 },
    ],
    issues_reported: 22,
  },
  {
    id: "RW-R005",
    name: "NH-27 Gorakhpur Basti Stretch",
    type: "NH",
    state: "Uttar Pradesh",
    district: "Basti",
    length_km: 35.3,
    condition_score: 4.3,
    last_repair_date: "2024-11-03",
    next_scheduled_repair: "2025-07-15",
    contractor_name: "Yamuna Highways Consortium",
    contractor_contact: "+91-97110-66431",
    construction_year: 2009,
    coordinates: { lat: 26.8186, lng: 82.7308 },
    condition_history: [
      { month: "2024-01", score: 4.1 },
      { month: "2024-02", score: 4.1 },
      { month: "2024-03", score: 4.1 },
      { month: "2024-04", score: 4.0 },
      { month: "2024-05", score: 4.0 },
      { month: "2024-06", score: 4.1 },
      { month: "2024-07", score: 4.2 },
      { month: "2024-08", score: 4.2 },
      { month: "2024-09", score: 4.2 },
      { month: "2024-10", score: 4.3 },
      { month: "2024-11", score: 4.3 },
      { month: "2024-12", score: 4.3 },
    ],
    issues_reported: 9,
  },
  {
    id: "RW-R006",
    name: "SH-19 Panaji Mapusa Coastal Road",
    type: "SH",
    state: "Goa",
    district: "North Goa",
    length_km: 16.2,
    condition_score: 3.9,
    last_repair_date: "2024-09-11",
    next_scheduled_repair: "2025-05-05",
    contractor_name: "West Coast Infrastructure LLP",
    contractor_contact: "+91-98221-77008",
    construction_year: 2013,
    coordinates: { lat: 15.4909, lng: 73.8278 },
    condition_history: [
      { month: "2024-01", score: 3.8 },
      { month: "2024-02", score: 3.8 },
      { month: "2024-03", score: 3.8 },
      { month: "2024-04", score: 3.7 },
      { month: "2024-05", score: 3.7 },
      { month: "2024-06", score: 3.8 },
      { month: "2024-07", score: 3.8 },
      { month: "2024-08", score: 3.9 },
      { month: "2024-09", score: 3.9 },
      { month: "2024-10", score: 3.9 },
      { month: "2024-11", score: 3.9 },
      { month: "2024-12", score: 3.9 },
    ],
    issues_reported: 6,
  },
  {
    id: "RW-R007",
    name: "MDR-44 Bhubaneswar Cuttack Service Road",
    type: "MDR",
    state: "Odisha",
    district: "Cuttack",
    length_km: 24.5,
    condition_score: 3.4,
    last_repair_date: "2024-05-27",
    next_scheduled_repair: "2025-03-30",
    contractor_name: "Mahanadi Road Projects",
    contractor_contact: "+91-99370-51029",
    construction_year: 2015,
    coordinates: { lat: 20.4625, lng: 85.883 },
    condition_history: [
      { month: "2024-01", score: 3.5 },
      { month: "2024-02", score: 3.5 },
      { month: "2024-03", score: 3.4 },
      { month: "2024-04", score: 3.4 },
      { month: "2024-05", score: 3.3 },
      { month: "2024-06", score: 3.3 },
      { month: "2024-07", score: 3.4 },
      { month: "2024-08", score: 3.4 },
      { month: "2024-09", score: 3.4 },
      { month: "2024-10", score: 3.4 },
      { month: "2024-11", score: 3.4 },
      { month: "2024-12", score: 3.4 },
    ],
    issues_reported: 16,
  },
  {
    id: "RW-R008",
    name: "Village Road to Tezu Market",
    type: "Village",
    state: "Arunachal Pradesh",
    district: "Lohit",
    length_km: 8.9,
    condition_score: 2.6,
    last_repair_date: "2024-04-09",
    next_scheduled_repair: "2025-01-29",
    contractor_name: "Eastern Frontier Works",
    contractor_contact: "+91-94360-11834",
    construction_year: 2018,
    coordinates: { lat: 27.9207, lng: 96.1617 },
    condition_history: [
      { month: "2024-01", score: 2.8 },
      { month: "2024-02", score: 2.7 },
      { month: "2024-03", score: 2.7 },
      { month: "2024-04", score: 2.6 },
      { month: "2024-05", score: 2.6 },
      { month: "2024-06", score: 2.5 },
      { month: "2024-07", score: 2.5 },
      { month: "2024-08", score: 2.5 },
      { month: "2024-09", score: 2.6 },
      { month: "2024-10", score: 2.6 },
      { month: "2024-11", score: 2.6 },
      { month: "2024-12", score: 2.6 },
    ],
    issues_reported: 25,
  },
  {
    id: "RW-R009",
    name: "SH-15 Indore Ujjain Bypass",
    type: "SH",
    state: "Madhya Pradesh",
    district: "Indore",
    length_km: 31.1,
    condition_score: 4.0,
    last_repair_date: "2024-10-29",
    next_scheduled_repair: "2025-06-03",
    contractor_name: "Vindhya Highway Solutions",
    contractor_contact: "+91-78699-55120",
    construction_year: 2010,
    coordinates: { lat: 22.7196, lng: 75.8577 },
    condition_history: [
      { month: "2024-01", score: 3.9 },
      { month: "2024-02", score: 4.0 },
      { month: "2024-03", score: 4.0 },
      { month: "2024-04", score: 3.9 },
      { month: "2024-05", score: 3.9 },
      { month: "2024-06", score: 4.0 },
      { month: "2024-07", score: 4.0 },
      { month: "2024-08", score: 4.0 },
      { month: "2024-09", score: 4.0 },
      { month: "2024-10", score: 4.1 },
      { month: "2024-11", score: 4.0 },
      { month: "2024-12", score: 4.0 },
    ],
    issues_reported: 10,
  },
  {
    id: "RW-R010",
    name: "MDR-08 Coimbatore Pollachi Link",
    type: "MDR",
    state: "Tamil Nadu",
    district: "Coimbatore",
    length_km: 21.7,
    condition_score: 3.8,
    last_repair_date: "2024-09-19",
    next_scheduled_repair: "2025-04-18",
    contractor_name: "Kaveri Civil Engineers",
    contractor_contact: "+91-98430-77245",
    construction_year: 2012,
    coordinates: { lat: 11.0168, lng: 76.9558 },
    condition_history: [
      { month: "2024-01", score: 3.7 },
      { month: "2024-02", score: 3.7 },
      { month: "2024-03", score: 3.7 },
      { month: "2024-04", score: 3.6 },
      { month: "2024-05", score: 3.7 },
      { month: "2024-06", score: 3.7 },
      { month: "2024-07", score: 3.8 },
      { month: "2024-08", score: 3.8 },
      { month: "2024-09", score: 3.8 },
      { month: "2024-10", score: 3.8 },
      { month: "2024-11", score: 3.8 },
      { month: "2024-12", score: 3.8 },
    ],
    issues_reported: 8,
  },
  {
    id: "RW-R011",
    name: "NH-16 Visakhapatnam Anandapuram Corridor",
    type: "NH",
    state: "Andhra Pradesh",
    district: "Visakhapatnam",
    length_km: 29.9,
    condition_score: 4.4,
    last_repair_date: "2024-12-02",
    next_scheduled_repair: "2025-08-11",
    contractor_name: "Coromandel Expressways Ltd.",
    contractor_contact: "+91-93931-00458",
    construction_year: 2007,
    coordinates: { lat: 17.6868, lng: 83.2185 },
    condition_history: [
      { month: "2024-01", score: 4.2 },
      { month: "2024-02", score: 4.2 },
      { month: "2024-03", score: 4.2 },
      { month: "2024-04", score: 4.1 },
      { month: "2024-05", score: 4.1 },
      { month: "2024-06", score: 4.2 },
      { month: "2024-07", score: 4.3 },
      { month: "2024-08", score: 4.3 },
      { month: "2024-09", score: 4.3 },
      { month: "2024-10", score: 4.4 },
      { month: "2024-11", score: 4.4 },
      { month: "2024-12", score: 4.4 },
    ],
    issues_reported: 5,
  },
  {
    id: "RW-R012",
    name: "Village Road to Nalanda Block HQ",
    type: "Village",
    state: "Bihar",
    district: "Nalanda",
    length_km: 10.4,
    condition_score: 2.8,
    last_repair_date: "2024-03-23",
    next_scheduled_repair: "2025-02-10",
    contractor_name: "Magadh Rural Development Co.",
    contractor_contact: "+91-94710-66309",
    construction_year: 2017,
    coordinates: { lat: 25.1352, lng: 85.4534 },
    condition_history: [
      { month: "2024-01", score: 2.9 },
      { month: "2024-02", score: 2.9 },
      { month: "2024-03", score: 2.8 },
      { month: "2024-04", score: 2.8 },
      { month: "2024-05", score: 2.7 },
      { month: "2024-06", score: 2.7 },
      { month: "2024-07", score: 2.8 },
      { month: "2024-08", score: 2.8 },
      { month: "2024-09", score: 2.8 },
      { month: "2024-10", score: 2.8 },
      { month: "2024-11", score: 2.8 },
      { month: "2024-12", score: 2.8 },
    ],
    issues_reported: 19,
  },
  {
    id: "RW-R013",
    name: "SH-7 Dehradun Haridwar Route",
    type: "SH",
    state: "Uttarakhand",
    district: "Haridwar",
    length_km: 33.5,
    condition_score: 3.6,
    last_repair_date: "2024-08-21",
    next_scheduled_repair: "2025-04-09",
    contractor_name: "Himalaya Infra & Roadways",
    contractor_contact: "+91-94120-88941",
    construction_year: 2010,
    coordinates: { lat: 29.9457, lng: 78.1642 },
    condition_history: [
      { month: "2024-01", score: 3.5 },
      { month: "2024-02", score: 3.5 },
      { month: "2024-03", score: 3.5 },
      { month: "2024-04", score: 3.4 },
      { month: "2024-05", score: 3.4 },
      { month: "2024-06", score: 3.5 },
      { month: "2024-07", score: 3.5 },
      { month: "2024-08", score: 3.6 },
      { month: "2024-09", score: 3.6 },
      { month: "2024-10", score: 3.6 },
      { month: "2024-11", score: 3.6 },
      { month: "2024-12", score: 3.6 },
    ],
    issues_reported: 12,
  },
  {
    id: "RW-R014",
    name: "MDR-55 Hubballi Dharwad Outer Ring",
    type: "MDR",
    state: "Karnataka",
    district: "Dharwad",
    length_km: 27.8,
    condition_score: 3.3,
    last_repair_date: "2024-06-30",
    next_scheduled_repair: "2025-03-21",
    contractor_name: "Nandi Road Constructors",
    contractor_contact: "+91-98860-12077",
    construction_year: 2011,
    coordinates: { lat: 15.3647, lng: 75.124 },
    condition_history: [
      { month: "2024-01", score: 3.4 },
      { month: "2024-02", score: 3.4 },
      { month: "2024-03", score: 3.3 },
      { month: "2024-04", score: 3.2 },
      { month: "2024-05", score: 3.2 },
      { month: "2024-06", score: 3.3 },
      { month: "2024-07", score: 3.3 },
      { month: "2024-08", score: 3.3 },
      { month: "2024-09", score: 3.3 },
      { month: "2024-10", score: 3.3 },
      { month: "2024-11", score: 3.3 },
      { month: "2024-12", score: 3.3 },
    ],
    issues_reported: 17,
  },
  {
    id: "RW-R015",
    name: "Village Road to Imphal West Market",
    type: "Village",
    state: "Manipur",
    district: "Imphal West",
    length_km: 9.6,
    condition_score: 2.7,
    last_repair_date: "2024-05-08",
    next_scheduled_repair: "2025-02-28",
    contractor_name: "North East Pathways",
    contractor_contact: "+91-87947-66012",
    construction_year: 2019,
    coordinates: { lat: 24.817, lng: 93.9368 },
    condition_history: [
      { month: "2024-01", score: 2.8 },
      { month: "2024-02", score: 2.8 },
      { month: "2024-03", score: 2.7 },
      { month: "2024-04", score: 2.7 },
      { month: "2024-05", score: 2.7 },
      { month: "2024-06", score: 2.6 },
      { month: "2024-07", score: 2.6 },
      { month: "2024-08", score: 2.6 },
      { month: "2024-09", score: 2.7 },
      { month: "2024-10", score: 2.7 },
      { month: "2024-11", score: 2.7 },
      { month: "2024-12", score: 2.7 },
    ],
    issues_reported: 21,
  },
];

const BUDGET_DATA = [
  {
    road_id: "RW-R001",
    road_name: "NH-48 Delhi Jaipur Corridor",
    state: "Rajasthan",
    sanctioned_amount: 185000000,
    spent_amount: 154800000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + PWD Portal",
    last_updated: "2025-01-12",
  },
  {
    road_id: "RW-R002",
    road_name: "SH-1 Ahmedabad Mehsana Highway",
    state: "Gujarat",
    sanctioned_amount: 96000000,
    spent_amount: 90450000,
    financial_year: "2024-25",
    project_status: "Near Completion",
    data_source: "State Treasury + Works Register",
    last_updated: "2025-01-10",
  },
  {
    road_id: "RW-R003",
    road_name: "MDR-17 Pune Shirur Link Road",
    state: "Maharashtra",
    sanctioned_amount: 72000000,
    spent_amount: 68900000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + District Works Report",
    last_updated: "2025-01-08",
  },
  {
    road_id: "RW-R004",
    road_name: "Village Road to Bhadrachalam Block",
    state: "Telangana",
    sanctioned_amount: 21500000,
    spent_amount: 20400000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "MPRMS + Panchayat Ledger",
    last_updated: "2025-01-11",
  },
  {
    road_id: "RW-R005",
    road_name: "NH-27 Gorakhpur Basti Stretch",
    state: "Uttar Pradesh",
    sanctioned_amount: 142000000,
    spent_amount: 126300000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + NHAI Dashboard",
    last_updated: "2025-01-13",
  },
  {
    road_id: "RW-R006",
    road_name: "SH-19 Panaji Mapusa Coastal Road",
    state: "Goa",
    sanctioned_amount: 54000000,
    spent_amount: 49800000,
    financial_year: "2024-25",
    project_status: "Maintenance Cycle",
    data_source: "State Works MIS",
    last_updated: "2025-01-09",
  },
  {
    road_id: "RW-R007",
    road_name: "MDR-44 Bhubaneswar Cuttack Service Road",
    state: "Odisha",
    sanctioned_amount: 68000000,
    spent_amount: 65200000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + Engineer Logbook",
    last_updated: "2025-01-14",
  },
  {
    road_id: "RW-R008",
    road_name: "Village Road to Tezu Market",
    state: "Arunachal Pradesh",
    sanctioned_amount: 19800000,
    spent_amount: 20150000,
    financial_year: "2024-25",
    project_status: "Audit Review",
    data_source: "Treasury Feed + Field Inspection",
    last_updated: "2025-01-07",
  },
  {
    road_id: "RW-R009",
    road_name: "SH-15 Indore Ujjain Bypass",
    state: "Madhya Pradesh",
    sanctioned_amount: 110000000,
    spent_amount: 98500000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + State Highway Cell",
    last_updated: "2025-01-12",
  },
  {
    road_id: "RW-R010",
    road_name: "MDR-08 Coimbatore Pollachi Link",
    state: "Tamil Nadu",
    sanctioned_amount: 61000000,
    spent_amount: 57350000,
    financial_year: "2024-25",
    project_status: "Near Completion",
    data_source: "PWD Finance Module",
    last_updated: "2025-01-11",
  },
  {
    road_id: "RW-R011",
    road_name: "NH-16 Visakhapatnam Anandapuram Corridor",
    state: "Andhra Pradesh",
    sanctioned_amount: 158000000,
    spent_amount: 148200000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "NHAI MIS + PFMS",
    last_updated: "2025-01-15",
  },
  {
    road_id: "RW-R012",
    road_name: "Village Road to Nalanda Block HQ",
    state: "Bihar",
    sanctioned_amount: 17600000,
    spent_amount: 16250000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "Block Ledger + PFMS",
    last_updated: "2025-01-09",
  },
  {
    road_id: "RW-R013",
    road_name: "SH-7 Dehradun Haridwar Route",
    state: "Uttarakhand",
    sanctioned_amount: 83000000,
    spent_amount: 79600000,
    financial_year: "2024-25",
    project_status: "Maintenance Cycle",
    data_source: "State Works Portal",
    last_updated: "2025-01-13",
  },
  {
    road_id: "RW-R014",
    road_name: "MDR-55 Hubballi Dharwad Outer Ring",
    state: "Karnataka",
    sanctioned_amount: 93000000,
    spent_amount: 87100000,
    financial_year: "2024-25",
    project_status: "Ongoing",
    data_source: "PFMS + Works Measurement Book",
    last_updated: "2025-01-10",
  },
  {
    road_id: "RW-R015",
    road_name: "Village Road to Imphal West Market",
    state: "Manipur",
    sanctioned_amount: 22400000,
    spent_amount: 21950000,
    financial_year: "2024-25",
    project_status: "Under Review",
    data_source: "District Treasury + Field Audit",
    last_updated: "2025-01-08",
  },
];

const CONTRACTOR_DATA = [
  {
    name: "Shree Ganesh Infra Works Pvt. Ltd.",
    contact: "+91-98100-11420",
    email: "info@shreeganeshinfra.in",
    registered_state: "Rajasthan",
    specialization: "National highway resurfacing",
    active_projects: 6,
    rating: 4.6,
  },
  {
    name: "Narmada Road Builders",
    contact: "+91-98250-44019",
    email: "projects@narmadaroad.com",
    registered_state: "Gujarat",
    specialization: "State highway rehabilitation",
    active_projects: 4,
    rating: 4.4,
  },
  {
    name: "Konkan Civil Contractors",
    contact: "+91-98703-88112",
    email: "admin@konkancivil.in",
    registered_state: "Maharashtra",
    specialization: "District road widening",
    active_projects: 8,
    rating: 4.2,
  },
  {
    name: "Deccan Rural Roads Co.",
    contact: "+91-98480-22590",
    email: "contact@deccanruralroads.com",
    registered_state: "Telangana",
    specialization: "Village road construction",
    active_projects: 5,
    rating: 4.1,
  },
  {
    name: "Yamuna Highways Consortium",
    contact: "+91-97110-66431",
    email: "support@yamunahighways.in",
    registered_state: "Uttar Pradesh",
    specialization: "National highway maintenance",
    active_projects: 7,
    rating: 4.5,
  },
  {
    name: "West Coast Infrastructure LLP",
    contact: "+91-98221-77008",
    email: "ops@westcoastinfra.in",
    registered_state: "Goa",
    specialization: "Coastal road drainage and surfacing",
    active_projects: 3,
    rating: 4.3,
  },
  {
    name: "Mahanadi Road Projects",
    contact: "+91-99370-51029",
    email: "hello@mahanadiroadprojects.in",
    registered_state: "Odisha",
    specialization: "Service roads and culverts",
    active_projects: 5,
    rating: 4.0,
  },
  {
    name: "Eastern Frontier Works",
    contact: "+91-94360-11834",
    email: "office@easternfrontierworks.in",
    registered_state: "Arunachal Pradesh",
    specialization: "Hill road stabilization",
    active_projects: 4,
    rating: 4.1,
  },
  {
    name: "Vindhya Highway Solutions",
    contact: "+91-78699-55120",
    email: "projects@vindhyahighway.com",
    registered_state: "Madhya Pradesh",
    specialization: "State highway overlays",
    active_projects: 6,
    rating: 4.4,
  },
  {
    name: "Kaveri Civil Engineers",
    contact: "+91-98430-77245",
    email: "kaveri@civilengineers.in",
    registered_state: "Tamil Nadu",
    specialization: "Urban link road upgrades",
    active_projects: 7,
    rating: 4.2,
  },
  {
    name: "Coromandel Expressways Ltd.",
    contact: "+91-93931-00458",
    email: "info@coromandelexpressways.in",
    registered_state: "Andhra Pradesh",
    specialization: "Express corridor construction",
    active_projects: 9,
    rating: 4.7,
  },
  {
    name: "Magadh Rural Development Co.",
    contact: "+91-94710-66309",
    email: "service@magadhrural.in",
    registered_state: "Bihar",
    specialization: "Rural connectivity roads",
    active_projects: 5,
    rating: 4.0,
  },
  {
    name: "Himalaya Infra & Roadways",
    contact: "+91-94120-88941",
    email: "contact@himalayainfra.co.in",
    registered_state: "Uttarakhand",
    specialization: "Mountain highway maintenance",
    active_projects: 4,
    rating: 4.3,
  },
  {
    name: "Nandi Road Constructors",
    contact: "+91-98860-12077",
    email: "nandi@roadconstructors.in",
    registered_state: "Karnataka",
    specialization: "Ring road and bypass works",
    active_projects: 6,
    rating: 4.2,
  },
  {
    name: "North East Pathways",
    contact: "+91-87947-66012",
    email: "support@northeastpathways.in",
    registered_state: "Manipur",
    specialization: "Remote access road improvement",
    active_projects: 3,
    rating: 4.1,
  },
];

const COMPLAINT_DATA = [
  {
    id: "RW-2024-00001",
    road_id: "RW-R001",
    title: "Potholes forming near toll bypass lane",
    issue_type: "Potholes",
    severity: "Medium",
    status: "Acknowledged",
    submitted_at: "2024-11-18T09:42:00+05:30",
    state: "Rajasthan",
    district: "Jaipur",
    officer_name: "S. K. Meena",
    authority: "PWD Jaipur Circle",
    description: "Commuters reported fresh potholes and uneven patches near the service lane after monsoon runoff. Temporary warning boards were requested until patchwork is completed.",
  },
  {
    id: "RW-2024-00002",
    road_id: "RW-R002",
    title: "Shoulder erosion near industrial entry point",
    issue_type: "Shoulder Damage",
    severity: "Low",
    status: "Assigned",
    submitted_at: "2024-11-29T14:15:00+05:30",
    state: "Gujarat",
    district: "Mehsana",
    officer_name: "N. D. Patel",
    authority: "State Highway Division Mehsana",
    description: "Road shoulder has started eroding on the eastern side due to repeated heavy vehicle movement. Inspection has been assigned to the maintenance unit.",
  },
  {
    id: "RW-2024-00003",
    road_id: "RW-R003",
    title: "Waterlogging and cracked surface at turning junction",
    issue_type: "Waterlogging",
    severity: "High",
    status: "In Progress",
    submitted_at: "2024-10-07T08:30:00+05:30",
    state: "Maharashtra",
    district: "Pune",
    officer_name: "V. R. Kulkarni",
    authority: "District Roads Office Pune",
    description: "A low-lying junction holds rainwater for several hours after showers, creating cracks and skidding risk for two-wheelers. Drain cleaning and overlay work are underway.",
  },
  {
    id: "RW-2024-00004",
    road_id: "RW-R004",
    title: "Broken edge tiles and poor night visibility",
    issue_type: "Lighting",
    severity: "High",
    status: "Submitted",
    submitted_at: "2024-12-02T19:08:00+05:30",
    state: "Telangana",
    district: "Bhadradri Kothagudem",
    officer_name: "P. Srinivas",
    authority: "Mandal Roads Cell",
    description: "Locals flagged broken edge tiles and faded reflectors near a school access point. No corrective work has started yet.",
  },
  {
    id: "RW-2024-00005",
    road_id: "RW-R005",
    title: "Fresh cracks after diversion of truck traffic",
    issue_type: "Cracks",
    severity: "Medium",
    status: "Resolved",
    submitted_at: "2024-09-21T11:55:00+05:30",
    state: "Uttar Pradesh",
    district: "Basti",
    officer_name: "R. P. Singh",
    authority: "NHAI Field Unit Gorakhpur",
    description: "Crack sealing and shoulder compaction were completed after truck traffic diversion. Follow-up photos indicate the surface has stabilized.",
  },
  {
    id: "RW-2024-00006",
    road_id: "RW-R006",
    title: "Drain blockage causing monsoon overflow",
    issue_type: "Drainage",
    severity: "Medium",
    status: "Acknowledged",
    submitted_at: "2024-08-14T16:20:00+05:30",
    state: "Goa",
    district: "North Goa",
    officer_name: "A. D'Souza",
    authority: "Goa PWD North Division",
    description: "Blocked roadside drains are causing overflow onto the carriageway during heavy rain. Clearance work has been acknowledged and scheduled.",
  },
  {
    id: "RW-2024-00007",
    road_id: "RW-R007",
    title: "Loose gravel and dust near bus stop",
    issue_type: "Surface Wear",
    severity: "Low",
    status: "Assigned",
    submitted_at: "2024-10-26T10:05:00+05:30",
    state: "Odisha",
    district: "Cuttack",
    officer_name: "M. N. Behera",
    authority: "Roads and Buildings Division",
    description: "A short stretch near the bus stop has loose gravel and excessive dust. Work order has been assigned for shoulder grading and sweeping.",
  },
  {
    id: "RW-2024-00008",
    road_id: "RW-R008",
    title: "Minor landslip blocking half the carriageway",
    issue_type: "Landslip",
    severity: "Critical",
    status: "In Progress",
    submitted_at: "2024-07-30T06:50:00+05:30",
    state: "Arunachal Pradesh",
    district: "Lohit",
    officer_name: "T. Wangsu",
    authority: "Border Roads Field Office",
    description: "A monsoon-induced landslip has reduced carriageway width and created a safety hazard. Clearing operations and slope stabilization are in progress.",
  },
  {
    id: "RW-2024-00009",
    road_id: "RW-R009",
    title: "Median damage and faded lane markings",
    issue_type: "Markings",
    severity: "Medium",
    status: "Submitted",
    submitted_at: "2024-12-08T13:40:00+05:30",
    state: "Madhya Pradesh",
    district: "Indore",
    officer_name: "A. Sharma",
    authority: "State Highway Maintenance Cell",
    description: "Commuters reported fading lane markings and cracked median blocks near a busy intersection. Repainting has not yet begun.",
  },
  {
    id: "RW-2024-00010",
    road_id: "RW-R010",
    title: "Culvert settlement near market access road",
    issue_type: "Culvert Damage",
    severity: "High",
    status: "Resolved",
    submitted_at: "2024-09-05T17:25:00+05:30",
    state: "Tamil Nadu",
    district: "Coimbatore",
    officer_name: "R. Gopal",
    authority: "PWD Coimbatore Region",
    description: "A culvert settlement caused vibration and minor edge cracking near the market access road. Reinforcement and backfill work have been completed.",
  },
  {
    id: "RW-2024-00011",
    road_id: "RW-R011",
    title: "Overgrown shrubs blocking side reflectors",
    issue_type: "Vegetation",
    severity: "Low",
    status: "Acknowledged",
    submitted_at: "2024-11-11T09:12:00+05:30",
    state: "Andhra Pradesh",
    district: "Visakhapatnam",
    officer_name: "K. Ravi Kumar",
    authority: "NHAI Visakhapatnam Unit",
    description: "Vegetation along the median is obstructing reflector visibility and reducing shoulder clearance. Maintenance crew has acknowledged the issue.",
  },
  {
    id: "RW-2024-00012",
    road_id: "RW-R012",
    title: "Frequent axle damage due to broken patches",
    issue_type: "Potholes",
    severity: "High",
    status: "Assigned",
    submitted_at: "2024-10-19T12:18:00+05:30",
    state: "Bihar",
    district: "Nalanda",
    officer_name: "D. Prasad",
    authority: "Block Development Office",
    description: "Two deep potholes near the school turn are damaging small vehicles. Repair team has been assigned and traffic diversion requested.",
  },
  {
    id: "RW-2024-00013",
    road_id: "RW-R013",
    title: "Drain outlet blocked by silt and debris",
    issue_type: "Drainage",
    severity: "Medium",
    status: "In Progress",
    submitted_at: "2024-08-28T15:05:00+05:30",
    state: "Uttarakhand",
    district: "Haridwar",
    officer_name: "S. Negi",
    authority: "District PWD Haridwar",
    description: "Silt accumulation is blocking a drain outlet and causing edge seepage. Desilting and minor slope repair are underway.",
  },
  {
    id: "RW-2024-00014",
    road_id: "RW-R014",
    title: "Surface rutting on heavy freight corridor",
    issue_type: "Rutting",
    severity: "High",
    status: "Resolved",
    submitted_at: "2024-07-12T10:45:00+05:30",
    state: "Karnataka",
    district: "Dharwad",
    officer_name: "M. S. Patil",
    authority: "Karnataka Road Infrastructure Wing",
    description: "Rutting near the freight entry corridor was resurfaced after load restrictions were temporarily enforced. The complaint has been marked resolved.",
  },
  {
    id: "RW-2024-00015",
    road_id: "RW-R015",
    title: "Unsafe potholes near market frontage",
    issue_type: "Potholes",
    severity: "Critical",
    status: "Submitted",
    submitted_at: "2024-12-14T18:09:00+05:30",
    state: "Manipur",
    district: "Imphal West",
    officer_name: "N. Singh",
    authority: "District Rural Works Department",
    description: "Several potholes have reopened after light rain and are making the market frontage difficult for two-wheelers and delivery vehicles. Immediate inspection requested.",
  },
];

const store = {
  roads: [],
  budgets: [],
  complaints: [],
  contractors: [],
};

function applyTheme() {
  const saved = localStorage.getItem("theme") || "dark";
  document.body.classList.toggle("light", saved === "light");
  $("#themeBtn").textContent = saved === "light" ? "Light" : "Dark";
}

function renderPage() {
  const activeHash = location.hash || "#home";
  $$(".page").forEach((page) => {
    page.classList.toggle("active", `#${page.id}` === activeHash || (!location.hash && page.id === "home"));
  });
}

function renderStats() {
  const items = [
    ["50,000+", "Roads Monitored"],
    ["₹2.3 Billion", "Budget Tracked"],
    ["12,000+", "Complaints Resolved"],
    ["45 States & Countries", "Covered"],
  ];

  $("#stats").innerHTML = items
    .map(([value, label]) => `<div class="card glass stat"><b>${value}</b><div class="muted">${label}</div></div>`)
    .join("");
}

function renderTicker() {
  const text =
    store.complaints.slice(0, 8).map((item) => `${item.id} • ${item.title} • ${item.state}`).join("   •   ") ||
    "No complaints found";
  $("#tickerText").textContent = text;
}

function renderRoadFilters() {
  const states = [...new Set(store.roads.map((road) => road.state))];
  const districts = [...new Set(store.roads.map((road) => road.district))];

  $("#stateFilter").innerHTML =
    '<option value="">All States</option>' + states.map((state) => `<option>${state}</option>`).join("");

  $("#districtFilter").innerHTML =
    '<option value="">All Districts</option>' + districts.map((district) => `<option>${district}</option>`).join("");
}

function roadScoreClass(score) {
  if (score >= 4) return "good";
  if (score >= 2) return "mid";
  return "bad";
}

function renderRoads() {
  const query = $("#roadFilter").value.toLowerCase();
  const type = $("#typeFilter").value;
  const state = $("#stateFilter").value;
  const district = $("#districtFilter").value;

  const roads = store.roads.filter((road) => {
    const searchable = `${road.name} ${road.district} ${road.state}`.toLowerCase();
    return (
      (!query || searchable.includes(query)) &&
      (!type || road.type === type) &&
      (!state || road.state === state) &&
      (!district || road.district === district)
    );
  });

  $("#roadGrid").innerHTML =
    roads
      .map(
        (road) => `
        <div class="card glass road-card">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start">
            <div>
              <div class="badge ${roadScoreClass(road.condition_score)}">${road.type}</div>
              <h3>${road.name}</h3>
              <div class="muted small">${road.id} • ${road.state}, ${road.district}</div>
            </div>
            <div><b>${road.condition_score}/5</b></div>
          </div>
          <div class="progress" style="margin:12px 0"><div style="width:${road.condition_score * 20}%"></div></div>
          <div class="muted small">Last repair: ${road.last_repair_date}<br>Contractor: ${road.contractor_name}</div>
        </div>
      `
      )
      .join("") || '<div class="card glass">No roads match your filters.</div>';
}

function renderBudget() {
  const totalSanctioned = store.budgets.reduce((sum, budget) => sum + budget.sanctioned_amount, 0);
  const totalSpent = store.budgets.reduce((sum, budget) => sum + budget.spent_amount, 0);
  const remaining = totalSanctioned - totalSpent;

  $("#budgetStats").innerHTML = [
    [money(totalSanctioned), "Total Budget Sanctioned"],
    [money(totalSpent), "Total Amount Spent"],
    [money(remaining), "Amount Remaining"],
    [String(store.budgets.filter((budget) => budget.project_status === "Completed").length), "Projects Completed"],
  ]
    .map(([value, label]) => `<div class="card glass stat"><b>${value}</b><div class="muted">${label}</div></div>`)
    .join("");

  $("#budgetTable tbody").innerHTML = store.budgets
    .map((budget) => {
      const anomaly = budget.spent_amount > budget.sanctioned_amount;
      const contractor = store.contractors.find((item) => item.name === budget.contractor_name)?.name || "—";
      return `
        <tr>
          <td>${budget.road_name}</td>
          <td>${contractor}</td>
          <td>${money(budget.sanctioned_amount)}</td>
          <td>${money(budget.spent_amount)}</td>
          <td>${anomaly ? '<span style="color:#ef4444;font-weight:700">Anomaly</span>' : budget.project_status}</td>
          <td>${budget.data_source}</td>
        </tr>
      `;
    })
    .join("");

  $("#barChart").innerHTML = store.budgets
    .slice(0, 8)
    .map(
      (budget) => `
        <div style="margin:10px 0">
          <div class="small muted">${budget.state}</div>
          <div class="progress"><div style="width:${Math.min(100, (budget.spent_amount / budget.sanctioned_amount) * 100)}%"></div></div>
        </div>
      `
    )
    .join("");

  $("#pieChart").innerHTML =
    '<div class="muted small">Budget distribution by road type is represented as a simple summary in the static build.</div>';
}

function renderDashboard() {
  const average = (store.roads.reduce((sum, road) => sum + road.condition_score, 0) / store.roads.length).toFixed(1);

  $("#dashStats").innerHTML = [
    [average, "Average Condition"],
    [String(store.roads.filter((road) => road.condition_score < 3).length), "Critical Roads"],
    [String(store.complaints.filter((complaint) => complaint.status !== "Resolved").length), "Open Complaints"],
    [String(store.contractors.length), "Active Contractors"],
  ]
    .map(([value, label]) => `<div class="card glass stat"><b>${value}</b><div class="muted">${label}</div></div>`)
    .join("");

  $("#topRoads").innerHTML = store.roads
    .slice()
    .sort((a, b) => a.condition_score - b.condition_score)
    .slice(0, 5)
    .map(
      (road) => `
        <div class="card glass" style="margin:8px 0">
          <b>${road.name}</b>
          <div class="muted small">${road.state} • Score ${road.condition_score}/5</div>
        </div>
      `
    )
    .join("");

  $("#contractors").innerHTML = store.contractors
    .slice(0, 5)
    .map(
      (contractor) => `
        <div class="card glass" style="margin:8px 0">
          <b>${contractor.name}</b>
          <div class="muted small">${contractor.specialization} • Rating ${contractor.rating}/5</div>
        </div>
      `
    )
    .join("");
}

const chatbotState = {
  topicIndex: {},
  lastTopic: "general",
  lastRoadId: null,
  lastComplaintId: null,
  lastBudgetState: null,
  history: [],
};

function routeComplaint(type) {
  return (
    {
      NH: "NHAI Regional Office",
      SH: "State PWD Executive Engineer",
      MDR: "District Collector Office",
      Village: "Gram Panchayat",
    }[type] || "District Authority"
  );
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function nextVariant(topic, variants) {
  const index = chatbotState.topicIndex[topic] || 0;
  chatbotState.topicIndex[topic] = index + 1;
  return variants[index % variants.length];
}

function hasAny(text, words) {
  return words.some((word) => text.includes(word));
}

function getRoadRouteHint(message) {
  const normalized = normalizeText(message);
  const roadIdMatch = normalized.match(/rw-r\d{3}/i);
  if (roadIdMatch) return roadIdMatch[0].toUpperCase();

  const nhMatch = normalized.match(/nh[-\s]?(\d{1,3})/i);
  if (nhMatch) return `NH-${nhMatch[1]}`;

  const shMatch = normalized.match(/sh[-\s]?(\d{1,3})/i);
  if (shMatch) return `SH-${shMatch[1]}`;

  const mdrMatch = normalized.match(/mdr[-\s]?(\d{1,3})/i);
  if (mdrMatch) return `MDR-${mdrMatch[1]}`;

  return null;
}

function findBestRoad(message) {
  const normalized = normalizeText(message);
  const routeHint = getRoadRouteHint(message);
  const candidates = store.roads || [];

  if (routeHint) {
    const exact = candidates.find(
      (road) => normalizeText(road.id) === normalizeText(routeHint) || normalizeText(road.name).includes(normalizeText(routeHint))
    );
    if (exact) return exact;
  }

  let bestRoad = null;
  let bestScore = 0;

  for (const road of candidates) {
    const haystack = normalizeText(`${road.id} ${road.name} ${road.type} ${road.state} ${road.district} ${road.contractor_name}`);
    const tokens = normalized.split(" ").filter(Boolean);
    let score = 0;

    for (const token of tokens) {
      if (token.length < 2) continue;
      if (haystack.includes(token)) score += 1;
    }

    if (normalized.includes(normalizeText(road.state))) score += 2;
    if (normalized.includes(normalizeText(road.district))) score += 2;
    if (normalized.includes(normalizeText(road.type))) score += 2;
    if (normalized.includes(normalizeText(road.name))) score += 4;
    if (normalized.includes(normalizeText(road.id))) score += 4;

    if (score > bestScore) {
      bestScore = score;
      bestRoad = road;
    }
  }

  return bestScore > 0 ? bestRoad : null;
}

function findBestComplaint(message) {
  const normalized = normalizeText(message);
  const idMatch = normalized.match(/rw-\d{4}-\d{5}/i);
  if (idMatch) {
    return (store.complaints || []).find((complaint) => normalizeText(complaint.id) === normalizeText(idMatch[0])) || null;
  }

  const roadMatch = findBestRoad(message);
  if (roadMatch) {
    const roadComplaint = (store.complaints || []).find((complaint) => complaint.road_id === roadMatch.id);
    if (roadComplaint) return roadComplaint;
  }

  if (chatbotState.lastComplaintId && hasAny(normalized, ["it", "that", "this", "status", "timeline", "track", "complaint", "update"])) {
    const remembered = (store.complaints || []).find((complaint) => complaint.id === chatbotState.lastComplaintId);
    if (remembered) return remembered;
  }

  const statusKeywords = ["status", "track", "timeline", "submitted", "acknowledged", "assigned", "resolved", "progress"];
  if (!statusKeywords.some((word) => normalized.includes(word))) return null;

  return (
    (store.complaints || []).find(
      (complaint) => normalized.includes(normalizeText(complaint.title)) || normalized.includes(normalizeText(complaint.district))
    ) || null
  );
}

function findBestBudget(message) {
  const normalized = normalizeText(message);
  const roadMatch = findBestRoad(message);
  if (roadMatch) {
    return (store.budgets || []).find((budget) => budget.road_id === roadMatch.id) || null;
  }

  if (chatbotState.lastBudgetState && hasAny(normalized, ["it", "that", "this", "budget", "spent", "sanctioned"])) {
    const rememberedBudget = (store.budgets || []).find((budget) => budget.state === chatbotState.lastBudgetState);
    if (rememberedBudget) return rememberedBudget;
  }

  const stateMatch = (store.budgets || []).find((budget) => normalized.includes(normalizeText(budget.state)));
  if (stateMatch) return stateMatch;

  return null;
}

function isFollowUpMessage(message) {
  const normalized = normalizeText(message);
  return hasAny(normalized, [
    "it",
    "that",
    "this",
    "its",
    "next",
    "then",
    "also",
    "what about",
    "how about",
    "and",
    "repair",
    "date",
    "status",
    "condition",
    "contractor",
    "budget",
    "history",
    "timeline",
    "complaint",
    "issue",
    "spent",
    "remaining",
  ]);
}

function resolveContextRoad(message) {
  const directRoad = findBestRoad(message);
  if (directRoad) return directRoad;

  if (chatbotState.lastRoadId && (chatbotState.lastTopic === "road" || isFollowUpMessage(message))) {
    return (store.roads || []).find((item) => item.id === chatbotState.lastRoadId) || null;
  }

  return null;
}

function resolveContextComplaint(message) {
  const directComplaint = findBestComplaint(message);
  if (directComplaint) return directComplaint;

  if (chatbotState.lastComplaintId && (chatbotState.lastTopic === "complaint" || isFollowUpMessage(message))) {
    return (store.complaints || []).find((item) => item.id === chatbotState.lastComplaintId) || null;
  }

  return null;
}

function resolveContextBudget(message) {
  const directBudget = findBestBudget(message);
  if (directBudget) return directBudget;

  if (chatbotState.lastBudgetState && (chatbotState.lastTopic === "budget" || isFollowUpMessage(message))) {
    return (store.budgets || []).find((item) => item.state === chatbotState.lastBudgetState) || null;
  }

  return null;
}

function formatRoadSummary(road) {
  const conditionLabel = road.condition_score >= 4 ? "Good" : road.condition_score >= 2 ? "Needs attention" : "Critical";
  return [
    `${road.name} (${road.id}) is a ${road.type} in ${road.state}, ${road.district}.`,
    `Condition is ${road.condition_score}/5 (${conditionLabel}), with ${road.issues_reported} reported issues.`,
    `Last repair: ${road.last_repair_date}. Next scheduled repair: ${road.next_scheduled_repair}.`,
    `Contractor: ${road.contractor_name} (${road.contractor_contact}).`,
  ].join(" ");
}

function formatRoadDeepDive(road, message) {
  const normalized = normalizeText(message);
  const parts = [];

  if (hasAny(normalized, ["contractor", "who built", "who is responsible", "contact", "phone"])) {
    parts.push(`The responsible contractor is ${road.contractor_name}. Contact: ${road.contractor_contact}.`);
  }

  if (hasAny(normalized, ["repair", "last repair", "next repair", "maintenance", "when fixed"])) {
    parts.push(`Last repair was on ${road.last_repair_date}, and the next scheduled repair is ${road.next_scheduled_repair}.`);
  }

  if (hasAny(normalized, ["history", "trend", "timeline", "monthly", "past"])) {
    const history = road.condition_history.slice(-3).map((entry) => `${entry.month}: ${entry.score}/5`).join(", ");
    parts.push(`Recent condition trend: ${history}.`);
  }

  if (hasAny(normalized, ["issues", "complaints", "problem", "damage", "pothole"])) {
    parts.push(`${road.issues_reported} issues have been reported for this road.`);
  }

  if (hasAny(normalized, ["length", "year", "constructed", "built", "opened"])) {
    parts.push(`It is ${road.length_km} km long and was constructed in ${road.construction_year}.`);
  }

  if (parts.length === 0) {
    parts.push(formatRoadSummary(road));
  }

  parts.push("If you want, I can also compare it with another road, show its budget, or help draft a complaint.");
  return parts.join(" ");
}

function formatBudgetAnswer(budget) {
  const remaining = budget.sanctioned_amount - budget.spent_amount;
  const overrun = budget.spent_amount > budget.sanctioned_amount;
  return [
    `${budget.road_name} in ${budget.state} has a sanctioned budget of ${money(budget.sanctioned_amount)} and spent amount of ${money(budget.spent_amount)}.`,
    `Remaining: ${money(Math.max(remaining, 0))}. Status: ${budget.project_status}. Source: ${budget.data_source}.`,
    overrun ? "This project is over budget, so it should be reviewed." : "Spending is currently within the sanctioned amount.",
  ].join(" ");
}

function formatBudgetDeepDive(budget, message) {
  const normalized = normalizeText(message);
  const remaining = budget.sanctioned_amount - budget.spent_amount;
  const utilization = Math.round((budget.spent_amount / budget.sanctioned_amount) * 100);

  if (hasAny(normalized, ["spent", "spent amount", "utilization", "utilisation"])) {
    return `The project has used ${utilization}% of its sanctioned budget. Spent: ${money(budget.spent_amount)} out of ${money(budget.sanctioned_amount)}.`;
  }

  if (hasAny(normalized, ["remaining", "left", "balance"])) {
    return `The remaining amount is ${money(Math.max(remaining, 0))}.`;
  }

  if (hasAny(normalized, ["status", "progress", "complete", "completed"])) {
    return `${budget.road_name} is currently marked as ${budget.project_status}.`;
  }

  return formatBudgetAnswer(budget);
}

function formatComplaintAnswer(complaint) {
  return [
    `${complaint.id} on ${complaint.title} is currently ${complaint.status}.`,
    `It was submitted on ${new Date(complaint.submitted_at).toLocaleString("en-IN")} for ${complaint.district}, ${complaint.state}.`,
    `Authority: ${complaint.authority}. Officer: ${complaint.officer_name}.`,
  ].join(" ");
}

function formatComplaintDeepDive(complaint, message) {
  const normalized = normalizeText(message);
  const parts = [];

  if (hasAny(normalized, ["status", "track", "timeline", "where is", "progress"])) {
    parts.push(`${complaint.id} is currently ${complaint.status}.`);
  }

  if (hasAny(normalized, ["authority", "sent to", "who handles", "who will see"])) {
    parts.push(`It is routed to ${complaint.authority}.`);
  }

  if (hasAny(normalized, ["officer", "contact", "who is handling"])) {
    parts.push(`The assigned officer is ${complaint.officer_name}.`);
  }

  if (hasAny(normalized, ["description", "details", "what happened", "problem"])) {
    parts.push(`Issue type: ${complaint.issue_type}. Severity: ${complaint.severity}. ${complaint.description}`);
  }

  if (parts.length === 0) {
    parts.push(formatComplaintAnswer(complaint));
  }

  return parts.join(" ");
}

function formatComplaintHowTo(message) {
  const road = resolveContextRoad(message);
  const roadType = road ? road.type : "the correct road type";
  const authority = road ? routeComplaint(road.type) : "the correct authority";
  const roadHint = road ? `${road.name} in ${road.district}, ${road.state}` : "the affected road";

  return [
    `To file a complaint, open the Complaints page, enter ${roadHint}, choose the issue type, and add a clear description with photos if possible.`,
    `For ${roadType} roads, the complaint is routed to ${authority}.`,
    "If you share a road name, ID, state, or district, I can help draft a more precise complaint.",
  ].join(" ");
}

function formatEmergencyAnswer() {
  return [
    "For emergencies, use SOS immediately and call 108 for ambulance, 100 for police, or 1033 for road accident assistance.",
    "You can also open the Emergency page to see nearby trauma centres, police stations, and rescue services.",
  ].join(" ");
}

function formatGeneralHelp() {
  return [
    "I can look up road condition, contractor, repair date, budget utilization, complaint status, and emergency contacts.",
    "Try asking: 'What is the condition of NH-48?', 'Track complaint RW-2024-00001', or 'Show budget for Jaipur'.",
  ].join(" ");
}

function formatAssistantChitChat(message) {
  const normalized = normalizeText(message);

  if (hasAny(normalized, ["how are you", "how r you", "what's up", "whats up"])) {
    return nextVariant("chitchat", [
      "I’m running smoothly and ready to help with RoadWatch records. Ask me about a road, complaint, budget, or emergency contact.",
      "Doing well. If you want, give me a road name or complaint ID and I’ll pull the details right away.",
    ]);
  }

  if (hasAny(normalized, ["who are you", "what are you", "your name"])) {
    return "I’m RoadBot, the RoadWatch assistant. I can answer from the local road, budget, complaint, and emergency data in this app.";
  }

  if (hasAny(normalized, ["tell me a joke", "joke", "funny"])) {
    return "Why did the pothole avoid the highway? Because it heard the budget was already stretched too thin.";
  }

  if (hasAny(normalized, ["thank", "thanks", "thx"])) {
    return nextVariant("thanks", [
      "You’re welcome. If you want, I can also dig into another road, complaint, or budget row.",
      "Any time. I can keep going if you want another road checked or another complaint tracked.",
    ]);
  }

  if (hasAny(normalized, ["help", "what can you do", "capabilities", "how can you help"])) {
    return formatGeneralHelp();
  }

  return nextVariant("smalltalk", [
    "I can chat a bit, but I’m strongest when you ask about roads, complaints, budgets, or emergency services.",
    "I’m built to feel conversational while still pulling real RoadWatch information. Ask me for a road, complaint ID, or budget row.",
    "If you share a specific road, state, district, or complaint number, I can answer in much more detail.",
  ]);
}

function detectIntent(message) {
  const normalized = normalizeText(message);

  if (hasAny(normalized, ["emergency", "sos", "ambulance", "police", "accident", "rescue", "urgent"])) return "emergency";
  if (hasAny(normalized, ["track complaint", "complaint status", "complaint timeline", "where is my complaint", "acknowledged", "assigned", "resolved"])) return "complaint-status";
  if (hasAny(normalized, ["file a complaint", "how to file", "report an issue", "submit a complaint", "raise complaint"])) return "complaint-howto";
  if (hasAny(normalized, ["budget", "sanctioned", "spent", "utili", "cost", "money", "amount", "rupee", "inr"])) return "budget";
  if (hasAny(normalized, ["condition", "quality", "repair", "contractor", "road", "route", "nh", "sh", "mdr", "village", "how is", "what is the condition"])) return "road";
  if (hasAny(normalized, ["who are you", "what are you", "how are you", "joke", "hello", "hi", "hey", "namaste", "thanks", "help", "what can you do"])) return "chat";
  return "unknown";
}

function fakeReply(message) {
  const normalized = normalizeText(message);
  chatbotState.history.push({ role: "user", text: message, at: Date.now() });
  if (chatbotState.history.length > 12) chatbotState.history.shift();

  const intent = detectIntent(message);
  const road = resolveContextRoad(message);
  const complaint = resolveContextComplaint(message);
  const budget = resolveContextBudget(message);
  const followUp = isFollowUpMessage(message);

  if (intent === "emergency") {
    chatbotState.lastTopic = "emergency";
    return formatEmergencyAnswer();
  }

  if (intent === "complaint-howto") {
    chatbotState.lastTopic = "complaint";
    if (road) chatbotState.lastRoadId = road.id;
    return formatComplaintHowTo(message);
  }

  if (intent === "complaint-status" && complaint) {
    chatbotState.lastTopic = "complaint";
    chatbotState.lastComplaintId = complaint.id;
    return formatComplaintDeepDive(complaint, message);
  }

  if (intent === "budget" && budget) {
    chatbotState.lastTopic = "budget";
    chatbotState.lastBudgetState = budget.state;
    return formatBudgetDeepDive(budget, message);
  }

  if (intent === "road" && road) {
    chatbotState.lastTopic = "road";
    chatbotState.lastRoadId = road.id;
    return formatRoadDeepDive(road, message);
  }

  if (intent === "chat") {
    chatbotState.lastTopic = "chat";
    return formatAssistantChitChat(message);
  }

  if (road) {
    chatbotState.lastTopic = "road";
    chatbotState.lastRoadId = road.id;
    return formatRoadDeepDive(road, message);
  }

  if (complaint) {
    chatbotState.lastTopic = "complaint";
    chatbotState.lastComplaintId = complaint.id;
    return formatComplaintDeepDive(complaint, message);
  }

  if (budget) {
    chatbotState.lastTopic = "budget";
    chatbotState.lastBudgetState = budget.state;
    return formatBudgetDeepDive(budget, message);
  }

  const roadFromState = (store.roads || []).find((item) => normalized.includes(normalizeText(item.state)));
  if (roadFromState) {
    chatbotState.lastTopic = "road";
    chatbotState.lastRoadId = roadFromState.id;
    return formatRoadDeepDive(roadFromState, message);
  }

  if (hasAny(normalized, ["compare", "difference", "versus", "vs"])) {
    const nearbyRoad = resolveContextRoad(message);
    if (nearbyRoad) {
      return `${nearbyRoad.name} is at ${nearbyRoad.condition_score}/5. If you send another road name or ID, I can compare them directly.`;
    }
  }
 
   chatbotState.lastTopic = "general";

  chatbotState.lastTopic = "general";

  if (hasAny(normalized, ["what can you do", "help me", "help", "capabilities"])) {
    return formatGeneralHelp();
  }

  return nextVariant("clarify", [
    "I can answer that, but I need one more detail. Send a road name, road ID, district, or complaint number and I’ll pull the exact record.",
    "I’m close, but not enough to identify the record confidently. Try adding a road ID like RW-R001, a road name, or a complaint ID like RW-2024-00001.",
    "If you mean a specific road or complaint, mention it directly and I’ll give you the details from the RoadWatch data.",
  ]);
}

async function loadData() {
  store.roads = ROAD_DATA;
  store.budgets = BUDGET_DATA;
  store.complaints = COMPLAINT_DATA;
  store.contractors = CONTRACTOR_DATA;

  renderRoadFilters();
  renderStats();
  renderTicker();
  renderRoads();
  renderBudget();
  renderDashboard();
}

function setupEvents() {
  $("#themeBtn").onclick = () => {
    const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    applyTheme();
  };

  $("#langBtn").onclick = () => {
    $("#langBtn").textContent = $("#langBtn").textContent === "EN" ? "HI" : "EN";
  };

  $("#searchBtn").onclick = () => {
    location.hash = "#roads";
    $("#roadFilter").value = $("#homeSearch").value;
    renderPage();
    renderRoads();
  };

  ["roadFilter", "typeFilter", "stateFilter", "districtFilter"].forEach((id) => {
    $("#" + id).addEventListener("input", renderRoads);
  });

  $("#submitComplaint").onclick = () => {
    const road = $("#complaintRoad").value.trim() || "Unknown Road";
    const type = $("#complaintType").value;
    const authority = routeComplaint(type === "Other" ? "MDR" : "SH");

    $("#complaintResult").innerHTML = `Your complaint will be sent to: <b>${authority}</b><br>Road: ${road}<br>Status: Submitted`;
  };

  $("#trackBtn").onclick = () => {
    const id = $("#trackId").value.trim();
    const complaint = store.complaints.find((item) => item.id === id);

    $("#trackResult").innerHTML = complaint
      ? `<b>${complaint.id}</b><br>${complaint.status} • ${complaint.officer_name}<br>${complaint.authority}`
      : "Complaint ID not found.";
  };

  $("#sosBtn").onclick = () => {
    $("#sosInfo").textContent = "Location detected. Nearby services: Trauma Centre, Ambulance, Police, Vehicle Rescue.";
  };

  $("#chatToggle").onclick = () => {
    $("#chatBox").classList.toggle("open");
  };

  $("#chatSend").onclick = () => {
    const input = $("#chatInput");
    const text = input.value.trim();

    if (!text) return;

    $("#chatMessages").insertAdjacentHTML(
      "beforeend",
      `<div class="msg user">${text}</div><div class="msg bot">${fakeReply(text)}</div>`
    );

    input.value = "";
    $("#chatMessages").scrollTop = 999999;
  };

  $("#chatInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      $("#chatSend").click();
    }
  });

  window.addEventListener("hashchange", renderPage);
}

async function init() {
  applyTheme();
  setupEvents();
  await loadData();
  renderPage();
}

document.addEventListener("DOMContentLoaded", init);
