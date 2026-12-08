import type { Field } from 'payload'

export const cvProfileFields: Field[] = [
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Personal Info',
        fields: [
          {
            name: 'fullName',
            type: 'text',
            required: true,
            label: 'Full Name',
          },
          {
            type: 'row',
            fields: [
              {
                name: 'email',
                type: 'email',
                label: 'Email',
                admin: { width: '33%' },
              },
              {
                name: 'phone',
                type: 'text',
                label: 'Phone',
                admin: { width: '33%' },
              },
              {
                name: 'location',
                type: 'text',
                label: 'Location / Address',
                admin: {
                  width: '34%',
                  placeholder: 'e.g. Orlando, FL 32829',
                },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'website',
                type: 'text',
                label: 'Portfolio / Website URL',
                admin: { width: '33%', placeholder: 'https://juancbotero.com' },
              },
              {
                name: 'linkedinUrl',
                type: 'text',
                label: 'LinkedIn URL',
                admin: { width: '33%', placeholder: 'https://linkedin.com/in/...' },
              },
              {
                name: 'githubUrl',
                type: 'text',
                label: 'GitHub URL',
                admin: { width: '34%', placeholder: 'https://github.com/...' },
              },
            ],
          },
          {
            name: 'photo',
            type: 'upload',
            relationTo: 'media',
            label: 'Profile Photo (P02 Template)',
          },
        ],
      },
      {
        label: 'Education & Certifications',
        fields: [
          {
            name: 'education',
            type: 'array',
            label: 'Default Education & Certifications',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#EducationRowLabel',
              },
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
                    admin: { width: '50%' },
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
                    admin: { width: '60%' },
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
                    admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } },
                  },
                  {
                    name: 'endDate',
                    type: 'date',
                    label: 'End Date / Issued Date',
                    admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } },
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
        ],
      },
      {
        label: 'Languages & Extras',
        fields: [
          {
            name: 'languages',
            type: 'array',
            label: 'Default Spoken Languages',
            admin: {
              initCollapsed: true,
              components: {
                RowLabel: '@/modules/cv-builder/interface/components/CvRowLabels#LanguageRowLabel',
              },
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
                    admin: { width: '50%' },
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
    ],
  },
]
