// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {AppShell} from '@nagadesign/core/AppShell';
import {Banner} from '@nagadesign/core/Banner';
import {VStack} from '@nagadesign/core/Stack';
import {Heading, Text} from '@nagadesign/core/Text';
import {TopNav, TopNavHeading, TopNavItem} from '@nagadesign/core/TopNav';
import {NavIcon} from '@nagadesign/core/NavIcon';
import {SideNav, SideNavItem, SideNavSection} from '@nagadesign/core/SideNav';
import {
  ChartIcon,
  FolderIcon,
  UsersIcon,
  SettingsIcon,
} from '@nagadesign/template-icons';
import {HomeIcon} from '@nagadesign/template-icons/24/solid';
import {PackageIcon} from '@nagadesign/template-icons';

export default function AppShellWithBanner() {
  return (
    <AppShell
      contentPadding={6}
      style={{height: '100%', minHeight: 0}}
      topNav={
        <TopNav
          label="Main navigation"
          heading={
            <TopNavHeading
              heading="App Shell"
              logo={
                <NavIcon
                  icon={<PackageIcon style={{width: 16, height: 16}} />}
                />
              }
            />
          }
          startContent={
            <>
              <TopNavItem label="Home" href="#" isSelected />
              <TopNavItem label="Products" href="#" />
              <TopNavItem label="Docs" href="#" />
            </>
          }
        />
      }
      sideNav={
        <SideNav>
          <SideNavSection title="Main" isHeaderHidden>
            <SideNavItem
              label="Dashboard"
              icon={HomeIcon}
              isSelected
              href="#"
            />
            <SideNavItem label="Analytics" icon={ChartIcon} href="#" />
            <SideNavItem label="Projects" icon={FolderIcon} href="#" />
          </SideNavSection>
          <SideNavSection title="Organization">
            <SideNavItem label="Team" icon={UsersIcon} href="#" />
            <SideNavItem label="Settings" icon={SettingsIcon} href="#" />
          </SideNavSection>
        </SideNav>
      }
      banner={
        <Banner
          status="info"
          container="section"
          title="System maintenance scheduled"
          description="The system will undergo maintenance tonight at 10pm UTC."
          isDismissable
        />
      }>
      <VStack gap={4}>
        <Heading level={3}>Page Content</Heading>
        <Text type="body">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris.
        </Text>
      </VStack>
    </AppShell>
  );
}
