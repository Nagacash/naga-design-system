// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {TopNav, TopNavHeading, TopNavItem} from '@nagadesign/core/TopNav';
import {NavIcon} from '@nagadesign/core/NavIcon';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {useToast} from '@nagadesign/core/Toast';
import {PackageIcon, UserCircleIcon} from '@nagadesign/template-icons';

export default function TopNavWithLogo() {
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
      startContent={
        <>
          <TopNavItem label="Overview" href="#" isSelected />
          <TopNavItem label="Analytics" href="#" />
          <TopNavItem label="Reports" href="#" />
        </>
      }
      endContent={
        <Button
          label="Profile"
          variant="ghost"
          icon={<UserCircleIcon />}
          isIconOnly
          onClick={() =>
            showToast({body: 'Demo: your profile menu would open here'})
          }
        />
      }
    />
  );
}
