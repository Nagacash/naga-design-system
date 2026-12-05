// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {TopNav, TopNavHeading, TopNavItem} from '@nagadesign/core/TopNav';
import {NavIcon} from '@nagadesign/core/NavIcon';
import {Button} from '@nagadesign/core/Button';
import {Icon} from '@nagadesign/core/Icon';
import {
  PackageIcon,
  HomeIcon,
  DocumentIcon,
  NotificationIcon,
} from '@nagadesign/template-icons';
import {useToast} from '@nagadesign/core/Toast';

export default function TopNavEnterpriseDashboard() {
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
          <TopNavItem
            label="Dashboard"
            href="#"
            isSelected
            icon={<Icon icon={HomeIcon} size="sm" />}
          />
          <TopNavItem
            label="Reports"
            href="#"
            icon={<Icon icon={DocumentIcon} size="sm" />}
          />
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
              showToast({body: 'Demo: your notifications would open here'})
            }
            label="Notifications"
            variant="ghost"
            icon={<Icon icon={NotificationIcon} />}
            isIconOnly
          />
          <Button href={'#'} label="Upgrade" variant="primary" />
        </>
      }
    />
  );
}
