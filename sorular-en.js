/**
 * BİYOYAŞ — English Lifestyle Assessment Questions & Live Simulator Parameters
 * Note: Statistical lifestyle simulation inputs based on epidemiological risk factors;
 * not a clinical or epigenetic DNA test.
 */
const QUIZ_QUESTIONS = [
  {
    id: 'cinsiyet',
    category: 'Basic Profile',
    type: 'choice',
    title: 'What is your biological sex?',
    desc: 'Used to determine basal metabolic rate (Mifflin-St Jeor) and statistical population baseline references.',
    options: [
      { value: 'erkek', label: 'Male', sub: 'Male physiological and statistical reference baseline' },
      { value: 'kadin', label: 'Female', sub: 'Female physiological and statistical reference baseline' }
    ],
    defaultVal: 'erkek',
    value: 'erkek'
  },
  {
    id: 'dogumTarihi',
    category: 'Basic Profile',
    type: 'date',
    title: 'What is your date of birth?',
    desc: 'Used locally in your browser to calculate chronological age and lifestyle projection. Never sent to any server.',
    defaultVal: '2001-05-15',
    value: '2001-05-15'
  },
  {
    id: 'boy',
    category: 'Body Metrics',
    type: 'range',
    title: 'What is your height in centimeters?',
    desc: 'Used to compute Body Mass Index (BMI), healthy weight range, and basal metabolic rate.',
    unit: 'cm',
    min: 140,
    max: 210,
    step: 1,
    defaultVal: 175,
    value: 175
  },
  {
    id: 'kilo',
    category: 'Body Metrics',
    type: 'range',
    title: 'What is your current weight in kilograms?',
    desc: 'Used to calculate daily energy expenditure (TDEE), hydration needs, and activity-adjusted protein targets.',
    unit: 'kg',
    min: 40,
    max: 160,
    step: 1,
    defaultVal: 75,
    value: 75
  },
  {
    id: 'sigara',
    category: 'Risk Factors',
    type: 'range',
    title: 'How many cigarettes do you smoke per day on average?',
    desc: 'Select 0 if you do not smoke. Tobacco carries the highest statistical weight in cardiovascular and respiratory aging.',
    unit: 'cigs / day',
    min: 0,
    max: 40,
    step: 1,
    defaultVal: 0,
    value: 0
  },
  {
    id: 'alkol',
    category: 'Risk Factors',
    type: 'range',
    title: 'How many standard alcoholic drinks do you consume per week?',
    desc: 'Models the statistical impact on liver metabolism, sleep architecture, and long-term cellular recovery.',
    unit: 'drinks / wk',
    min: 0,
    max: 21,
    step: 1,
    defaultVal: 2,
    value: 2
  },
  {
    id: 'spor',
    category: 'Physical Activity',
    type: 'range',
    title: 'How many days per week do you engage in structured exercise?',
    desc: 'Includes at least 30 minutes of brisk walking, running, swimming, or resistance training.',
    unit: 'days / wk',
    min: 0,
    max: 7,
    step: 1,
    defaultVal: 3,
    value: 3
  },
  {
    id: 'beslenme',
    category: 'Nutrition Quality',
    type: 'range',
    title: 'Rate your overall diet quality from 1 to 10',
    desc: '1: Mostly ultra-processed foods & added sugars | 10: Balanced vegetables, whole grains, lean protein & healthy fats.',
    unit: 'pts',
    min: 1,
    max: 10,
    step: 1,
    defaultVal: 6,
    value: 6
  },
  {
    id: 'uyku',
    category: 'Recovery & Mind',
    type: 'range',
    title: 'How many hours do you sleep per night on average?',
    desc: 'Epidemiological cohorts associate 7.0 – 8.5 hours per night with the lowest all-cause mortality risk in adults.',
    unit: 'hrs / day',
    min: 4,
    max: 12,
    step: 0.5,
    defaultVal: 7.5,
    value: 7.5
  },
  {
    id: 'stres',
    category: 'Recovery & Mind',
    type: 'range',
    title: 'Rate your daily chronic stress level from 1 to 10',
    desc: '1: Calm and well-regulated | 10: Persistent high cortisol and intense psychological strain.',
    unit: 'pts',
    min: 1,
    max: 10,
    step: 1,
    defaultVal: 4,
    value: 4
  }
];

/**
 * Live "What If I Changed My Habits?" Simulator Controls
 */
const SIMULATOR_FIELDS = [
  { id: 'sigara', label: 'Daily Cigarette Intake', unit: 'cigs/day', min: 0, max: 40, step: 1 },
  { id: 'alkol', label: 'Weekly Alcohol Intake', unit: 'drinks/wk', min: 0, max: 21, step: 1 },
  { id: 'spor', label: 'Weekly Regular Exercise', unit: 'days/wk', min: 0, max: 7, step: 1 },
  { id: 'kilo', label: 'Target Body Weight', unit: 'kg', min: 40, max: 160, step: 1 },
  { id: 'beslenme', label: 'Diet Quality (1–10)', unit: 'pts', min: 1, max: 10, step: 1 },
  { id: 'uyku', label: 'Daily Sleep Duration', unit: 'hrs', min: 4, max: 12, step: 0.5 },
  { id: 'stres', label: 'Stress Level (1–10)', unit: 'pts', min: 1, max: 10, step: 1 }
];