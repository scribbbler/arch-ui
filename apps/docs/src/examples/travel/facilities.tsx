import React from 'react';
import { AccessibleIcon } from '@superuikit/icons/AccessibleIcon';
import { DirectionsBikeIcon } from '@superuikit/icons/DirectionsBikeIcon';
import { FireplaceIcon } from '@superuikit/icons/FireplaceIcon';
import { KitchenIcon } from '@superuikit/icons/KitchenIcon';
import { LaptopIcon } from '@superuikit/icons/LaptopIcon';
import { LocalLaundryServiceIcon } from '@superuikit/icons/LocalLaundryServiceIcon';
import { PetsIcon } from '@superuikit/icons/PetsIcon';
import { WifiIcon } from '@superuikit/icons/WifiIcon';
import type { Facility } from './stays';

export const facilities: Record<Facility, { name: string; icon: React.ReactNode }> = {
  wifi: { name: 'Wifi', icon: <WifiIcon /> },
  kitchen: { name: 'Kitchen', icon: <KitchenIcon /> },
  stove: { name: 'Wood stove', icon: <FireplaceIcon /> },
  washer: { name: 'Washing machine', icon: <LocalLaundryServiceIcon /> },
  pets: { name: 'Pets welcome', icon: <PetsIcon /> },
  desk: { name: 'Desk', icon: <LaptopIcon /> },
  bikes: { name: 'Bikes to borrow', icon: <DirectionsBikeIcon /> },
  'step-free': { name: 'No steps', icon: <AccessibleIcon /> },
};
