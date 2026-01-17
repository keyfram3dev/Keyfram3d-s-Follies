
import { ScenarioStep, StepType, ScenarioMode, StateLaw } from '../types';

export const PHILOSOPHY_QUOTES = [
  { text: "You have power over your mind - not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius" },
  { text: "It's not what happens to you, but how you react to it that matters.", author: "Epictetus" },
  { text: "We suffer more often in imagination than in reality.", author: "Seneca" },
  { text: "Between stimulus and response there is a space. In that space is our power to choose our response.", author: "Viktor Frankl" },
  { text: "He who has a why to live can bear almost any how.", author: "Friedrich Nietzsche" }
];

export const RECORDING_COURT_CASES = [
  {
    case: "Glik v. Cunniffe (1st Cir. 2011)",
    ruling: "The First Amendment protects the right to record police officers in public places.",
    summary: "Established that the right to film is clearly established and essential to the freedom of the press and public discussion.",
    url: "https://www.aclu.org/cases/glik-v-cunniffe"
  },
  {
    case: "Turner v. Driver (5th Cir. 2017)",
    ruling: "First Amendment right to record police subject to reasonable time, place, and manner restrictions.",
    summary: "Confirmed that recording the police at a safe distance is a protected activity that 'promotes the First Amendment values of exposing government misconduct.'",
    url: "https://www.courtlistener.com/opinion/4381831/phillip-turner-v-officer-driver/"
  },
  {
    case: "Fields v. City of Philadelphia (3rd Cir. 2017)",
    ruling: "Recording police is a protected activity even without a 'challenging' or 'critical' intent.",
    summary: "The court ruled that the act of recording itself is a form of expression protected by the Constitution.",
    url: "https://www.aclu-pa.org/en/cases/fields-v-philadelphia"
  },
  {
    case: "Smith v. City of Cumming (11th Cir. 2000)",
    ruling: "The First Amendment protects the right to gather information about what public officials do on public property.",
    summary: "Explicitly recognized the right to photograph or videotape police conduct.",
    url: "https://caselaw.findlaw.com/court/us-11th-circuit/1233045.html"
  },
  {
    case: "Fordyce v. City of Seattle (9th Cir. 1995)",
    ruling: "Recognized a First Amendment right to film matters of public interest.",
    summary: "One of the earliest cases protecting citizens who record police performance of duties in public.",
    url: "https://caselaw.findlaw.com/court/us-9th-circuit/1242314.html"
  }
];

export const RIGHT_TO_FOLLOW_INFO = {
  title: "Your Right to Follow ICE",
  summary: "You have a constitutionally protected right to observe and document law enforcement officers performing their duties in public spaces. This activity, often called 'Legal Observation,' is essential for government accountability.",
  dos: [
    { title: "Maintain Distance", text: "Stay at least 15-20 feet away. If agents tell you to back up, comply even if you think you are already far enough, then continue to document." },
    { title: "Work in Pairs", text: "Always have a partner. One person records while the other monitors surroundings for safety and potential secondary teams." },
    { title: "Narrate Objectively", text: "State facts: 'I am at 24th and Mission. I see three agents in green vests. They are speaking to a man in a red shirt.' Avoid inflammatory language." },
    { title: "Keep Hands Visible", text: "Ensure your hands and your recording device are always clearly visible to agents." }
  ],
  donts: [
    { title: "No Physical Interference", text: "Do not stand in the way of agents, vehicles, or paths of movement. Physical interference is a crime (Obstruction)." },
    { title: "Don't Touch Anything", text: "Never touch agents, their vehicles, or their equipment. This can be interpreted as assault or attempted theft." },
    { title: "Don't Incite", text: "Avoid shouting at agents or bystanders. Your role is as a witness, not a combatant." },
    { title: "Don't Run", text: "Sudden movements or running can trigger a chase or use-of-force response. Move calmly and deliberately." }
  ],
  bestPractices: [
    "Use live-streaming apps so footage is preserved even if your phone is seized.",
    "Wear identifiable clothing (like a 'Legal Observer' vest) if you are part of an organized group.",
    "Document the names, badge numbers, and vehicle license plates clearly.",
    "If agents ask for ID, you generally do not have to provide it unless you are being detained based on reasonable suspicion of a crime."
  ]
};

export const WHISTLE_SIGNALS = [
  {
    pattern: "• (One Short)",
    title: "Alert / Attention",
    meaning: "Eyes here. A neighbor is signaling that something requires immediate attention. Look for the source of the signal.",
    action: "Observe from a distance. Prepare to document if needed."
  },
  {
    pattern: "• • (Two Short)",
    title: "Support Requested",
    meaning: "Gathering signal. A neighbor needs support or witnesses. This signals for the community to congregate nearby while maintaining safe legal distance.",
    action: "Move toward the signal safely. Bring your recording device."
  },
  {
    pattern: "• • • (Three Short)",
    title: "ICE Confirmed / Emergency",
    meaning: "Active encounter in progress. This is a critical distress signal indicating an immediate threat to the community.",
    action: "Activate legal support networks. Ensure children and vulnerable neighbors are sheltered."
  },
  {
    pattern: "——— (One Long)",
    title: "Danger / Shelter",
    meaning: "High risk. Stay inside. This signal is used when it is no longer safe to be on the street or when a sweep is underway.",
    action: "Remain indoors. Secure your door. Do not open for anyone without a judicial warrant."
  }
];

export const DE_ESCALATION_TECHNIQUES = [
  {
    title: "External Calm",
    desc: "Keep your voice low, steady, and monotone. High-pitched or loud voices can trigger an agent's 'threat' response.",
    action: "Speak as if you are in a library."
  },
  {
    title: "Visual Transparency",
    desc: "Always keep your hands where they can be seen. Avoid putting them in pockets or making sudden movements toward bags or waistbands.",
    action: "Hands open and visible at chest height or at your sides."
  },
  {
    title: "Mental Reframing",
    desc: "The agent is part of a system, not your personal enemy. Your goal is legal protection, not winning a debate.",
    action: "Do not argue law on the street. Assert your rights and save the argument for court."
  },
  {
    title: "Non-Threatening Posture",
    desc: "Stand at a slight angle rather than chest-to-chest. This is perceived as less confrontational by law enforcement.",
    action: "Maintain a respectful 5-10 foot distance if possible."
  },
  {
    title: "The 'Yes, And' Technique",
    desc: "Acknowledge their presence without yielding your rights.",
    action: "Say: 'I understand you are doing your job, and I am choosing to exercise my right to remain silent.'"
  }
];

export const LEGAL_DETAILS = {
  amendments: [
    {
      id: '4th',
      title: '4th Amendment',
      short: 'Unreasonable Search & Seizure',
      long: 'Protects your person, house, papers, and effects from unreasonable searches and seizures.',
      details: [
        {
          subtitle: 'Judicial Warrant (Required for Entry)',
          content: 'A document signed by a judge or a court. It must state your specific address and the names of people to be arrested or areas to be searched. ICE agents CANNOT enter your home without this unless you give consent.',
          examples: [
            { text: 'ILRC: Judicial Warrant Guide', url: 'https://www.ilrc.org/resources/ice-warrants-backgrounder' },
            { text: 'U.S. Courts: Types of Criminal Cases', url: 'https://www.uscourts.gov/about-federal-courts/types-cases/criminal-cases' }
          ]
        },
        {
          subtitle: 'Administrative Warrant (NOT for Entry)',
          content: 'Documents like Form I-200 or I-205 are signed by ICE officials, not judges. These do NOT grant legal authority for agents to enter your home or private property without your voluntary consent.',
          examples: [
            { text: 'Official ICE: Identify an ICE Warrant', url: 'https://www.ice.gov/identify-ice-warrant' },
            { text: 'ACLU: Rights at Your Door', url: 'https://www.aclu.org/know-your-rights/immigrants-rights#immigrants-rights-if-ice-agents-come-to-your-door' }
          ]
        }
      ],
      resources: [
        { label: 'ACLU: Know Your Rights', url: 'https://www.aclu.org/know-your-rights/immigrants-rights/' },
        { label: 'Constitutional Rights Foundation', url: 'https://www.crf-usa.org/' }
      ]
    },
    {
      id: '5th',
      title: '5th Amendment',
      short: 'Right to Remain Silent',
      long: 'No person shall be compelled in any criminal case to be a witness against himself.',
      details: [
        {
          subtitle: 'Exercise Your Right',
          content: 'You do not have to answer questions about where you were born, whether you are a U.S. citizen, or how you entered the country. Say clearly: "I am exercising my right to remain silent and will not answer questions without a lawyer."',
          examples: [
            { text: 'Oyez: Miranda v. Arizona', url: 'https://www.oyez.org/cases/1965/759' }
          ]
        },
        {
          subtitle: 'Do Not Sign Anything',
          content: 'Law enforcement may ask you to sign documents that waive your rights or agree to voluntary departure. NEVER sign anything without your lawyer reviewing it first. Signing can have permanent consequences for your legal status.',
          examples: [
            { text: 'DOJ: Immigration Court Manual', url: 'https://www.justice.gov/eoir/reference-materials/ic' }
          ]
        }
      ],
      resources: [
        { label: 'NILC: Community Resources', url: 'https://www.nilc.org/get-involved/community-education-resources/know-your-rights/' }
      ]
    },
    {
      id: '1st',
      title: '1st Amendment',
      short: 'Right to Record',
      long: 'Freedom of speech and of the press, which includes the right to document law enforcement activity.',
      details: [
        {
          subtitle: 'Recording in Public',
          content: 'You have a constitutional right to record law enforcement officers performing their duties in public spaces. This has been upheld by multiple federal appeals courts.',
          examples: [
            { text: 'ACLU: Case of Glik v. Cunniffe', url: 'https://www.aclu.org/cases/glik-v-cunniffe' },
            { text: 'CourtListener: Turner v. Driver', url: 'https://www.courtlistener.com/opinion/4381831/phillip-turner-v-officer-driver/' }
          ]
        },
        {
          subtitle: 'Scope of Rights',
          content: 'The right is not absolute; it must not interfere with legitimate law enforcement operations. Maintain a safe distance (10-15 feet), do not block their path, and keep your hands visible.',
          examples: [
            { text: 'LII: Time, Place, and Manner', url: 'https://www.law.cornell.edu/wex/time_place_and_manner_restrictions' }
          ]
        }
      ],
      resources: [
        { label: 'EFF: Your Right to Record', url: 'https://www.eff.org/deeplinks/2020/06/your-right-record-police' }
      ]
    }
  ]
};

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", 
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", 
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", 
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", 
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", 
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", 
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", 
  "Wisconsin", "Wyoming"
];

// Simplified logic for state recording laws based on common classifications
const getGenericStateLaw = (stateName: string): StateLaw => {
  const allPartyConsentStates = [
    "California", "Connecticut", "Florida", "Illinois", "Maryland", 
    "Massachusetts", "Michigan", "Montana", "New Hampshire", "Pennsylvania", "Washington"
  ];

  const isAllParty = allPartyConsentStates.includes(stateName);

  return {
    consentType: isAllParty ? 'Two-Party (All-Party) Consent' : 'One-Party Consent',
    publicRecording: [
      '✓ You CAN record ICE in public spaces (1st Amendment protection)',
      '✓ Maintain a safe distance (10-15 feet) to avoid "interference"',
      '✓ Ensure the device is visible to the agent',
    ],
    conversationRules: [
      isAllParty 
        ? '✗ Audio recording private conversations requires all-party consent' 
        : '✓ You can record conversations you are part of',
      '✓ Recording in public where no expectation of privacy exists is protected',
    ],
    specialNotes: isAllParty 
      ? 'Be cautious: In this state, recording private audio without consent from everyone can be illegal. In public, however, law enforcement has no expectation of privacy.' 
      : 'This state follows federal one-party consent standards. You can record your own interactions without asking permission.',
    laws: [isAllParty ? 'State Wiretap/Eavesdropping Statute' : 'Federal One-Party standard applies']
  };
};

export const STATE_LAWS: Record<string, StateLaw> = US_STATES.reduce((acc, state) => {
  acc[state] = getGenericStateLaw(state);
  return acc;
}, {} as Record<string, StateLaw>);

// Overwrite some with specific detail
STATE_LAWS['California'] = {
  consentType: 'Two-Party Consent (with Exceptions)',
  publicRecording: [
    '✓ You CAN record ICE in public spaces',
    '✓ California AB 748 protects filming police',
    '✓ Keep device visible for maximum protection',
  ],
  conversationRules: [
    '✓ Can record conversations you are part of if they involve public duties',
    '✗ Cannot secretly record private conversations you are NOT part of',
  ],
  specialNotes: 'Strong First Amendment protections. Officers in public have no expectation of privacy. CA Penal Code 148(g) prevents officers from seizing cameras without a warrant.',
  laws: ['CA Penal Code § 632', 'AB 748', 'PC 148(g)']
};

STATE_LAWS['Texas'] = {
  consentType: 'One-Party Consent',
  publicRecording: [
    '✓ You CAN record ICE in public',
    '✓ Maintain safe distance (10-15ft)',
    '✓ Fifth Circuit (Turner v. Driver) strongly upholds recording',
  ],
  conversationRules: [
    '✓ Can record if you are a participant',
  ],
  specialNotes: 'Texas allows recording provided you do not physically interfere. Agents may claim "interference with public duties" if you are too close.',
  laws: ['TX Penal Code § 16.02', 'TX Penal Code § 38.15']
};

STATE_LAWS['New York'] = {
  consentType: 'One-Party Consent',
  publicRecording: [
    '✓ Explicit right to record law enforcement (Right to Record Act)',
    '✓ Officers must not hide their faces or badge numbers',
  ],
  conversationRules: [
    '✓ One-party state for audio recording',
  ],
  specialNotes: 'NY codified the right to record in 2020. Retaliation for recording is explicitly illegal.',
  laws: ['NY Civ. Rights Law § 79-p', 'NY Penal Law § 250']
};

export const DOOR_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'ICE at Your Door',
    question: 'Are agents at your door RIGHT NOW?',
    choices: [
      { text: '⚠️ YES - They\'re here now', next: 'emergency-breathe', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - I\'m preparing', next: 'study-intro', mode: ScenarioMode.STUDY }
    ]
  },
  'emergency-breathe': {
    id: 'emergency-breathe',
    type: StepType.ACTION,
    title: '🫁 BREATHE FIRST',
    body: 'Take 2-3 slow, deep breaths right now. Panic is the enemy of wisdom.',
    next: 'emergency-dont-open'
  },
  'emergency-dont-open': {
    id: 'emergency-dont-open',
    type: StepType.INSTRUCTION,
    title: 'DO NOT OPEN THE DOOR',
    body: 'Keep the door closed. You can speak through the door or window. Opening the door can be seen as "consent" for them to enter.',
    emphasis: 'critical',
    next: 'emergency-identify'
  },
  'emergency-identify': {
    id: 'emergency-identify',
    type: StepType.SCRIPT,
    title: 'Identify Them',
    script: 'Who are you? Please show me your identification through the window or slide it under the door.',
    next: 'emergency-warrant-request'
  },
  'emergency-warrant-request': {
    id: 'emergency-warrant-request',
    type: StepType.SCRIPT,
    title: 'Ask for Warrant',
    script: 'Do you have a warrant? If so, please slide it under the door so I can inspect it.',
    next: 'emergency-warrant-check'
  },
  'emergency-warrant-check': {
    id: 'emergency-warrant-check',
    type: StepType.CHOICE,
    title: 'Inspect the Warrant',
    question: 'Look at the document. Is it a "Judicial Warrant" signed by a Judge or a Court?',
    choices: [
      { text: 'Yes, signed by a Judge', next: 'emergency-judicial-warrant' },
      { text: 'No / It\'s from "DHS" or "ICE"', next: 'emergency-refuse-entry' },
      { text: 'I can\'t tell', next: 'emergency-warrant-help' }
    ]
  },
  'emergency-refuse-entry': {
    id: 'emergency-refuse-entry',
    type: StepType.SCRIPT,
    title: 'Refuse Entry',
    script: 'I do not consent to your entry. This is not a judicial warrant signed by a judge. I will not open the door.',
    next: 'emergency-silence'
  },
  'emergency-silence': {
    id: 'emergency-silence',
    type: StepType.SCRIPT,
    title: 'Exercise Silence',
    script: 'I am exercising my right to remain silent. I will not answer any questions. I want to speak with my lawyer.',
    next: 'scenario-complete'
  },
  'emergency-judicial-warrant': {
    id: 'emergency-judicial-warrant',
    type: StepType.INSTRUCTION,
    title: 'Judicial Warrant Found',
    body: 'If it is a valid judicial warrant, you may be legally required to let them in. However, you still have the right to remain silent.',
    emphasis: 'warning',
    next: 'emergency-silence'
  },
  'emergency-warrant-help': {
    id: 'emergency-warrant-help',
    type: StepType.INSTRUCTION,
    title: 'Warrant Guide',
    body: 'An administrative warrant (signed by an ICE official) does NOT give them the right to enter your home without your consent. Only a warrant signed by a JUDGE does.',
    next: 'emergency-warrant-check'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Scenario Complete',
    body: 'You have asserted your rights. Continue to remain silent and do not sign anything without a lawyer present.',
  },
  'study-intro': {
    id: 'study-intro',
    type: StepType.INSTRUCTION,
    title: 'Study Mode',
    body: 'Preparing ahead is the best defense. Let\'s walk through the proper sequence for a home encounter.',
    next: 'emergency-dont-open'
  }
};

export const STREET_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'Stopped in Public',
    question: 'Are you being stopped by an agent right now?',
    choices: [
      { text: '⚠️ YES - It\'s happening now', next: 'breathe', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - I\'m studying', next: 'breathe', mode: ScenarioMode.STUDY }
    ]
  },
  'breathe': {
    id: 'breathe',
    type: StepType.ACTION,
    title: '🫁 Center Yourself',
    body: 'Breathe. Keep hands visible. Do not run.',
    next: 'ask-free'
  },
  'ask-free': {
    id: 'ask-free',
    type: StepType.SCRIPT,
    title: 'Am I Free to Leave?',
    script: 'Am I free to go? If you say yes, I will leave now.',
    next: 'check-response'
  },
  'check-response': {
    id: 'check-response',
    type: StepType.CHOICE,
    title: 'Agent Response',
    question: 'What did the agent say?',
    choices: [
      { text: '"Yes" or Silence', next: 'leave-calmly' },
      { text: '"No" or "Stay here"', next: 'remain-silent' }
    ]
  },
  'leave-calmly': {
    id: 'leave-calmly',
    type: StepType.INSTRUCTION,
    title: 'Walk Away',
    body: 'If you are free to go, walk away calmly. Do not run.',
    next: 'scenario-complete'
  },
  'remain-silent': {
    id: 'remain-silent',
    type: StepType.SCRIPT,
    title: 'Assert Silence',
    script: 'I am exercising my right to remain silent. I will not answer any questions.',
    next: 'scenario-complete'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Encouter Concluded',
    body: 'You have asserted your rights. Document the incident when you are safe.',
  }
};

export const TRAFFIC_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'Traffic Stop by ICE',
    question: 'Are you being pulled over by agents right now?',
    choices: [
      { text: '⚠️ YES - Pulled over now', next: 'breathe', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - Just practicing', next: 'breathe', mode: ScenarioMode.STUDY }
    ]
  },
  'breathe': {
    id: 'breathe',
    type: StepType.ACTION,
    title: '🫁 Stay Calm',
    body: 'Slowly pull over to a safe area. Turn off the engine. Keep your hands on the steering wheel.',
    next: 'id-request'
  },
  'id-request': {
    id: 'id-request',
    type: StepType.INSTRUCTION,
    title: 'Provide Documents',
    body: 'If asked for a driver\'s license and registration, you must provide them. However, you do NOT have to answer any other questions.',
    next: 'assert-rights'
  },
  'assert-rights': {
    id: 'assert-rights',
    type: StepType.SCRIPT,
    title: 'Assert Silence',
    script: 'I am exercising my right to remain silent. I will not answer questions about my citizenship or status.',
    next: 'search-request'
  },
  'search-request': {
    id: 'search-request',
    type: StepType.CHOICE,
    title: 'Search Consent',
    question: 'Is the agent asking to search your vehicle?',
    choices: [
      { text: 'Yes, they are asking', next: 'refuse-search' },
      { text: 'No / Other', next: 'ask-free' }
    ]
  },
  'refuse-search': {
    id: 'refuse-search',
    type: StepType.SCRIPT,
    title: 'Refuse Consent',
    script: 'I do not consent to a search of this vehicle.',
    next: 'ask-free'
  },
  'ask-free': {
    id: 'ask-free',
    type: StepType.SCRIPT,
    title: 'Am I Free to Go?',
    script: 'Am I free to go? If not, why am I being detained?',
    next: 'scenario-complete'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Stop Concluded',
    body: 'You have handled the traffic stop while asserting your constitutional rights.',
  }
};

export const WORKPLACE_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'ICE at the Workplace',
    question: 'Has ICE entered your place of work?',
    choices: [
      { text: '⚠️ YES - They are here', next: 'breathe', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - Preparation', next: 'breathe', mode: ScenarioMode.STUDY }
    ]
  },
  'breathe': {
    id: 'breathe',
    type: StepType.ACTION,
    title: '🫁 Do Not Run',
    body: 'Stay calm. Do not run or hide. This can be used as "probable cause" for arrest.',
    next: 'rights-reminder'
  },
  'rights-reminder': {
    id: 'rights-reminder',
    type: StepType.INSTRUCTION,
    title: 'Know the Bounds',
    body: 'ICE cannot enter "non-public" areas of a workplace (like breakrooms or factory floors) without a judicial warrant or the employer\'s explicit consent.',
    next: 'assert-silence'
  },
  'assert-silence': {
    id: 'assert-silence',
    type: StepType.SCRIPT,
    title: 'The Golden Rule',
    script: 'I am exercising my right to remain silent. I will not answer any questions without my attorney.',
    next: 'ask-free'
  },
  'ask-free': {
    id: 'ask-free',
    type: StepType.SCRIPT,
    title: 'Am I Detained?',
    script: 'Am I free to go? If I am not being detained, I am going back to my work / leaving now.',
    next: 'scenario-complete'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Rights Asserted',
    body: 'Remain calm and continue to exercise your silence regardless of what happens next.',
  }
};

export const PROTEST_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'Protesting Rights',
    question: 'Are you at a protest or preparing for one?',
    choices: [
      { text: '⚠️ YES - At a protest now', next: 'protest-summary', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - Learning best practices', next: 'protest-summary', mode: ScenarioMode.STUDY }
    ]
  },
  'protest-summary': {
    id: 'protest-summary',
    type: StepType.INSTRUCTION,
    title: 'Protest Best Practices',
    body: 'Your 1st Amendment right to peaceful assembly is strongest in traditional public forums: streets, sidewalks, and parks.',
    next: 'can-do'
  },
  'can-do': {
    id: 'can-do',
    type: StepType.INSTRUCTION,
    title: 'What You CAN Do',
    body: '✓ Record law enforcement from a safe distance.\n✓ Hold signs and distribute literature.\n✓ Chant and sing on public sidewalks.\n✓ Move freely in public areas.',
    next: 'protest-recording'
  },
  'protest-recording': {
    id: 'protest-recording',
    type: StepType.INSTRUCTION,
    title: 'Recording Law Enforcement',
    body: 'Constitutional cases like Glik v. Cunniffe and Turner v. Driver protect your right to film agents in public. \n\nBest Practices:\n1. Maintain 15-20ft distance.\n2. Keep your hands and device visible.\n3. Do not physically obstruct or interfere with agent duties.',
    next: 'cant-do'
  },
  'cant-do': {
    id: 'cant-do',
    type: StepType.INSTRUCTION,
    title: 'What You CANNOT Do',
    body: '✗ Block building entrances or fire exits.\n✗ Incite immediate violence.\n✗ Interfere with lawful police/agent actions.\n✗ Trespass on private property without permission.',
    emphasis: 'warning',
    next: 'police-interaction'
  },
  'police-interaction': {
    id: 'police-interaction',
    type: StepType.CHOICE,
    title: 'Interaction at Protest',
    question: 'Is an agent/officer speaking to you or ordering dispersal?',
    choices: [
      { text: 'They are speaking to me', next: 'assert-silence' },
      { text: 'They ordered dispersal', next: 'dispersal-guide' }
    ]
  },
  'assert-silence': {
    id: 'assert-silence',
    type: StepType.SCRIPT,
    title: 'Silence at Protests',
    script: 'I am choosing to remain silent. I will not answer questions about myself or others.',
    next: 'scenario-complete'
  },
  'dispersal-guide': {
    id: 'dispersal-guide',
    type: StepType.INSTRUCTION,
    title: 'Handling Dispersal',
    body: 'If a "lawful order to disperse" is given, you must comply to avoid arrest. Note if they have provided a clear exit path and enough time to leave.',
    emphasis: 'critical',
    next: 'scenario-complete'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Stay Safe',
    body: 'Documentation is your best tool. If you see an arrest, record it from a distance and note the time and location.',
  }
};

export const BORDER_SCENARIO: Record<string, ScenarioStep> = {
  'start': {
    id: 'start',
    type: StepType.CHOICE,
    title: 'Border Crossing / Checkpoint',
    question: 'Are you at a border crossing or internal checkpoint right now?',
    choices: [
      { text: '⚠️ YES - At the border now', next: 'emergency-breathe', mode: ScenarioMode.EMERGENCY },
      { text: '📚 NO - Learning my rights', next: 'study-intro', mode: ScenarioMode.STUDY }
    ]
  },
  'emergency-breathe': {
    id: 'emergency-breathe',
    type: StepType.ACTION,
    title: '🫁 Stay Focused',
    body: 'At the border, rights are more limited, but you still have dignity. Breathe. Keep hands visible.',
    next: 'border-authority-info'
  },
  'study-intro': {
    id: 'study-intro',
    type: StepType.INSTRUCTION,
    title: 'Border Rights Study',
    body: 'The government has broad authority at borders and within 100 miles of the coast/border. However, you are still protected from "outrageous" conduct.',
    next: 'border-authority-info'
  },
  'border-authority-info': {
    id: 'border-authority-info',
    type: StepType.INSTRUCTION,
    title: 'Agent Authority',
    body: 'Agents can generally ask about your citizenship and search your vehicle without a warrant at the border. You MUST provide valid travel documents if you are entering the country.',
    next: 'citizenship-question'
  },
  'citizenship-question': {
    id: 'citizenship-question',
    type: StepType.CHOICE,
    title: 'Questioning',
    question: 'Is the agent asking about your citizenship or status?',
    choices: [
      { text: 'Yes, they are asking', next: 'answer-truthfully' },
      { text: 'I want to remain silent', next: 'assert-silence' }
    ]
  },
  'answer-truthfully': {
    id: 'answer-truthfully',
    type: StepType.INSTRUCTION,
    title: 'Be Honest',
    body: 'Never lie to a federal agent. If you are a U.S. citizen, answering "Yes" usually concludes the encounter quickly.',
    next: 'search-request'
  },
  'assert-silence': {
    id: 'assert-silence',
    type: StepType.SCRIPT,
    title: 'Assert Silence',
    script: 'I am choosing to exercise my right to remain silent and will not answer questions about my citizenship.',
    next: 'search-request'
  },
  'search-request': {
    id: 'search-request',
    type: StepType.CHOICE,
    title: 'Search Request',
    question: 'Is the agent asking to search your bags, vehicle, or phone?',
    choices: [
      { text: 'They are requesting search', next: 'refuse-consent' },
      { text: 'They are performing a search anyway', next: 'document-protest' }
    ]
  },
  'refuse-consent': {
    id: 'refuse-consent',
    type: StepType.SCRIPT,
    title: 'Refuse Consent',
    script: 'I do not consent to this search. If you are performing it anyway, I am not physically resisting but I do not agree to it.',
    next: 'ask-free'
  },
  'document-protest': {
    id: 'document-protest',
    type: StepType.SCRIPT,
    title: 'Document Protest',
    script: 'I am not consenting to this search. Please note my objection.',
    next: 'ask-free'
  },
  'ask-free': {
    id: 'ask-free',
    type: StepType.SCRIPT,
    title: 'Am I Free to Go?',
    script: 'Am I free to leave now? If not, am I being detained?',
    next: 'scenario-complete'
  },
  'scenario-complete': {
    id: 'scenario-complete',
    type: StepType.SUMMARY,
    title: 'Encounter Logged',
    body: 'You have navigated the border encounter. Remember: lying to agents is a crime, but remaining silent is a right (though it may lead to longer delays).',
  }
};
