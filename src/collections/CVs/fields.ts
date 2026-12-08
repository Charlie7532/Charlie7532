import type { Field } from 'payload'
import {
  BoldFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  ItalicFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { slugField } from '@/fields/slug'
import { CV_TEMPLATE_SELECT_OPTIONS } from '@/modules/cv-builder/interface/templates/templateConfig'

const cvExperienceEditor = lexicalEditor({
  features: [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const cvsFields: Field[] = [
  {
    name: 'title',
    type: 'text',
    required: true,
    localized: true,
    label: 'CV Name / Title',
  },
  {
    name: 'headline',
    type: 'text',
    localized: true,
    label: 'Professional Headline',
    admin: {
      placeholder: 'e.g. Product Design & Development Engineer | AI Automation & Project Manager',
    },
  },
  {
    name: 'summary',
    type: 'textarea',
    localized: true,
    label: 'Professional Summary',
  },
  {
    type: 'collapsible',
    label: 'Work Experiences',
    admin: {
      initCollapsed: true,
    },
    fields: [
      {
        name: 'experiences',
        type: 'array',
        label: 'Work Experiences',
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
                localized: true,
                label: 'Role Title',
                admin: { width: '50%' },
              },
              {
                name: 'company',
                type: 'text',
                required: true,
                label: 'Company',
                admin: { width: '50%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'location',
                type: 'text',
                localized: true,
                label: 'Location',
                admin: {
                  width: '50%',
                  placeholder: 'e.g. Remote / Medellín',
                },
              },
              {
                name: 'employmentType',
                type: 'select',
                label: 'Employment Type',
                defaultValue: 'full-time',
                options: [
                  { label: 'Full-Time', value: 'full-time' },
                  { label: 'Contract', value: 'contract' },
                  { label: 'Freelance / Project', value: 'freelance' },
                  { label: 'Internship', value: 'internship' },
                ],
                admin: { width: '50%' },
              },
            ],
          },
          {
            name: 'companyUrl',
            type: 'text',
            label: 'Company URL',
            admin: {
              placeholder: 'https://',
            },
          },
          {
            type: 'row',
            fields: [
              {
                name: 'startDate',
                type: 'date',
                required: true,
                label: 'Start Date',
                admin: {
                  width: '50%',
                  date: { pickerAppearance: 'dayOnly' },
                },
              },
              {
                name: 'endDate',
                type: 'date',
                label: 'End Date',
                admin: {
                  width: '50%',
                  date: { pickerAppearance: 'dayOnly' },
                  condition: (_, siblingData) => !siblingData?.isCurrent,
                },
              },
            ],
          },
          {
            name: 'isCurrent',
            type: 'checkbox',
            label: 'Current Role',
            defaultValue: false,
          },
          {
            name: 'details',
            type: 'richText',
            localized: true,
            label: 'Role Summary & Achievements',
            editor: cvExperienceEditor,
          },
          {
            name: 'technologies',
            type: 'relationship',
            label: 'Technologies Used',
            relationTo: 'technologies',
            hasMany: true,
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Skills',
    admin: {
      initCollapsed: true,
    },
    fields: [
      {
        name: 'includeSkills',
        type: 'checkbox',
        label: 'Include Skills in CV',
        defaultValue: true,
      },
      {
        name: 'skillGroups',
        type: 'array',
        label: 'Skill Categories',
        admin: {
          initCollapsed: true,
          components: {
            RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#SkillGroupRowLabel',
          },
        },
        fields: [
          {
            name: 'category',
            type: 'text',
            required: true,
            localized: true,
            label: 'Category Name',
            admin: {
              placeholder: 'e.g. AI & Workflow Automation',
            },
          },
          {
            name: 'technologies',
            type: 'relationship',
            label: 'Portfolio Technologies',
            relationTo: 'technologies',
            hasMany: true,
          },
          {
            name: 'additionalSkills',
            type: 'textarea',
            localized: true,
            label: 'Additional Skills (comma-separated)',
            admin: {
              placeholder:
                'e.g. n8n, LangGraph, HubSpot API, Salesforce Integration, RAG, Prompt Engineering',
            },
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Projects',
    admin: {
      initCollapsed: true,
    },
    fields: [
      {
        name: 'includeProjects',
        type: 'checkbox',
        label: 'Include Projects in CV',
        defaultValue: true,
      },
      {
        name: 'featuredProjects',
        type: 'relationship',
        label: 'Linked Portfolio Projects',
        relationTo: 'projects',
        hasMany: true,
      },
      {
        name: 'customProjects',
        type: 'array',
        label: 'Additional / Private Projects',
        admin: {
          initCollapsed: true,
          components: {
            RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#ProjectRowLabel',
          },
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'name',
                type: 'text',
                required: true,
                localized: true,
                label: 'Project Name',
                admin: { width: '50%' },
              },
              {
                name: 'role',
                type: 'text',
                localized: true,
                label: 'Your Role',
                admin: { width: '50%', placeholder: 'e.g. Lead AI Engineer' },
              },
            ],
          },
          {
            name: 'url',
            type: 'text',
            label: 'Project URL (Optional)',
            admin: { placeholder: 'https://' },
          },
          {
            name: 'summary',
            type: 'textarea',
            localized: true,
            label: 'Project Description',
          },
          {
            name: 'impact',
            type: 'text',
            localized: true,
            label: 'Measurable Impact / Outcome',
            admin: {
              placeholder: 'e.g. Automated 80% of CRM lead qualification workflows',
            },
          },
          {
            name: 'technologies',
            type: 'relationship',
            label: 'Technologies Used',
            relationTo: 'technologies',
            hasMany: true,
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Education & Languages Overrides (Optional)',
    admin: {
      initCollapsed: true,
    },
    fields: [
      {
        name: 'education',
        type: 'array',
        label: 'Education & Certifications (Optional Override)',
        admin: {
          initCollapsed: true,
          components: {
            RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#EducationRowLabel',
          },
          description:
            'Leave empty to inherit automatically from CV Builder → CV Profile. Add rows only if this CV needs custom education entries.',
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'institute',
                type: 'relationship',
                label: 'Linked Institute (Optional)',
                relationTo: 'institutes',
                admin: { width: '50%' },
              },
              {
                name: 'institutionName',
                type: 'text',
                label: 'Institution Name (Override / Manual)',
                admin: {
                  width: '50%',
                },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'credential',
                type: 'text',
                required: true,
                localized: true,
                label: 'Degree / Certification',
                admin: { width: '60%', placeholder: 'e.g. B.Sc. Computer Science' },
              },
              {
                name: 'type',
                type: 'select',
                label: 'Type',
                defaultValue: 'degree',
                options: [
                  { label: 'Degree', value: 'degree' },
                  { label: 'Certification', value: 'certification' },
                  { label: 'Bootcamp', value: 'bootcamp' },
                  { label: 'Course', value: 'course' },
                ],
                admin: { width: '40%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'startDate',
                type: 'date',
                label: 'Start Date',
                admin: {
                  width: '33%',
                  date: { pickerAppearance: 'dayOnly' },
                },
              },
              {
                name: 'endDate',
                type: 'date',
                label: 'End Date / Issued Date',
                admin: {
                  width: '33%',
                  date: { pickerAppearance: 'dayOnly' },
                },
              },
              {
                name: 'location',
                type: 'text',
                label: 'Location',
                admin: { width: '34%' },
              },
            ],
          },
          {
            name: 'credentialUrl',
            type: 'text',
            label: 'Credential Verification URL',
            admin: { placeholder: 'https://' },
          },
          {
            name: 'highlights',
            type: 'textarea',
            localized: true,
            label: 'Relevant Coursework / Honors / Notes',
          },
        ],
      },
      {
        name: 'languages',
        type: 'array',
        label: 'Spoken Languages (Optional Override)',
        admin: {
          initCollapsed: true,
          components: {
            RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#LanguageRowLabel',
          },
          description: 'Leave empty to inherit automatically from CV Builder → CV Profile.',
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'language',
                type: 'text',
                required: true,
                localized: true,
                label: 'Language',
                admin: { width: '50%', placeholder: 'e.g. English' },
              },
              {
                name: 'proficiency',
                type: 'select',
                label: 'Proficiency',
                defaultValue: 'professional',
                options: [
                  { label: 'Native / Bilingual', value: 'native' },
                  { label: 'Full Professional / Fluent', value: 'fluent' },
                  { label: 'Professional Working', value: 'professional' },
                  { label: 'Conversational', value: 'conversational' },
                  { label: 'Basic', value: 'basic' },
                ],
                admin: { width: '50%' },
              },
            ],
          },
        ],
      },
      {
        name: 'additionalInfo',
        type: 'textarea',
        localized: true,
        label: 'Additional Context',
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
    name: 'isDefault',
    type: 'checkbox',
    label: 'Use as Baseline CV',
    defaultValue: false,
    admin: {
      position: 'sidebar',
    },
  },
  ...slugField('versionCode', {
    prefixFieldToUse: 'template',
    preserveCase: true,
    slugOverrides: {
      admin: {
        description: '/cv/{slug} · /cv/doc/{slug}',
      },
    },
  }),
]
