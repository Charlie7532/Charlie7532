import type { Field } from 'payload'

import { slugField } from '@/fields/slug'
import { CV_TEMPLATE_SELECT_OPTIONS } from '@/modules/cv-builder/interface/templates/templateConfig'

export const jobApplicationsFields: Field[] = [
  {
    name: 'cvGeneratorControls',
    type: 'ui',
    admin: {
      components: {
        Field: '@/modules/cv-builder/interface/components/CvGeneratorPanel#CvGeneratorPanel',
      },
    },
  },
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Job Intake',
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'parentCv',
                type: 'relationship',
                label: 'Base CV Used',
                relationTo: 'cvs',
                admin: {
                  width: '50%',
                  description: 'Leave empty to automatically use your Default CV.',
                },
              },
              {
                name: 'source',
                type: 'select',
                label: 'Input Source',
                defaultValue: 'manual',
                options: [
                  { label: 'Manual — Paste Description', value: 'manual' },
                  { label: 'LinkedIn — URL Import', value: 'linkedin_url' },
                  { label: 'Other Job Board URL', value: 'job_url' },
                  { label: 'Recruiter Message / Email', value: 'recruiter_message' },
                  { label: 'Other', value: 'other' },
                ],
                admin: { width: '50%' },
              },
            ],
          },
          {
            name: 'jobUrl',
            type: 'text',
            label: 'Job Posting URL',
            admin: {
              placeholder: 'https://www.linkedin.com/jobs/view/...',
            },
          },
          {
            name: 'rawJobDescription',
            type: 'textarea',
            label: 'Raw Job Description / Recruiter Message',
          },
          {
            type: 'row',
            fields: [
              {
                name: 'targetLanguage',
                type: 'select',
                label: 'Target CV Language',
                defaultValue: 'auto',
                options: [
                  { label: 'Auto (Match Job Description)', value: 'auto' },
                  { label: 'English', value: 'en' },
                  { label: 'Spanish', value: 'es' },
                ],
                admin: { width: '35%' },
              },
              {
                name: 'customInstructions',
                type: 'textarea',
                label: 'Custom Tailoring Instructions (Optional)',
                admin: {
                  width: '65%',
                  placeholder: 'e.g. Emphasize CRM integrations and AI agent workflows; keep concise for 1-page PDF.',
                },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'jobTitle',
                type: 'text',
                label: 'Job Title',
                admin: {
                  width: '50%',
                  description: 'Auto-extracted by AI if left blank.',
                },
              },
              {
                name: 'company',
                type: 'text',
                label: 'Company / Client',
                admin: {
                  width: '50%',
                  description: 'Auto-extracted by AI if left blank.',
                },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'recruiterName',
                type: 'text',
                label: 'Recruiter / Contact Name',
                admin: { width: '33%' },
              },
              {
                name: 'recruiterCompany',
                type: 'text',
                label: 'Staffing Agency / Recruiter Org',
                admin: { width: '33%' },
              },
              {
                name: 'workMode',
                type: 'select',
                label: 'Work Mode',
                defaultValue: 'unspecified',
                options: [
                  { label: 'Unspecified', value: 'unspecified' },
                  { label: 'Remote', value: 'remote' },
                  { label: 'Hybrid', value: 'hybrid' },
                  { label: 'On-Site', value: 'onsite' },
                ],
                admin: { width: '34%' },
              },
            ],
          },
          {
            name: 'location',
            type: 'text',
            label: 'Job Location',
            admin: { placeholder: 'e.g. Remote (US / LATAM)' },
          },
        ],
      },
      {
        label: 'ATS Analysis',
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'atsScore',
                type: 'number',
                label: 'Overall ATS Score (0–100)',
                min: 0,
                max: 100,
                admin: {
                  width: '25%',
                },
              },
              {
                name: 'atsBreakdown',
                type: 'group',
                label: 'ATS Score Breakdown',
                admin: { width: '75%' },
                fields: [
                  {
                    type: 'row',
                    fields: [
                      {
                        name: 'keywordMatch',
                        type: 'number',
                        label: 'Keyword Match %',
                        min: 0,
                        max: 100,
                        admin: { width: '25%' },
                      },
                      {
                        name: 'experienceAlignment',
                        type: 'number',
                        label: 'Experience Fit %',
                        min: 0,
                        max: 100,
                        admin: { width: '25%' },
                      },
                      {
                        name: 'skillsCoverage',
                        type: 'number',
                        label: 'Skills Coverage %',
                        min: 0,
                        max: 100,
                        admin: { width: '25%' },
                      },
                      {
                        name: 'impactAndClarity',
                        type: 'number',
                        label: 'Impact & Clarity %',
                        min: 0,
                        max: 100,
                        admin: { width: '25%' },
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            name: 'matchedKeywords',
            type: 'array',
            label: 'Matched ATS Keywords',
            fields: [
              {
                name: 'keyword',
                type: 'text',
                required: true,
                label: 'Keyword',
              },
            ],
          },
          {
            name: 'missingKeywords',
            type: 'array',
            label: 'Missing / Gap Keywords (Not Fabricated)',
            admin: {
              description:
                'Keywords requested by the role that were NOT found in your base CV. Review and add to your Master CV if you actually have them.',
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'keyword',
                    type: 'text',
                    required: true,
                    label: 'Keyword',
                    admin: { width: '35%' },
                  },
                  {
                    name: 'importance',
                    type: 'select',
                    label: 'Importance',
                    defaultValue: 'preferred',
                    options: [
                      { label: 'Required', value: 'required' },
                      { label: 'Preferred / Nice-to-Have', value: 'preferred' },
                    ],
                    admin: { width: '25%' },
                  },
                  {
                    name: 'suggestion',
                    type: 'text',
                    label: 'Actionable Suggestion',
                    admin: { width: '40%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'atsRecommendations',
            type: 'array',
            label: 'ATS Optimization Recommendations',
            fields: [
              {
                name: 'recommendation',
                type: 'text',
                label: 'Recommendation',
              },
            ],
          },
          {
            name: 'extractedRequirements',
            type: 'array',
            label: 'Extracted Requirements',
            fields: [
              {
                name: 'requirement',
                type: 'text',
                label: 'Requirement',
              },
            ],
          },
          {
            name: 'extractedResponsibilities',
            type: 'array',
            label: 'Extracted Responsibilities',
            fields: [
              {
                name: 'responsibility',
                type: 'text',
                label: 'Responsibility',
              },
            ],
          },
          {
            name: 'extractedNiceToHave',
            type: 'array',
            label: 'Nice-to-Have Skills',
            fields: [
              {
                name: 'skill',
                type: 'text',
                label: 'Skill',
              },
            ],
          },
        ],
      },
      {
        label: 'Tailored CV',
        fields: [
          {
            name: 'tailoredHeadline',
            type: 'text',
            label: 'Tailored Headline',
          },
          {
            name: 'tailoredSummary',
            type: 'textarea',
            label: 'Tailored Professional Summary',
          },
          {
            name: 'tailoredSkills',
            type: 'array',
            label: 'Tailored Skills (Grouped & Prioritized)',
            fields: [
              {
                name: 'category',
                type: 'text',
                required: true,
                label: 'Category',
              },
              {
                name: 'skills',
                type: 'array',
                label: 'Skills',
                fields: [
                  {
                    type: 'row',
                    fields: [
                      {
                        name: 'name',
                        type: 'text',
                        required: true,
                        label: 'Skill',
                        admin: { width: '70%' },
                      },
                      {
                        name: 'matched',
                        type: 'checkbox',
                        label: 'JD Match',
                        defaultValue: false,
                        admin: { width: '30%' },
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            name: 'tailoredExperiences',
            type: 'array',
            label: 'Tailored Work Experiences',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#ExperienceRowLabel',
              },
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'title',
                    type: 'text',
                    required: true,
                    label: 'Role Title',
                    admin: { width: '40%' },
                  },
                  {
                    name: 'company',
                    type: 'text',
                    required: true,
                    label: 'Company',
                    admin: { width: '40%' },
                  },
                  {
                    name: 'relevanceScore',
                    type: 'number',
                    label: 'Relevance (0–100)',
                    min: 0,
                    max: 100,
                    admin: { width: '20%' },
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'location',
                    type: 'text',
                    label: 'Location',
                    admin: { width: '34%' },
                  },
                  {
                    name: 'startDate',
                    type: 'text',
                    label: 'Start Date (YYYY-MM)',
                    admin: { width: '23%' },
                  },
                  {
                    name: 'endDate',
                    type: 'text',
                    label: 'End Date (or Present)',
                    admin: { width: '23%' },
                  },
                  {
                    name: 'sourceExperienceId',
                    type: 'text',
                    label: 'Source ID',
                    admin: { width: '20%', readOnly: true },
                  },
                ],
              },
              {
                name: 'summary',
                type: 'textarea',
                label: 'Tailored Role Summary',
              },
              {
                name: 'highlights',
                type: 'array',
                label: 'Tailored Bullet Points',
                fields: [
                  {
                    name: 'highlight',
                    type: 'text',
                    required: true,
                    label: 'Bullet',
                  },
                ],
              },
              {
                name: 'technologies',
                type: 'array',
                label: 'Highlighted Technologies',
                fields: [
                  {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: 'Technology',
                  },
                ],
              },
            ],
          },
          {
            name: 'tailoredProjects',
            type: 'array',
            label: 'Tailored Projects',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: 'Project Name',
                    admin: { width: '40%' },
                  },
                  {
                    name: 'role',
                    type: 'text',
                    label: 'Role',
                    admin: { width: '30%' },
                  },
                  {
                    name: 'url',
                    type: 'text',
                    label: 'URL',
                    admin: { width: '30%' },
                  },
                ],
              },
              {
                name: 'summary',
                type: 'textarea',
                label: 'Tailored Summary',
              },
              {
                name: 'highlights',
                type: 'array',
                label: 'Key Outcomes',
                fields: [
                  {
                    name: 'highlight',
                    type: 'text',
                    required: true,
                    label: 'Outcome',
                  },
                ],
              },
              {
                name: 'technologies',
                type: 'array',
                label: 'Technologies',
                fields: [
                  {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: 'Technology',
                  },
                ],
              },
              {
                name: 'sourceProjectId',
                type: 'text',
                label: 'Source Project ID',
                admin: { readOnly: true },
              },
            ],
          },
          {
            name: 'tailoredEducation',
            type: 'array',
            label: 'Education & Certifications',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'credential',
                    type: 'text',
                    required: true,
                    label: 'Degree / Certification',
                    admin: { width: '40%' },
                  },
                  {
                    name: 'institution',
                    type: 'text',
                    required: true,
                    label: 'Institution',
                    admin: { width: '35%' },
                  },
                  {
                    name: 'period',
                    type: 'text',
                    label: 'Period',
                    admin: { width: '25%' },
                  },
                ],
              },
              {
                name: 'details',
                type: 'text',
                label: 'Details',
              },
            ],
          },
          {
            name: 'tailoredLanguages',
            type: 'array',
            label: 'Languages',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'language',
                    type: 'text',
                    required: true,
                    label: 'Language',
                    admin: { width: '50%' },
                  },
                  {
                    name: 'proficiency',
                    type: 'text',
                    label: 'Proficiency',
                    admin: { width: '50%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'tailoredDescription',
            type: 'json',
            label: 'Canonical Tailored CV JSON',
          },
        ],
      },
      {
        label: 'Cover Letter & Outreach',
        fields: [
          {
            name: 'recruiterReply',
            type: 'textarea',
            label: 'Short Recruiter Reply / LinkedIn DM',
          },
          {
            name: 'coverLetter',
            type: 'textarea',
            label: 'Formal Cover Letter (1-Page PDF)',
            admin: {
              description:
                'Auto-generated alongside your tailored CV. View/download as PDF at /apply/{slug}?view=cover-letter or /apply/doc/{slug}?view=cover-letter.',
            },
          },
        ],
      },
    ],
  },
  {
    name: 'template',
    type: 'select',
    label: 'CV Template',
    defaultValue: 'P00',
    options: CV_TEMPLATE_SELECT_OPTIONS,
    admin: {
      position: 'sidebar',
    },
  },
  {
    name: 'versionCode',
    type: 'text',
    label: 'Version Code',
    admin: {
      hidden: true,
      position: 'sidebar',
    },
  },
  {
    name: 'status',
    type: 'select',
    label: 'Application Status',
    defaultValue: 'draft',
    options: [
      { label: 'Draft', value: 'draft' },
      { label: 'Ready to Submit', value: 'ready' },
      { label: 'Submitted', value: 'submitted' },
      { label: 'Interviewing', value: 'interviewing' },
      { label: 'Offer', value: 'offer' },
      { label: 'Rejected', value: 'rejected' },
    ],
    admin: {
      position: 'sidebar',
    },
  },
  {
    name: 'aiStatus',
    type: 'select',
    label: 'AI Generation Status',
    defaultValue: 'idle',
    options: [
      { label: 'Idle', value: 'idle' },
      { label: 'Fetching Job URL', value: 'fetching' },
      { label: 'Generating CV', value: 'generating' },
      { label: 'Completed', value: 'completed' },
      { label: 'Failed', value: 'failed' },
    ],
    admin: {
      position: 'sidebar',
      readOnly: true,
    },
  },
  {
    name: 'aiModel',
    type: 'text',
    label: 'AI Model Used',
    admin: {
      position: 'sidebar',
      readOnly: true,
    },
  },
  {
    name: 'aiGeneratedAt',
    type: 'date',
    label: 'Last Generated At',
    admin: {
      position: 'sidebar',
      readOnly: true,
      date: { pickerAppearance: 'dayAndTime' },
    },
  },
  {
    name: 'aiError',
    type: 'textarea',
    label: 'Last AI Error',
    admin: {
      position: 'sidebar',
      readOnly: true,
    },
  },
  {
    name: 'notes',
    type: 'textarea',
    label: 'Private Notes',
    admin: {
      position: 'sidebar',
    },
  },
  ...slugField('versionCode', {
    prefixFieldToUse: 'template',
    preserveCase: true,
    slugOverrides: {
      admin: {
        description: '/apply/{slug} · /apply/doc/{slug}',
      },
    },
  }),
]
