// Practice set for a data analytics online assessment (timed, CodeSignal-style): reading tables and
// charts, business math, basic stats, and SQL / pandas. Shown on /admin/oa. All data here is made up.
// Your answers and progress are stored at owner/oa, not here, because this file ships in the JS bundle.

/** Stored at owner/oa. */
export interface OaProgress {
  /** Question keys you got right on your last try. */
  correct: string[];
  /** Question keys you got wrong on your last try. */
  missed: string[];
  updatedAt: number;
}

export type OaSection = 'tables' | 'math' | 'stats' | 'sql' | 'pandas';

export const SECTIONS: { key: OaSection; label: string; blurb: string }[] = [
  { key: 'tables', label: 'Tables & charts', blurb: 'Pull numbers from a table or chart and combine them. Read the units and the row labels twice.' },
  { key: 'math', label: 'Business math', blurb: 'Percent change, percentage points, reverse percentages, interest and ROI.' },
  { key: 'stats', label: 'Stats', blurb: 'Averages, weighted rates, medians, conditional probability and expected value.' },
  { key: 'sql', label: 'SQL', blurb: 'Filters, GROUP BY / HAVING, joins, NULLs and window functions.' },
  { key: 'pandas', label: 'Python / pandas', blurb: 'The same ideas in pandas: boolean filters, groupby, merge, pct_change.' },
];

export interface OaDataset {
  key: string;
  title: string;
  columns: string[];
  rows: (string | number)[][];
  note?: string;
  /** Draw as horizontal bars instead of a table: label column, value column, unit after the value. */
  chart?: { label: number; value: number; unit: string };
}

export interface OaQuestion {
  key: string;
  section: OaSection;
  /** Dataset keys shown above the question. */
  data?: string[];
  prompt: string;
  /** Code shown under the prompt (a query or a pandas snippet). */
  code?: string;
  /** Multiple choice. `answer` is then the index of the right choice. */
  choices?: string[];
  /** Choices are code: show them in monospace. */
  codeChoices?: boolean;
  /** Choice index, or the number to type. */
  answer: number;
  /** Numeric questions: how far off still counts as right (rounding). */
  tol?: number;
  /** Numeric questions: unit shown next to the input, e.g. "%" or "$M". */
  unit?: string;
  /** Worked answer, one step per line. */
  working: string[];
  /** The mistake this question is built to catch. */
  trap?: string;
  /** Rough target, so you can feel the pace (70 minutes for the real thing). */
  minutes: number;
}

export const DATASETS: OaDataset[] = [
  {
    key: 'card',
    title: 'Table 1 · Credit card portfolio, monthly',
    columns: ['Month', 'Active accounts (thousands)', 'Spend ($M)', 'Transactions (thousands)', 'Delinquent accounts (thousands)'],
    rows: [
      ['Jan', 420, 63.0, 1890, 12.6],
      ['Feb', 432, 60.5, 1815, 13.0],
      ['Mar', 445, 71.2, 2136, 13.8],
      ['Apr', 451, 72.2, 2166, 14.4],
      ['May', 468, 79.6, 2342, 14.0],
      ['Jun', 480, 86.4, 2544, 14.4],
    ],
    note: 'Delinquency rate = delinquent accounts ÷ active accounts.',
  },
  {
    key: 'category',
    title: 'Chart 1 · Share of Q2 (Apr–Jun) card spend by category',
    columns: ['Category', 'Share of spend'],
    rows: [
      ['Groceries', 28],
      ['Travel', 22],
      ['Dining', 18],
      ['Online retail', 15],
      ['Gas', 12],
      ['Other', 5],
    ],
    chart: { label: 0, value: 1, unit: '%' },
  },
  {
    key: 'channel',
    title: 'Table 2 · Card applications by channel, Q2',
    columns: ['Channel', 'Applications', 'Approved', 'Approval rate'],
    rows: [
      ['Online', '12,000', '3,600', '30%'],
      ['Branch', '3,000', '1,500', '50%'],
      ['Partner', '5,000', '2,000', '40%'],
    ],
  },
  {
    key: 'funnel',
    title: 'Table 3 · Acquisition funnel, one month',
    columns: ['Step', 'People'],
    rows: [
      ['Visited the card page', '50,000'],
      ['Started an application', '6,000'],
      ['Submitted', '4,200'],
      ['Approved', '1,470'],
      ['Activated the card', '1,176'],
    ],
  },
  {
    key: 'sqlschema',
    title: 'Schema for the SQL and pandas questions',
    columns: ['Table', 'Columns'],
    rows: [
      ['customers', 'customer_id, signup_date, state'],
      ['transactions', 'txn_id, customer_id, txn_date, amount, category'],
    ],
    note: 'One customer has many transactions. Some customers have none. In pandas the same tables are the DataFrames customers and txns.',
  },
];

export const QUESTIONS: OaQuestion[] = [
  // ---- Tables & charts ------------------------------------------------------
  {
    key: 't-growth',
    section: 'tables',
    data: ['card'],
    prompt: 'By what percentage did monthly spend grow from January to June? Round to one decimal place.',
    answer: 37.1,
    tol: 0.1,
    unit: '%',
    working: ['Percent change = (new − old) ÷ old.', '(86.4 − 63.0) ÷ 63.0 = 23.4 ÷ 63.0 = 0.3714', '≈ 37.1%'],
    trap: 'Dividing by the new value (23.4 ÷ 86.4 = 27.1%). Always divide by the starting value.',
    minutes: 1.5,
  },
  {
    key: 't-mom',
    section: 'tables',
    data: ['card'],
    prompt: 'Which month had the largest month-over-month percentage increase in spend?',
    choices: ['Mar', 'Apr', 'May', 'Jun'],
    answer: 0,
    working: [
      'Mar: 71.2 ÷ 60.5 − 1 = +17.7%',
      'Apr: 72.2 ÷ 71.2 − 1 = +1.4%',
      'May: 79.6 ÷ 72.2 − 1 = +10.2%',
      'Jun: 86.4 ÷ 79.6 − 1 = +8.5%',
      'March wins, helped by February being a dip (a low base inflates the next month’s % change).',
    ],
    trap: 'Picking June because it has the highest spend. The question asks for growth, not level.',
    minutes: 2,
  },
  {
    key: 't-per-account',
    section: 'tables',
    data: ['card'],
    prompt: 'What was spend per active account in June, in dollars?',
    answer: 180,
    tol: 0.5,
    unit: '$',
    working: ['Spend is in $ millions and accounts are in thousands: convert both.', '86.4M ÷ 480k = 86,400,000 ÷ 480,000 = $180'],
    trap: 'Unit mix-ups: 86.4 ÷ 480 = 0.18. Millions ÷ thousands = × 1,000.',
    minutes: 1.5,
  },
  {
    key: 't-delinq',
    section: 'tables',
    data: ['card'],
    prompt: 'Which month had the highest delinquency rate?',
    choices: ['Jan', 'Mar', 'Apr', 'Jun'],
    answer: 2,
    working: [
      'Rate = delinquent ÷ active.',
      'Jan 12.6 ÷ 420 = 3.00% · Mar 13.8 ÷ 445 = 3.10% · Apr 14.4 ÷ 451 = 3.19% · Jun 14.4 ÷ 480 = 3.00%',
      'April and June have the same count (14.4k), but April has fewer accounts, so a higher rate.',
    ],
    trap: 'Comparing counts instead of rates. Apr and Jun tie on count; only the rate separates them.',
    minutes: 2,
  },
  {
    key: 't-delinq-change',
    section: 'tables',
    data: ['card'],
    prompt: 'Delinquent accounts rose about 14% from January to June. A manager says “credit quality got worse.” Based on the delinquency rate, what is the change from January to June, in percentage points?',
    answer: 0,
    tol: 0.01,
    unit: 'pp',
    working: ['Jan: 12.6 ÷ 420 = 3.0%', 'Jun: 14.4 ÷ 480 = 3.0%', 'Change = 0 percentage points. Delinquencies grew at the same pace as the portfolio, so the rate is flat.'],
    trap: 'Reading a rising count as a rising rate. Always normalise by the base.',
    minutes: 1.5,
  },
  {
    key: 't-dining',
    section: 'tables',
    data: ['card', 'category'],
    prompt: 'Using Table 1 and Chart 1, how much was spent on Dining in Q2 (April to June), in $ millions? Round to one decimal place.',
    answer: 42.9,
    tol: 0.1,
    unit: '$M',
    working: ['Q2 spend = 72.2 + 79.6 + 86.4 = 238.2', 'Dining = 18% × 238.2 = 42.876', '≈ $42.9M'],
    trap: 'Using June alone (18% × 86.4 = 15.6). Check which period the chart covers.',
    minutes: 2,
  },
  {
    key: 't-travel-gas',
    section: 'tables',
    data: ['category'],
    prompt: 'Travel spend was how many percent higher than Gas spend in Q2? Round to one decimal place.',
    answer: 83.3,
    tol: 0.1,
    unit: '%',
    working: ['Both are shares of the same total, so the total cancels out.', '22 ÷ 12 − 1 = 0.8333', '≈ 83.3% higher'],
    trap: 'Answering 10%: that is the gap in percentage points, not how much higher Travel is.',
    minutes: 1,
  },
  {
    key: 't-project',
    section: 'tables',
    data: ['card'],
    prompt: 'If spend grows 8% every month after June, which is the first month it goes above $100M?',
    choices: ['July', 'August', 'September', 'October'],
    answer: 1,
    working: ['Jul: 86.4 × 1.08 = 93.3', 'Aug: 93.3 × 1.08 = 100.8 → first month above 100', 'Shortcut: 100 ÷ 86.4 = 1.157, and 1.08² = 1.166 > 1.157, so two months.'],
    trap: 'Adding 8% of June each month (simple growth): 86.4 + 2 × 6.9 = 100.2 gives the same month here, but not in general. Growth compounds.',
    minutes: 1.5,
  },

  // ---- Business math --------------------------------------------------------
  {
    key: 'm-pp',
    section: 'math',
    prompt: 'A card’s APR goes from 19.9% to 22.9%. By what percent did the APR increase? Round to one decimal place.',
    answer: 15.1,
    tol: 0.1,
    unit: '%',
    working: ['The rise is 3 percentage points.', 'In percent: 3 ÷ 19.9 = 0.1508 ≈ 15.1%'],
    trap: 'Answering 3%. “Percentage points” is the difference of two rates; “percent” is relative to the old rate.',
    minutes: 1,
  },
  {
    key: 'm-reverse',
    section: 'math',
    prompt: 'After a 20% increase, quarterly revenue is $96M. What was revenue before the increase, in $ millions?',
    answer: 80,
    tol: 0.01,
    unit: '$M',
    working: ['New = old × 1.20, so old = 96 ÷ 1.20 = 80.'],
    trap: 'Taking 20% off the new value: 96 × 0.8 = 76.8. A 20% rise is undone by a 16.7% cut, not a 20% one.',
    minutes: 1,
  },
  {
    key: 'm-successive',
    section: 'math',
    prompt: 'A metric rises 10% in one month and falls 10% the next. What is the net change?',
    choices: ['0%', '−1%', '+1%', '−0.1%'],
    answer: 1,
    working: ['1.10 × 0.90 = 0.99', 'Net change = −1%'],
    trap: 'Adding percentages. Successive changes multiply.',
    minutes: 0.5,
  },
  {
    key: 'm-interest',
    section: 'math',
    prompt: 'A $2,000 balance carries 24% APR, compounded monthly. With no payments or new purchases, how much interest has built up after 3 months? Round to the cent.',
    answer: 122.42,
    tol: 0.02,
    unit: '$',
    working: ['Monthly rate = 24% ÷ 12 = 2%.', 'Balance = 2,000 × 1.02³ = 2,000 × 1.061208 = 2,122.42', 'Interest = $122.42'],
    trap: 'Simple interest: 2,000 × 2% × 3 = $120. Close, but compounding adds the extra $2.42.',
    minutes: 2,
  },
  {
    key: 'm-roi',
    section: 'math',
    prompt: 'A marketing campaign costs $150,000 and brings in 2,500 new accounts. Each account earns $90 of profit in its first year. What is the first-year ROI?',
    answer: 50,
    tol: 0.1,
    unit: '%',
    working: ['Profit = 2,500 × 90 = $225,000', 'ROI = (gain − cost) ÷ cost = (225,000 − 150,000) ÷ 150,000 = 0.5', '= 50%'],
    trap: 'Answering 150% (225 ÷ 150). That is the return multiple, not ROI.',
    minutes: 1.5,
  },
  {
    key: 'm-cac',
    section: 'math',
    prompt: 'Same campaign: $150,000 for 2,500 accounts at $90 profit per account per year. How many months until the campaign pays for itself, assuming profit comes in evenly through the year?',
    answer: 8,
    tol: 0.05,
    unit: 'months',
    working: ['Cost per account (CAC) = 150,000 ÷ 2,500 = $60', 'Monthly profit per account = 90 ÷ 12 = $7.50', 'Payback = 60 ÷ 7.5 = 8 months'],
    minutes: 1.5,
  },

  // ---- Stats ---------------------------------------------------------------
  {
    key: 's-weighted',
    section: 'stats',
    data: ['channel'],
    prompt: 'What is the overall approval rate across all three channels? Round to one decimal place.',
    answer: 35.5,
    tol: 0.1,
    unit: '%',
    working: ['Total approved = 3,600 + 1,500 + 2,000 = 7,100', 'Total applications = 12,000 + 3,000 + 5,000 = 20,000', '7,100 ÷ 20,000 = 35.5%'],
    trap: 'Averaging the three rates: (30 + 50 + 40) ÷ 3 = 40%. Rates must be weighted by volume.',
    minutes: 1.5,
  },
  {
    key: 's-mix',
    section: 'stats',
    data: ['channel'],
    prompt: 'Next quarter, online applications grow 25% with the same 30% approval rate. Branch and partner stay the same. What happens to the overall approval rate?',
    choices: ['Rises to about 36.2%', 'Stays at 35.5%', 'Falls to about 34.8%', 'Falls to 30%'],
    answer: 2,
    working: [
      'Online: 15,000 applications, 4,500 approved.',
      'Total: 23,000 applications, 4,500 + 1,500 + 2,000 = 8,000 approved.',
      '8,000 ÷ 23,000 = 34.8%. No channel got worse; the mix shifted toward the lowest-rate channel.',
    ],
    trap: 'Thinking the overall rate cannot move if no channel’s rate moves. This is mix shift (the idea behind Simpson’s paradox).',
    minutes: 2,
  },
  {
    key: 's-funnel',
    section: 'stats',
    data: ['funnel'],
    prompt: 'What share of page visitors ended up activating a card? Round to two decimal places.',
    answer: 2.35,
    tol: 0.01,
    unit: '%',
    working: ['1,176 ÷ 50,000 = 0.02352', '≈ 2.35%'],
    minutes: 1,
  },
  {
    key: 's-funnel-step',
    section: 'stats',
    data: ['funnel'],
    prompt: 'Which step of the funnel converts worst?',
    choices: ['Visited → Started', 'Started → Submitted', 'Submitted → Approved', 'Approved → Activated'],
    answer: 0,
    working: ['Visited → Started: 6,000 ÷ 50,000 = 12%', 'Started → Submitted: 4,200 ÷ 6,000 = 70%', 'Submitted → Approved: 1,470 ÷ 4,200 = 35%', 'Approved → Activated: 1,176 ÷ 1,470 = 80%'],
    trap: 'Looking at the biggest drop in people instead of the step’s own rate.',
    minutes: 1.5,
  },
  {
    key: 's-funnel-lift',
    section: 'stats',
    data: ['funnel'],
    prompt: 'If the Started → Submitted rate rose from 70% to 80% and every other step kept its rate, how many more people would activate a card?',
    answer: 168,
    tol: 0.5,
    unit: 'people',
    working: ['Submitted: 6,000 × 80% = 4,800', 'Approved: 4,800 × 35% = 1,680', 'Activated: 1,680 × 80% = 1,344', '1,344 − 1,176 = 168 more'],
    trap: 'Shortcut that also works: 1,176 × (80 ÷ 70) − 1,176 = 168. Rates downstream multiply through.',
    minutes: 2,
  },
  {
    key: 's-median',
    section: 'stats',
    prompt: 'Nine purchases on one card: $12, $15, $15, $18, $22, $25, $30, $41, $250. Which statement is true?',
    choices: [
      'Mean ≈ $47.56, median $22; the median better describes a typical purchase',
      'Mean $22, median ≈ $47.56; the mean better describes a typical purchase',
      'Mean ≈ $47.56, median $22; the mean better describes a typical purchase',
      'Mean and median are both about $25',
    ],
    answer: 0,
    working: ['Sum = 428, mean = 428 ÷ 9 = 47.56', 'Median = 5th of 9 sorted values = $22', 'One $250 outlier pulls the mean up; the median ignores it.'],
    minutes: 1.5,
  },
  {
    key: 's-bayes',
    section: 'stats',
    prompt: '1% of transactions are fraud. A model flags 90% of fraudulent transactions and 5% of legitimate ones. Of the flagged transactions, what percent are actually fraud? Round to one decimal place.',
    answer: 15.4,
    tol: 0.1,
    unit: '%',
    working: [
      'Picture 10,000 transactions: 100 fraud, 9,900 legit.',
      'Flagged fraud = 90% × 100 = 90. Flagged legit = 5% × 9,900 = 495.',
      '90 ÷ (90 + 495) = 90 ÷ 585 = 15.4%',
    ],
    trap: 'Answering 90%. With a rare event, false positives swamp the true ones. Use counts, not formulas.',
    minutes: 2.5,
  },
  {
    key: 's-el',
    section: 'stats',
    prompt: 'A loan has a 4% probability of default, $5,000 exposure at default, and 60% loss given default. What is the expected loss, in dollars?',
    answer: 120,
    tol: 0.5,
    unit: '$',
    working: ['Expected loss = PD × EAD × LGD', '0.04 × 5,000 × 0.60 = $120'],
    minutes: 1,
  },

  // ---- SQL -------------------------------------------------------------------
  {
    key: 'q-having',
    section: 'sql',
    data: ['sqlschema'],
    prompt: 'Which query lists categories whose total 2026 spend is over $1M?',
    codeChoices: true,
    choices: [
      "SELECT category, SUM(amount) AS total\nFROM transactions\nWHERE txn_date >= '2026-01-01' AND txn_date < '2027-01-01'\nGROUP BY category\nHAVING SUM(amount) > 1000000;",
      "SELECT category, SUM(amount) AS total\nFROM transactions\nWHERE SUM(amount) > 1000000\n  AND txn_date >= '2026-01-01' AND txn_date < '2027-01-01'\nGROUP BY category;",
      "SELECT category, SUM(amount) AS total\nFROM transactions\nGROUP BY category\nHAVING txn_date >= '2026-01-01' AND SUM(amount) > 1000000;",
      "SELECT category, amount\nFROM transactions\nWHERE amount > 1000000\nGROUP BY category;",
    ],
    answer: 0,
    working: [
      'WHERE filters rows before grouping; HAVING filters groups after.',
      'The date filter is about rows → WHERE. The total is about groups → HAVING.',
      'B puts an aggregate in WHERE (error). C uses a non-grouped column in HAVING (error in most databases). D filters single transactions, not totals.',
    ],
    minutes: 1.5,
  },
  {
    key: 'q-anti-join',
    section: 'sql',
    data: ['sqlschema'],
    prompt: 'Which query finds customers who have never made a transaction?',
    codeChoices: true,
    choices: [
      'SELECT c.customer_id\nFROM customers c\nJOIN transactions t ON t.customer_id = c.customer_id\nWHERE t.txn_id IS NULL;',
      'SELECT c.customer_id\nFROM customers c\nLEFT JOIN transactions t ON t.customer_id = c.customer_id\nWHERE t.txn_id IS NULL;',
      'SELECT c.customer_id\nFROM customers c\nLEFT JOIN transactions t ON t.customer_id = c.customer_id\n  AND t.txn_id IS NULL;',
      'SELECT customer_id\nFROM transactions\nGROUP BY customer_id\nHAVING COUNT(*) = 0;',
    ],
    answer: 1,
    working: [
      'LEFT JOIN keeps every customer; customers with no match get NULLs in the transaction columns.',
      'Then WHERE t.txn_id IS NULL keeps only those unmatched customers.',
      'A: an inner join drops them first. C: the condition in ON just changes what matches, so every customer comes back. D: customers with no rows never appear in transactions at all.',
      'NOT EXISTS (SELECT 1 FROM transactions t WHERE t.customer_id = c.customer_id) is the other standard answer.',
    ],
    minutes: 1.5,
  },
  {
    key: 'q-nulls',
    section: 'sql',
    prompt: 'A table has an amount column with the values 10, 20, NULL, 30. What does this return?',
    code: 'SELECT COUNT(*), COUNT(amount), AVG(amount) FROM t;',
    choices: ['4, 4, 15', '4, 3, 20', '3, 3, 20', '4, 3, 15'],
    answer: 1,
    working: ['COUNT(*) counts rows: 4.', 'COUNT(amount) skips NULLs: 3.', 'AVG skips NULLs too: (10 + 20 + 30) ÷ 3 = 20.', 'To treat NULL as 0, use AVG(COALESCE(amount, 0)) = 15.'],
    minutes: 1,
  },
  {
    key: 'q-top-per-group',
    section: 'sql',
    data: ['sqlschema'],
    prompt: 'You want each customer’s single largest transaction (one row per customer, even if two transactions tie). Which goes in the blank?',
    code: 'SELECT customer_id, txn_id, amount\nFROM (\n  SELECT customer_id, txn_id, amount,\n         ________ AS rn\n  FROM transactions\n) x\nWHERE rn = 1;',
    codeChoices: true,
    choices: [
      'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC)',
      'RANK() OVER (PARTITION BY customer_id ORDER BY amount DESC)',
      'ROW_NUMBER() OVER (ORDER BY amount DESC)',
      'MAX(amount) OVER (PARTITION BY customer_id)',
    ],
    answer: 0,
    working: [
      'PARTITION BY restarts the numbering per customer; ORDER BY amount DESC puts the largest first.',
      'ROW_NUMBER gives 1, 2, 3… with no ties, so exactly one row per customer.',
      'RANK gives tied rows the same rank, so a tie returns two rows. No PARTITION BY ranks across all customers. MAX(…) OVER isn’t a row number.',
    ],
    minutes: 1.5,
  },
  {
    key: 'q-running',
    section: 'sql',
    data: ['sqlschema'],
    prompt: 'Which expression gives each customer’s running total of spend, in date order?',
    codeChoices: true,
    choices: [
      'SUM(amount) OVER (PARTITION BY customer_id ORDER BY txn_date)',
      'SUM(amount) OVER (PARTITION BY customer_id)',
      'SUM(amount) OVER (ORDER BY customer_id, txn_date)',
      'SUM(amount) GROUP BY customer_id, txn_date',
    ],
    answer: 0,
    working: [
      'With ORDER BY inside OVER, the window runs from the first row up to the current one: a running total.',
      'Without ORDER BY (B) every row gets the customer’s grand total. C never restarts per customer. D is not a window at all.',
      'Ties on txn_date share a value under the default RANGE frame; add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW to make it strictly row by row.',
    ],
    minutes: 1,
  },
  {
    key: 'q-lag',
    section: 'sql',
    prompt: 'The table monthly(month, spend) has one row per month. Which query adds month-over-month growth as a percent?',
    codeChoices: true,
    choices: [
      'SELECT month, spend,\n  100.0 * (spend - LAG(spend) OVER (ORDER BY month))\n        / LAG(spend) OVER (ORDER BY month) AS mom_pct\nFROM monthly;',
      'SELECT month, spend,\n  100.0 * (spend - LEAD(spend) OVER (ORDER BY month))\n        / spend AS mom_pct\nFROM monthly;',
      'SELECT month, spend,\n  100 * (spend - LAG(spend)) / spend AS mom_pct\nFROM monthly\nGROUP BY month;',
      'SELECT month, spend,\n  100.0 * spend / SUM(spend) OVER () AS mom_pct\nFROM monthly;',
    ],
    answer: 0,
    working: [
      'LAG(spend) OVER (ORDER BY month) is the previous month’s spend (NULL for the first month).',
      'Growth = (this − previous) ÷ previous. Multiply by 100.0, not 100, so integer columns don’t do integer division.',
      'B looks forward and divides by the wrong base. C has no OVER clause. D is share of total, not growth.',
    ],
    minutes: 1.5,
  },
  {
    key: 'q-join-fanout',
    section: 'sql',
    prompt: 'customers has 3 rows. Customer 1 has 2 transactions, customer 2 has 3, customer 3 has none. How many rows does customers LEFT JOIN transactions return?',
    answer: 6,
    tol: 0,
    unit: 'rows',
    working: ['Customer 1: 2 rows. Customer 2: 3 rows. Customer 3: 1 row with NULLs (LEFT JOIN keeps it).', '2 + 3 + 1 = 6'],
    trap: 'Answering 5 (that is the INNER JOIN) or 3 (joins don’t keep one row per customer). Summing a customer column after a join double-counts it.',
    minutes: 1,
  },

  // ---- pandas --------------------------------------------------------------
  {
    key: 'p-filter',
    section: 'pandas',
    data: ['sqlschema'],
    prompt: 'Which line keeps transactions over $100 in the Travel category?',
    codeChoices: true,
    choices: [
      "txns[txns.amount > 100 and txns.category == 'Travel']",
      "txns[(txns.amount > 100) & (txns.category == 'Travel')]",
      "txns[txns.amount > 100 & txns.category == 'Travel']",
      "txns.where(txns.amount > 100, txns.category == 'Travel')",
    ],
    answer: 1,
    working: [
      'Combine boolean Series with & (and), | (or), ~ (not), and wrap each condition in parentheses.',
      'A: Python’s and raises “truth value of a Series is ambiguous”. C: & binds tighter than >, so it evaluates 100 & txns.category first. D: where keeps every row and fills non-matches with NaN.',
      "Also fine: txns.query(\"amount > 100 and category == 'Travel'\")",
    ],
    minutes: 1,
  },
  {
    key: 'p-groupby',
    section: 'pandas',
    data: ['sqlschema'],
    prompt: 'Which gives the three categories with the highest total spend, largest first?',
    codeChoices: true,
    choices: [
      "txns.groupby('category')['amount'].sum().sort_values(ascending=False).head(3)",
      "txns.sort_values('amount', ascending=False).groupby('category').head(3)",
      "txns.groupby('category')['amount'].sum().head(3)",
      "txns['category'].value_counts().head(3)",
    ],
    answer: 0,
    working: [
      'groupby + sum gives one total per category; sort descending, then take the top 3.',
      'B returns the 3 largest transactions within each category. C is in alphabetical order, not by size. D counts transactions instead of summing spend.',
      "SQL twin: SELECT category, SUM(amount) FROM transactions GROUP BY category ORDER BY 2 DESC LIMIT 3;",
    ],
    minutes: 1,
  },
  {
    key: 'p-merge',
    section: 'pandas',
    data: ['sqlschema'],
    prompt: 'Which finds customers with no transactions?',
    codeChoices: true,
    choices: [
      "customers.merge(txns, on='customer_id', how='inner').query('txn_id.isna()')",
      "m = customers.merge(txns, on='customer_id', how='left')\nm[m.txn_id.isna()]",
      "customers[customers.customer_id.isin(txns.customer_id)]",
      "customers.merge(txns, on='customer_id', how='right')",
    ],
    answer: 1,
    working: [
      'how="left" keeps every customer; unmatched ones get NaN in txns columns, and isna() keeps those.',
      'Shorter: customers[~customers.customer_id.isin(txns.customer_id)]. Note the ~: C without it returns the opposite set.',
      "merge(..., indicator=True) then m[m._merge == 'left_only'] is the third way.",
    ],
    minutes: 1,
  },
  {
    key: 'p-pct-change',
    section: 'pandas',
    prompt: 'df has columns customer_id, month, spend (one row per customer per month). Which adds each customer’s month-over-month change in spend?',
    codeChoices: true,
    choices: [
      "df['mom'] = df['spend'].pct_change()",
      "df = df.sort_values(['customer_id', 'month'])\ndf['mom'] = df.groupby('customer_id')['spend'].pct_change()",
      "df['mom'] = df.groupby('month')['spend'].pct_change()",
      "df['mom'] = df.groupby('customer_id')['spend'].transform('sum')",
    ],
    answer: 1,
    working: [
      'Sort first so each customer’s months are in order, then pct_change inside groupby so it restarts per customer.',
      'A compares across customers at the boundaries. C groups the wrong way. D gives each customer’s total on every row (like SUM … OVER (PARTITION BY …)).',
      'SQL twin: LAG(spend) OVER (PARTITION BY customer_id ORDER BY month).',
    ],
    minutes: 1.5,
  },
  {
    key: 'p-normalize',
    section: 'pandas',
    prompt: 'What does this print?',
    code: "s = pd.Series(['A', 'B', 'A', 'C', 'A', None])\nprint(s.value_counts(normalize=True)['A'])",
    choices: ['0.5', '0.6', '3', '0.333'],
    answer: 1,
    working: ['value_counts drops missing values by default, so it counts 5 values: A 3, B 1, C 1.', 'normalize=True divides by 5: 3 ÷ 5 = 0.6.', 'Pass dropna=False to count the None and get 0.5.'],
    minutes: 1,
  },
];

export const ALL_KEYS = QUESTIONS.map((q) => q.key);

/** Reads a typed answer like "37.1%", "$1,176" or "−0.5". */
export function parseNumber(input: string): number | null {
  const s = input.replace(/[\s,$%]/g, '').replace(/−/g, '-').replace(/pp$/i, '');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

/** Whether a typed or chosen answer is right. Choices pass their index as a string. */
export function isCorrect(q: OaQuestion, input: string): boolean {
  if (q.choices) return input === String(q.answer);
  const n = parseNumber(input);
  if (n === null) return false;
  return Math.abs(n - q.answer) <= (q.tol ?? 0) + 1e-9;
}

export const TOTAL_MINUTES = 70;

export const STRATEGY: string[] = [
  'Budget about two minutes a question. If one is taking four, take your best guess, note it, and move on; come back at the end.',
  'Write down the formula before the numbers: (new − old) ÷ old, part ÷ whole, approved ÷ applied.',
  'Check units every time: thousands vs millions, % vs percentage points, monthly vs annual.',
  'Read what the question asks for last: a rate or a count, a level or a change, which period.',
  'For multiple choice, estimate first. Often only one option is the right size.',
  'For SQL and pandas, reject options by spotting the bug (aggregate in WHERE, missing PARTITION BY, and instead of &).',
  'Use scratch paper or the scratchpad if allowed; check the instructions for calculator rules before the timer starts.',
];

export const CHEAT_SHEET: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Percentages',
    rows: [
      ['Percent change', '(new − old) ÷ old'],
      ['Percentage points', 'new rate − old rate (e.g. 3.0% → 3.5% is +0.5 pp, +16.7%)'],
      ['Undo a +x% change', 'divide by (1 + x), don’t subtract x%'],
      ['Successive changes', 'multiply: (1 + a)(1 + b) − 1'],
      ['Share of total', 'part ÷ total; shares of the same total compare directly'],
      ['CAGR', '(end ÷ start)^(1 ÷ years) − 1'],
    ],
  },
  {
    title: 'Business',
    rows: [
      ['ROI', '(gain − cost) ÷ cost'],
      ['Margin', 'profit ÷ revenue (markup is profit ÷ cost)'],
      ['CAC / payback', 'spend ÷ new customers; CAC ÷ monthly profit per customer'],
      ['Monthly rate from APR', 'APR ÷ 12; balance × (1 + r)^months'],
      ['Expected loss', 'PD × EAD × LGD'],
      ['Conversion', 'step out ÷ step in; end-to-end = product of the steps'],
    ],
  },
  {
    title: 'Stats',
    rows: [
      ['Weighted average rate', 'total successes ÷ total attempts, never the average of rates'],
      ['Median', 'middle sorted value; average of the two middles when even'],
      ['Mean vs median', 'right-skewed data (spend, income): mean > median'],
      ['z-score', '(x − mean) ÷ sd'],
      ['P(A | B)', 'turn it into counts out of 10,000 and divide'],
      ['Expected value', 'Σ value × probability'],
    ],
  },
  {
    title: 'SQL',
    rows: [
      ['Order of evaluation', 'FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'],
      ['Rows vs groups', 'WHERE filters rows; HAVING filters aggregates'],
      ['NULLs', 'COUNT(col), SUM, AVG skip NULL; = NULL is never true, use IS NULL'],
      ['Anti-join', 'LEFT JOIN … WHERE right.id IS NULL, or NOT EXISTS'],
      ['Top N per group', 'ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC) = 1'],
      ['Running total / previous row', 'SUM(x) OVER (PARTITION BY g ORDER BY t); LAG(x) OVER (…)'],
      ['Integer division', 'multiply by 100.0 or CAST before dividing'],
    ],
  },
  {
    title: 'pandas',
    rows: [
      ['Filter', "df[(df.a > 1) & (df.b == 'x')]; ~ for not; .isin([...])"],
      ['Group', "df.groupby('g')['x'].agg(['sum', 'mean', 'count'])"],
      ['Per-row group value', "df.groupby('g')['x'].transform('sum')"],
      ['Join', "a.merge(b, on='id', how='left'); indicator=True to see matches"],
      ['Previous row', "df.groupby('g')['x'].shift() / .pct_change() after sort_values"],
      ['Counts', 'value_counts(normalize=True) drops NaN unless dropna=False'],
      ['Pivot', "df.pivot_table(index='a', columns='b', values='x', aggfunc='sum')"],
    ],
  },
];
