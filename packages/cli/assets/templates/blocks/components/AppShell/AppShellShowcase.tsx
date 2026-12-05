// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {AppShell} from '@nagadesign/core/AppShell';
import {VStack} from '@nagadesign/core/Stack';
import {Heading, Text} from '@nagadesign/core/Text';
import {NavIcon} from '@nagadesign/core/NavIcon';
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from '@nagadesign/core/SideNav';
import {ChartIcon, DocumentIcon, UsersIcon} from '@nagadesign/template-icons';
import {HomeIcon} from '@nagadesign/template-icons/24/solid';
import {PackageIcon} from '@nagadesign/template-icons';

export default function AppShellShowcase() {
  return (
    <AppShell
      contentPadding={6}
      style={{height: '100%', minHeight: 0, width: '100%'}}
      sideNav={
        <SideNav
          header={
            <SideNavHeading
              icon={
                <NavIcon
                  icon={<PackageIcon style={{width: 16, height: 16}} />}
                />
              }
              heading="App Shell"
              headingHref="#"
            />
          }>
          <SideNavSection title="Main" isHeaderHidden>
            <SideNavItem label="Home" icon={HomeIcon} isSelected href="#" />
            <SideNavItem label="Reports" icon={ChartIcon} href="#" />
            <SideNavItem label="Documents" icon={DocumentIcon} href="#" />
            <SideNavItem label="Team" icon={UsersIcon} href="#" />
          </SideNavSection>
        </SideNav>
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
