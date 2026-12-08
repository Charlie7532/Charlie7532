import type { Field } from 'payload'

const contact: Field = {
    name: 'contact',
    type: 'group',
    label: 'Contact Information',
    fields: [
        {
            name: 'email',
            type: 'email',
            label: 'Contact Email',
        },
        {
            name: 'phone',
            type: 'text',
            label: 'Phone Number',
        },
        {
            name: 'address',
            type: 'textarea',
            label: 'Address',
        },
    ],
}

const branding: Field = {
    name: 'branding',
    type: 'group',
    label: 'Branding & Logo',
    fields: [
        {
            name: 'siteName',
            type: 'text',
            label: 'Site Name',
            admin: {
                description: 'Used as fallback when logo is not available',
            },
        },
        {
            name: 'logoMode',
            type: 'select',
            label: 'Logo Configuration',
            required: true,
            defaultValue: 'simple',
            options: [
                {
                    label: 'Simple (One logo for all themes)',
                    value: 'simple',
                },
                {
                    label: 'Light/Dark (Different logos for light and dark themes)',
                    value: 'lightDark',
                },
            ],
            admin: {
                description: 'Choose how you want to configure your logos',
            },
        },
        {
            name: 'logo',
            type: 'upload',
            relationTo: 'media',
            label: 'Logo',
            admin: {
                condition: (_, siblingData) => siblingData.logoMode === 'simple',
            },
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'logoLight',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Light Mode Logo',
                    admin: {
                        condition: (_, siblingData) => siblingData.logoMode === 'lightDark',
                        width: '50%'
                    },
                },
                {
                    name: 'logoDark',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Dark Mode Logo',
                    admin: {
                        condition: (_, siblingData) => siblingData.logoMode === 'lightDark',
                        width: '50%'
                    },
                },
            ]
        },
        {
            name: 'favicon',
            type: 'upload',
            relationTo: 'media',
            label: 'Favicon',
            admin: {
                description: 'Upload your favicon (the small icon displayed in browser tabs). Recommended: 32x32px PNG or ICO file.',
            },
        },
        {
            name: 'adminLogoAlignment',
            type: 'select',
            label: 'Admin Sidebar Logo Alignment',
            defaultValue: 'center',
            options: [
                {
                    label: 'Left',
                    value: 'left',
                },
                {
                    label: 'Center',
                    value: 'center',
                },
                {
                    label: 'Right',
                    value: 'right',
                },
            ],
            admin: {
                description: 'Horizontal alignment of the logo at the top of the admin sidebar.',
            },
        },
        {
            name: 'useCustomAdminLogo',
            type: 'checkbox',
            label: 'Use Different Logo in Admin',
            defaultValue: false,
        },
        {
            name: 'adminLogoMode',
            type: 'select',
            label: 'Admin Logo Configuration',
            required: true,
            defaultValue: 'simple',
            options: [
                {
                    label: 'Simple (One logo for all admin themes)',
                    value: 'simple',
                },
                {
                    label: 'Light/Dark (Different admin logos for light and dark themes)',
                    value: 'lightDark',
                },
            ],
            admin: {
                condition: (_, siblingData) => siblingData.useCustomAdminLogo === true,
            },
        },
        {
            name: 'adminLogo',
            type: 'upload',
            relationTo: 'media',
            label: 'Admin Logo',
            admin: {
                condition: (_, siblingData) => siblingData.useCustomAdminLogo === true && siblingData.adminLogoMode === 'simple',
            },
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'adminLogoLight',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Admin Light Mode Logo',
                    admin: {
                        condition: (_, siblingData) => siblingData.useCustomAdminLogo === true && siblingData.adminLogoMode === 'lightDark',
                        width: '50%'
                    },
                },
                {
                    name: 'adminLogoDark',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Admin Dark Mode Logo',
                    admin: {
                        condition: (_, siblingData) => siblingData.useCustomAdminLogo === true && siblingData.adminLogoMode === 'lightDark',
                        width: '50%'
                    },
                },
            ]
        },
    ],
}

const themeSettings: Field = {
    name: 'themeSettings',
    type: 'group',
    label: 'Theme and Appearance',
    fields: [
        {
            name: 'themeMode',
            type: 'select',
            label: 'Theme Mode',
            required: true,
            defaultValue: 'both',
            options: [
                {
                    label: 'Light Theme Only',
                    value: 'light-only',
                },
                {
                    label: 'Dark Theme Only',
                    value: 'dark-only',
                },
                {
                    label: 'Both (User can switch)',
                    value: 'both',
                },
            ],
            admin: {
                description: 'Choose whether your site supports light theme, dark theme, or both',
            },
        },
        {
            name: 'defaultTheme',
            type: 'select',
            label: 'Default Theme',
            required: true,
            defaultValue: 'light',
            options: [
                {
                    label: 'Light',
                    value: 'light',
                },
                {
                    label: 'Dark',
                    value: 'dark',
                },
                {
                    label: 'System Preference',
                    value: 'system',
                },
            ],
            admin: {
                description: 'Choose the default theme when users first visit your site',
                condition: (_, siblingData) => siblingData.themeMode === 'both',
            },
        },
        {
            name: 'customColors',
            type: 'checkbox',
            label: 'Enable Custom Colors',
            defaultValue: false,
            admin: {
                description: 'Enable this to customize primary and secondary colors for your site',
            },
        },
        {
            name: 'primaryColor',
            type: 'text',
            label: 'Primary Color',
            defaultValue: '#015A86',
            admin: {
                condition: (_, siblingData) => siblingData.customColors === true,
                description: 'Choose your primary brand color. This will be automatically adjusted for light and dark themes.',
                components: {
                    Field: {
                        path: '@/components/fields/ColorPicker',
                    },
                },
            },
        },
        {
            name: 'secondaryColor',
            type: 'text',
            label: 'Secondary Color',
            defaultValue: '#6B7280',
            admin: {
                condition: (_, siblingData) => siblingData.customColors === true,
                description: 'Choose your secondary color. This will be automatically adjusted for light and dark themes.',
                components: {
                    Field: {
                        path: '@/components/fields/ColorPicker',
                    },
                },
            },
        },
        {
            name: 'customFonts',
            type: 'checkbox',
            label: 'Enable Custom Fonts',
            defaultValue: false,
            admin: {
                description: 'Enable this to customize fonts for headings and body text',
            },
        },
        {
            name: 'typography',
            type: 'group',
            label: 'Typography',
            admin: {
                condition: (_, siblingData) => siblingData.customFonts === true,
            },
            fields: [],
        },
    ],
}

const socialMedia: Field = {
    name: 'socialMedia',
    type: 'group',
    label: 'Social Media',
    fields: [
        {
            name: 'platforms',
            type: 'array',
            label: 'Platforms',
            minRows: 0,
            maxRows: 10,
            fields: [
                {
                    type: 'row',
                    fields: [
                        {
                            name: 'platform',
                            type: 'select',
                            label: 'Platform',
                            required: true,
                            options: [
                                { label: 'Facebook', value: 'facebook' },
                                { label: 'Twitter/X', value: 'twitter' },
                                { label: 'Instagram', value: 'instagram' },
                                { label: 'LinkedIn', value: 'linkedin' },
                                { label: 'YouTube', value: 'youtube' },
                                { label: 'TikTok', value: 'tiktok' },
                                { label: 'GitHub', value: 'github' },
                                { label: 'Discord', value: 'discord' },
                            ],
                            admin: {
                                width: '30%',
                            },
                        },
                        {
                            name: 'url',
                            type: 'text',
                            label: 'URL',
                            required: true,
                            admin: {
                                width: '70%',
                                placeholder: 'https://example.com',
                            },
                        },
                    ],
                },
            ],
            admin: {
                initCollapsed: true,
                components: {
                    RowLabel: '@/globals/SiteSettings/RowLabel#RowLabel',
                },
            },
        },
    ],
}

const seo: Field = {
    name: 'seo',
    type: 'group',
    label: 'Global SEO Settings',
    fields: [
        {
            name: 'siteDescription',
            type: 'textarea',
            label: 'Site Description',
            admin: {
                description: 'Default meta description for pages that don\'t have one set',
            },
        },
        {
            name: 'keywords',
            type: 'text',
            label: 'Default Keywords',
            admin: {
                description: 'Comma-separated keywords for SEO',
            },
        },
    ],
}

const legalPolicies: Field = {
    name: 'legalPolicies',
    type: 'array',
    label: 'Legal Policies',
    minRows: 0,
    maxRows: 6,
    fields: [
        {
            type: 'row',
            fields: [
                {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: 'Name',
                    admin: {
                        placeholder: 'Terms and Conditions',
                        width: '50%'
                    }
                },
                {
                    name: 'label',
                    type: 'text',
                    required: false,
                    label: 'Label (short)',
                    admin: {
                        placeholder: 'Terms',
                        width: '50%'
                    }
                }
            ]
        },
        {
            name: 'type',
            type: 'radio',
            required: true,
            defaultValue: 'reference',
            options: [
                { label: 'Internal link', value: 'reference' },
                { label: 'Custom URL', value: 'custom' },
            ],
            admin: {
                layout: 'horizontal',
                width: '50%'
            }
        },
        {
            name: 'reference',
            type: 'relationship',
            relationTo: ['pages', 'posts'],
            admin: {
                condition: (_, siblingData) => siblingData?.type === 'reference',
                width: '50%'
            }
        },
        {
            name: 'url',
            type: 'text',
            admin: {
                condition: (_, siblingData) => siblingData?.type === 'custom',
                width: '50%'
            }
        },
        {
            name: 'newTab',
            type: 'checkbox',
            label: 'Open in new tab',
            admin: {
                width: '50%'
            }
        }
    ],
    admin: {
        initCollapsed: true,
        components: {
            RowLabel: '@/globals/SiteSettings/PolicyRowLabel#PolicyRowLabel',
        },
        description: 'Add up to 6 legal/legislative policy links (e.g., Privacy, Terms, Cookies). These will be rendered in the footer and mobile menu. If there are more than 2, footer will show first 2 and an Other policies link.'
    }
}

const openRouterSettings: Field = {
    name: 'openRouter',
    type: 'group',
    label: 'OpenRouter AI (CV Builder)',
    admin: {
        description:
            'Configure the OpenRouter model and defaults used for CV tailoring and ATS analysis. Set OPENROUTER_API_KEY in .env.local.',
    },
    fields: [
        {
            type: 'row',
            fields: [
                {
                    name: 'defaultModel',
                    type: 'text',
                    label: 'Default Model',
                    defaultValue: 'google/gemini-2.5-flash',
                    admin: {
                        width: '50%',
                        placeholder: 'google/gemini-2.5-flash',
                        description:
                            'OpenRouter model slug (e.g. google/gemini-2.5-flash, anthropic/claude-3.7-sonnet, openai/gpt-4o-mini).',
                    },
                },
                {
                    name: 'fallbackModel',
                    type: 'text',
                    label: 'Fallback Model',
                    defaultValue: 'openai/gpt-4o-mini',
                    admin: {
                        width: '50%',
                        placeholder: 'openai/gpt-4o-mini',
                        description: 'Optional fallback model if the primary model fails or is rate-limited.',
                    },
                },
            ],
        },
        {
            name: 'temperature',
            type: 'number',
            label: 'Temperature',
            defaultValue: 0.25,
            min: 0,
            max: 1,
            admin: {
                step: 0.05,
                description: 'Lower values (0.1–0.3) produce more factual, deterministic ATS-tailored CVs.',
            },
        },
        {
            name: 'cvSystemInstructions',
            type: 'textarea',
            label: 'Global CV Tailoring Instructions',
            admin: {
                description:
                    'Optional persistent instructions appended to every CV tailoring prompt (e.g. preferred tone, metric style, spelling variant).',
            },
        },
    ],
}

export const siteSettingsFields: Field[] = [
    {
        type: 'tabs',
        tabs: [
            {
                label: 'General',
                fields: [
                    contact,
                    legalPolicies,
                ],
            },
            {
                label: 'Branding & Social Media',
                fields: [
                    branding,
                    themeSettings,
                    socialMedia,
                ],
            },
            {
                label: 'Integrations',
                fields: [
                    openRouterSettings,
                ],
            },
            {
                label: 'Advance Settings',
                fields: [
                    seo,
                ],
            },
        ],
    },
]
