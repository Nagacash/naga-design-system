// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {TopNav, TopNavHeading, TopNavItem} from '@nagadesign/core/TopNav';
import {NavIcon} from '@nagadesign/core/NavIcon';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {PackageIcon, UserCircleIcon} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function TopNavCenteredNavigation() {
  const showToast = useToast();
  return (
    <TopNav
      label="Main navigation"
      heading={
        <TopNavHeading
          heading="My App"
          logo={<NavIcon icon={<Icon icon={PackageIcon} size="sm" />} />}
          headingHref="#"
        />
      }
      centerContent={
        <>
          <TopNavItem label="Home" href="#" isSelected />
          <TopNavItem label="Products" href="#" />
          <TopNavItem label="About" href="#" />
        </>
      }
      endContent={
        <>
          <Button
            onClick={() => showToast({body: 'Demo: search would open here'})}
            label="Search"
            variant="ghost"
            icon={<Icon icon="search" color="inherit" />}
            isIconOnly
          />
          <Button
            onClick={() =>
              showToast({body: 'Demo: your profile menu would open here'})
            }
            label="Profile"
            variant="ghost"
            icon={<UserCircleIcon />}
            isIconOnly
          />
        </>
      }
    />
  );
}
