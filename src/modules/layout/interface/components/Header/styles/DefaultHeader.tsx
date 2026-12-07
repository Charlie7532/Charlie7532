'use client'

import React from 'react'
import Link from 'next/link'
import { EnhancedConfigurableLogoClient } from '@/components/ConfigurableLogo/EnhancedConfigurableLogo.client'
import { HeaderNav } from '../Nav'
import { HamburgerButton } from '../HamburgerButton'
import { LanguageSelector } from '@/components/ui/LanguageSelector'
import { IconThemeSwitch } from '@/components/ui/IconThemeSwitch'

import type { Header } from '@/payload-types'
import type { SiteSettings } from '@/utilities/getSiteSettings'

interface DefaultHeaderProps {
    data: Header
    siteSettings?: SiteSettings
    isMobileMenuOpen: boolean
    toggleMobileMenu: () => void
}

export const DefaultHeader: React.FC<DefaultHeaderProps> = ({
    data,
    siteSettings,
    isMobileMenuOpen,
    toggleMobileMenu
}) => {
    return (
        <div className="py-2 flex items-center justify-between">
            <Link href="/">
                <EnhancedConfigurableLogoClient
                    siteSettings={siteSettings}
                    headerData={data}
                    context="header"
                    className=""
                    priority={true}
                />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex flex-1">
                <HeaderNav data={data} />
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2.5 ml-4">
                <LanguageSelector variant="default" />
                <IconThemeSwitch />
            </div>

            {/* Mobile Hamburger Button - Always on the right */}
            <HamburgerButton
                isOpen={isMobileMenuOpen}
                onClick={toggleMobileMenu}
            />
        </div>
    )
}