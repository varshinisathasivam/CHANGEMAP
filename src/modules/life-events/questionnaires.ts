import { LifeEventId, QuestionnaireAnswers, QuestionnaireQuestion } from '@/types';

export const QUESTIONNAIRES: Record<LifeEventId, QuestionnaireQuestion[]> = {
  'mobile-number-change': [
    {
      id: 'has_banking',
      step: 1,
      stepTitle: 'Financial Services',
      prompt: 'Do you have banking accounts linked to your current number?',
      helperText: 'We only ask about account categories — never account numbers, PINs, or OTPs.',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, one or more bank accounts', description: 'Alerts, statements, and mobile verification' },
        { value: 'no', label: 'No bank accounts linked' },
      ],
    },
    {
      id: 'banking_count',
      step: 1,
      stepTitle: 'Financial Services',
      prompt: 'How many banks do you need to update?',
      type: 'select',
      required: true,
      condition: { questionId: 'has_banking', equals: 'yes' },
      options: [
        { value: '1', label: '1 primary bank' },
        { value: '2-3', label: '2–3 banks' },
        { value: '4+', label: '4 or more banks' },
      ],
    },
    {
      id: 'has_upi',
      step: 2,
      stepTitle: 'Payments & Identity',
      prompt: 'Do you use UPI or instant payment apps linked to this number?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, I use UPI / mobile payment apps' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_govt_id',
      step: 2,
      stepTitle: 'Payments & Identity',
      prompt: 'Do you use government or identity-related services linked to this number?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, identity / tax / citizen portals' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_email_social',
      step: 3,
      stepTitle: 'Accounts & Subscriptions',
      prompt: 'Which digital accounts use this number for recovery or alerts?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'email', label: 'Primary email accounts' },
        { value: 'social', label: 'Social media & messaging apps' },
        { value: 'cloud', label: 'Cloud storage & device accounts' },
        { value: 'work', label: 'Work / school login portals' },
      ],
    },
    {
      id: 'has_subscriptions',
      step: 3,
      stepTitle: 'Accounts & Subscriptions',
      prompt: 'Do you have important subscriptions or utility alerts linked to this number?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, recurring services or deliveries' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'keep_old_active',
      step: 4,
      stepTitle: 'Transition Window',
      prompt: 'Can you keep your old SIM / number active during the transition?',
      helperText: 'Keeping both active helps you safely verify account updates without losing access.',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, for at least 30 days' },
        { value: 'limited', label: 'Only for a few days' },
        { value: 'no', label: 'No, it is already deactivated' },
      ],
    },
  ],

  'address-change': [
    {
      id: 'moving_residential',
      step: 1,
      stepTitle: 'Housing Details',
      prompt: 'Are you moving to a new residential address?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, permanent or long-term move' },
        { value: 'temporary', label: 'Temporary relocation' },
      ],
    },
    {
      id: 'housing_type',
      step: 1,
      stepTitle: 'Housing Details',
      prompt: 'What type of housing arrangement is your new address?',
      type: 'select',
      required: true,
      options: [
        { value: 'rented', label: 'Rented apartment or house' },
        { value: 'owned', label: 'Owned property' },
        { value: 'family', label: 'Family or shared home' },
      ],
    },
    {
      id: 'has_govt_docs',
      step: 2,
      stepTitle: 'Documents & Banking',
      prompt: 'Do you have government documents requiring an address update?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes (national ID, driver’s licence, etc.)' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_banks',
      step: 2,
      stepTitle: 'Documents & Banking',
      prompt: 'Do you have bank accounts with your current address?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_utilities',
      step: 3,
      stepTitle: 'Utilities & Policies',
      prompt: 'Do you have utility services to transfer, close, or start?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes (electricity, internet, gas, water)' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_insurance_subs',
      step: 3,
      stepTitle: 'Utilities & Policies',
      prompt: 'Do you have insurance policies or subscriptions linked to your address?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'health_insurance', label: 'Health / home / vehicle insurance' },
        { value: 'deliveries', label: 'Shopping & grocery deliveries' },
        { value: 'employer', label: 'Employer HR & payroll address' },
      ],
    },
  ],

  'marriage-name-change': [
    {
      id: 'changing_legal_name',
      step: 1,
      stepTitle: 'Legal Name Scope',
      prompt: 'Are you planning to change your legal name?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, updating my legal name' },
        { value: 'undecided', label: 'Still deciding / keeping current name' },
        { value: 'no', label: 'No legal name change planned' },
      ],
    },
    {
      id: 'has_id_docs',
      step: 1,
      stepTitle: 'Legal Name Scope',
      prompt: 'Do you have identity documents requiring updates?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes (ID card, passport, licence)' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_banks',
      step: 2,
      stepTitle: 'Financial & Work',
      prompt: 'Do you have bank accounts or financial profiles to update?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_employment',
      step: 2,
      stepTitle: 'Financial & Work',
      prompt: 'Do you have employment records or work email requiring updates?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_insurance',
      step: 3,
      stepTitle: 'Policies & Nominees',
      prompt: 'Do you have insurance policies or nominee details to review?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'update_areas',
      step: 3,
      stepTitle: 'Policies & Nominees',
      prompt: 'Which additional profiles should be included in your checklist?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'tax_records', label: 'Tax & government filings' },
        { value: 'travel', label: 'Airline / loyalty / travel profiles' },
        { value: 'emergency_contacts', label: 'Emergency contact records' },
      ],
    },
  ],

  'job-change': [
    {
      id: 'leaving_current',
      step: 1,
      stepTitle: 'Transition Status',
      prompt: 'Are you leaving your current employer?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, currently serving or planning notice' },
        { value: 'already_left', label: 'Already completed my last day' },
        { value: 'no', label: 'No, internal role transfer' },
      ],
    },
    {
      id: 'joining_new',
      step: 1,
      stepTitle: 'Transition Status',
      prompt: 'Are you joining a new organisation?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, with a confirmed start date' },
        { value: 'freelance', label: 'Moving to independent / freelance work' },
        { value: 'break', label: 'Taking a career break' },
      ],
    },
    {
      id: 'has_benefits',
      step: 2,
      stepTitle: 'Benefits & Savings',
      prompt: 'Do you have employee benefits to review (health cover, allowances, devices)?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_retirement',
      step: 2,
      stepTitle: 'Benefits & Savings',
      prompt: 'Do you have retirement or provident savings accounts to transfer or review?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'update_records',
      step: 3,
      stepTitle: 'Professional Records',
      prompt: 'Which professional records need updating?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'resume_linkedin', label: 'CV & professional network profile' },
        { value: 'salary_bank', label: 'Salary account details for payroll' },
        { value: 'personal_accounts', label: 'Accounts registered with work email' },
      ],
    },
  ],

  'moving-city': [
    {
      id: 'permanent_move',
      step: 1,
      stepTitle: 'Move Overview',
      prompt: 'Are you moving permanently to the new city?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, long-term relocation' },
        { value: 'temporary', label: 'Temporary stay (under 1 year)' },
      ],
    },
    {
      id: 'has_housing',
      step: 1,
      stepTitle: 'Move Overview',
      prompt: 'Do you have rental, lease, or housing handover responsibilities?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, ending or starting a lease' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_utilities',
      step: 2,
      stepTitle: 'Utilities & Local Setup',
      prompt: 'Do you need to review local utility and internet services?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_work_study',
      step: 2,
      stepTitle: 'Utilities & Local Setup',
      prompt: 'Do you have employment or educational responsibilities affected by the move?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_address_records',
      step: 3,
      stepTitle: 'Records & Logistics',
      prompt: 'Do you need to update address-related records across banks and IDs?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'move_extras',
      step: 3,
      stepTitle: 'Records & Logistics',
      prompt: 'Which extra logistics apply to your move?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'movers', label: 'Booking packers & movers' },
        { value: 'vehicle', label: 'Transporting a personal vehicle' },
        { value: 'healthcare', label: 'Finding local clinic / pharmacy' },
      ],
    },
  ],

  'starting-family': [
    {
      id: 'admin_responsibilities',
      step: 1,
      stepTitle: 'Family Planning Scope',
      prompt: 'Do you have new family-related administrative responsibilities to plan for?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, registrations and care planning' },
        { value: 'early', label: 'Still in early preparation stage' },
      ],
    },
    {
      id: 'review_insurance',
      step: 2,
      stepTitle: 'Protection & Coverage',
      prompt: 'Do you need to review health or life insurance arrangements?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, adding dependents or reviewing cover' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'household_docs',
      step: 2,
      stepTitle: 'Protection & Coverage',
      prompt: 'Are there household or official documentation updates to consider?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes (birth certificate, nominees, ID)' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'existing_services',
      step: 3,
      stepTitle: 'Household Services',
      prompt: 'Which existing household or work arrangements need updating?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'leave_plan', label: 'Parental leave notification with employer' },
        { value: 'budget', label: 'Monthly budget & emergency reserve review' },
        { value: 'contacts', label: 'Emergency contact & healthcare provider list' },
      ],
    },
  ],

  'new-phone-device': [
    {
      id: 'replacing_primary',
      step: 1,
      stepTitle: 'Device Scope',
      prompt: 'Are you replacing your primary everyday phone?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, replacing my main device' },
        { value: 'secondary', label: 'Adding a secondary device' },
      ],
    },
    {
      id: 'has_banking_apps',
      step: 1,
      stepTitle: 'Device Scope',
      prompt: 'Do you use banking or payment applications on your phone?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_auth_apps',
      step: 2,
      stepTitle: 'Security & Recovery',
      prompt: 'Do you use two-factor authentication apps (TOTP / authenticator)?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, authenticator apps protect key accounts' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'review_recovery',
      step: 2,
      stepTitle: 'Security & Recovery',
      prompt: 'Do you need to review important account recovery settings?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'transfer_data',
      step: 3,
      stepTitle: 'Data Migration',
      prompt: 'Which data categories do you need to transfer before wiping your old phone?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'photos_files', label: 'Photos, videos & local files' },
        { value: 'contacts_chats', label: 'Contacts & messaging chat backups' },
        { value: 'passkeys', label: 'Encrypted passwords & passkeys' },
      ],
    },
  ],

  'new-bank-account': [
    {
      id: 'opening_primary',
      step: 1,
      stepTitle: 'Account Purpose',
      prompt: 'Are you opening a new primary bank account?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes, this will be my main account' },
        { value: 'secondary', label: 'No, a secondary savings or goal account' },
      ],
    },
    {
      id: 'has_recurring',
      step: 1,
      stepTitle: 'Account Purpose',
      prompt: 'Do you have recurring bill payments or subscriptions to review?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'has_upi',
      step: 2,
      stepTitle: 'Payments & Income',
      prompt: 'Do you use UPI or linked mobile payment apps?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'update_income',
      step: 2,
      stepTitle: 'Payments & Income',
      prompt: 'Do you have salary, income, or savings transfers to move to this account?',
      type: 'radio',
      required: true,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'review_links',
      step: 3,
      stepTitle: 'Account Links',
      prompt: 'Which financial links do you want to review?',
      type: 'checkbox',
      required: false,
      options: [
        { value: 'investments', label: 'Mutual funds / brokerage payout links' },
        { value: 'close_old', label: 'Plan to close an older unused account' },
        { value: 'emergency', label: 'Move emergency reserve balance' },
      ],
    },
  ],
};

export function isQuestionVisible(
  question: QuestionnaireQuestion,
  answers: QuestionnaireAnswers
): boolean {
  if (!question.condition) return true;
  const answer = answers[question.condition.questionId];
  if (answer === undefined) return false;

  if (question.condition.equals !== undefined) {
    if (Array.isArray(question.condition.equals)) {
      return typeof answer === 'string' && question.condition.equals.includes(answer);
    }
    return answer === question.condition.equals;
  }

  if (question.condition.includes !== undefined) {
    return Array.isArray(answer) && answer.includes(question.condition.includes);
  }

  return true;
}

export function getVisibleQuestions(
  eventId: LifeEventId,
  answers: QuestionnaireAnswers
): QuestionnaireQuestion[] {
  return (QUESTIONNAIRES[eventId] ?? []).filter((q) => isQuestionVisible(q, answers));
}

export function getQuestionnaireSteps(
  eventId: LifeEventId,
  answers: QuestionnaireAnswers
): Array<{ step: number; title: string; questions: QuestionnaireQuestion[] }> {
  const visible = getVisibleQuestions(eventId, answers);
  const map = new Map<number, { step: number; title: string; questions: QuestionnaireQuestion[] }>();
  for (const q of visible) {
    const existing = map.get(q.step);
    if (existing) {
      existing.questions.push(q);
    } else {
      map.set(q.step, { step: q.step, title: q.stepTitle, questions: [q] });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.step - b.step);
}
