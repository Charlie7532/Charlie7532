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
                label: 'Linked CV',
                relationTo: 'cvs',
                admin: { width: '50%' },
              },
              {
                name: 'source',
                type: 'select',
                label: 'Input Source',
                defaultValue: 'manual',
                options: [
                  { label: 'Manual — Paste Description', value: 'manual' },
                  { label: 'LinkedIn — URL Import', value: 'linkedin_url' },
                  { label: 'LinkedIn DM', value: 'linkedin_dm' },
                  { label: 'Other Job Board URL', value: 'job_url' },
                  { label: 'Recruiter Message / Email', value: 'recruiter_message' },
                  { label: 'Other', value: 'other' },
                ],
                admin: { width: '50%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'jobUrl',
                type: 'text',
                label: 'Job Posting URL',
                admin: {
                  width: '65%',
                  placeholder: 'https://www.linkedin.com/jobs/view/...',
                },
              },
              {
                name: 'targetLanguage',
                type: 'select',
                label: 'Target Language',
                defaultValue: 'auto',
                options: [
                  { label: 'Auto', value: 'auto' },
                  { label: 'English', value: 'en' },
                  { label: 'Spanish', value: 'es' },
                ],
                admin: { width: '35%' },
              },
            ],
          },
          {
            name: 'rawJobDescription',
            type: 'textarea',
            label: 'Job Description / Recruiter Message',
          },
          {
            type: 'row',
            fields: [
              {
                name: 'jobTitle',
                type: 'text',
                label: 'Job Title',
                admin: { width: '50%' },
              },
              {
                name: 'company',
                type: 'text',
                label: 'Company',
                admin: { width: '50%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'recruiterName',
                type: 'text',
                label: 'Recruiter',
                admin: { width: '50%' },
              },
              {
                name: 'recruiterCompany',
                type: 'text',
                label: 'Agency',
                admin: { width: '50%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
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
                admin: { width: '50%' },
              },
              {
                name: 'location',
                type: 'text',
                label: 'Job Location',
                admin: {
                  width: '50%',
                  placeholder: 'e.g. Remote (US / LATAM)',
                },
              },
            ],
          },
        ],
      },
      {
        label: 'ATS Analysis',
        fields: [
          {
            name: 'atsScore',
            type: 'number',
            label: 'Overall ATS Score (0–100)',
            min: 0,
            max: 100,
          },
          {
            name: 'atsBreakdown',
            type: 'group',
            label: 'ATS Score Breakdown',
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
                    admin: { width: '50%' },
                  },
                  {
                    name: 'experienceAlignment',
                    type: 'number',
                    label: 'Experience Fit %',
                    min: 0,
                    max: 100,
                    admin: { width: '50%' },
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'skillsCoverage',
                    type: 'number',
                    label: 'Skills Coverage %',
                    min: 0,
                    max: 100,
                    admin: { width: '50%' },
                  },
                  {
                    name: 'impactAndClarity',
                    type: 'number',
                    label: 'Impact & Clarity %',
                    min: 0,
                    max: 100,
                    admin: { width: '50%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'matchedKeywords',
            type: 'array',
            label: 'Matched ATS Keywords',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#KeywordRowLabel',
              },
            },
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
            label: 'Missing Keywords',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#KeywordRowLabel',
              },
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
                    admin: { width: '50%' },
                  },
                  {
                    name: 'importance',
                    type: 'select',
                    label: 'Importance',
                    defaultValue: 'preferred',
                    options: [
                      { label: 'Required', value: 'required' },
                      { label: 'Preferred', value: 'preferred' },
                    ],
                    admin: { width: '50%' },
                  },
                ],
              },
              {
                name: 'suggestion',
                type: 'text',
                label: 'Suggestion',
              },
            ],
          },
          {
            name: 'atsRecommendations',
            type: 'array',
            label: 'ATS Recommendations',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel:
                  '@/modules/cv-builder/interface/components/CvRowLabels#RecommendationRowLabel',
              },
            },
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
            admin: {
              initCollapsed: true,
              components: {
                RowLabel:
                  '@/modules/cv-builder/interface/components/CvRowLabels#ExtractedItemRowLabel',
              },
            },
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
            admin: {
              initCollapsed: true,
              components: {
                RowLabel:
                  '@/modules/cv-builder/interface/components/CvRowLabels#ExtractedItemRowLabel',
              },
            },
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
            admin: {
              initCollapsed: true,
              components: {
                RowLabel:
                  '@/modules/cv-builder/interface/components/CvRowLabels#ExtractedItemRowLabel',
              },
            },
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
            label: 'Formal Cover Letter',
          },
        ],
      },
      {
        label: 'AI',
        fields: [
          {
            name: 'customInstructions',
            type: 'textarea',
            label: 'Custom Tailoring Instructions',
            admin: {
              placeholder: 'e.g. Emphasize CRM integrations and AI agent workflows; keep concise for 1-page PDF.',
            },
          },
          {
            type: 'row',
            fields: [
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
                  width: '50%',
                  readOnly: true,
                },
              },
              {
                name: 'aiModel',
                type: 'text',
                label: 'AI Model Used',
                admin: {
                  width: '50%',
                  readOnly: true,
                },
              },
            ],
          },
          {
            name: 'aiGeneratedAt',
            type: 'date',
            label: 'Last Generated At',
            admin: {
              readOnly: true,
              date: { pickerAppearance: 'dayAndTime' },
            },
          },
          {
            name: 'aiError',
            type: 'textarea',
            label: 'Last AI Error',
            admin: {
              readOnly: true,
            },
          },
        ],
      },
      {
        label: 'Notes',
        fields: [
          {
            name: 'notes',
            type: 'textarea',
            label: 'Private Notes',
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
      hidden: true,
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
  ...slugField('versionCode', {
    prefixFieldToUse: 'template',
    preserveCase: true,
    slugOverrides: {
      admin: {
        description: '/apply/{slug} · /apply/doc/{slug}',
      },
    },
  }),
  // Legacy embedded CV fields kept hidden in schema to avoid destructive DB column drops.
  // Job Applications now link directly to records in the `cvs` collection via `parentCv`.
  {
    name: 'tailoredHeadline',
    type: 'text',
    admin: { hidden: true },
  },
  {
    name: 'tailoredSummary',
    type: 'textarea',
    admin: { hidden: true },
  },
  {
    name: 'tailoredSkills',
    type: 'array',
    admin: { hidden: true },
    fields: [
      { name: 'category', type: 'text', required: true },
      {
        name: 'skills',
        type: 'array',
        fields: [
          { name: 'name', type: 'text', required: true },
          { name: 'matched', type: 'checkbox', defaultValue: false },
        ],
      },
    ],
  },
  {
    name: 'tailoredExperiences',
    type: 'array',
    admin: { hidden: true },
    fields: [
      { name: 'title', type: 'text', required: true },
      { name: 'company', type: 'text', required: true },
      { name: 'relevanceScore', type: 'number', min: 0, max: 100 },
      { name: 'location', type: 'text' },
      { name: 'startDate', type: 'text' },
      { name: 'endDate', type: 'text' },
      { name: 'sourceExperienceId', type: 'text' },
      { name: 'summary', type: 'textarea' },
      {
        name: 'highlights',
        type: 'array',
        fields: [{ name: 'highlight', type: 'text', required: true }],
      },
      {
        name: 'technologies',
        type: 'array',
        fields: [{ name: 'name', type: 'text', required: true }],
      },
    ],
  },
  {
    name: 'tailoredProjects',
    type: 'array',
    admin: { hidden: true },
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'role', type: 'text' },
      { name: 'url', type: 'text' },
      { name: 'summary', type: 'textarea' },
      {
        name: 'highlights',
        type: 'array',
        fields: [{ name: 'highlight', type: 'text', required: true }],
      },
      {
        name: 'technologies',
        type: 'array',
        fields: [{ name: 'name', type: 'text', required: true }],
      },
      { name: 'sourceProjectId', type: 'text' },
    ],
  },
  {
    name: 'tailoredEducation',
    type: 'array',
    admin: { hidden: true },
    fields: [
      { name: 'credential', type: 'text', required: true },
      { name: 'institution', type: 'text', required: true },
      { name: 'period', type: 'text' },
      { name: 'details', type: 'text' },
    ],
  },
  {
    name: 'tailoredLanguages',
    type: 'array',
    admin: { hidden: true },
    fields: [
      { name: 'language', type: 'text', required: true },
      { name: 'proficiency', type: 'text' },
    ],
  },
  {
    name: 'tailoredDescription',
    type: 'json',
    admin: { hidden: true },
  },
]
