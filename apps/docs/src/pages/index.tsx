import React from 'react';
import Layout from '@theme/Layout';
import { Box } from '../../../../packages/components/src/Box';
import { Stack } from '../../../../packages/components/src/Stack';
import Accessibility from '../components/home/Accessibility';
import AgentFacts from '../components/home/AgentFacts';
import Inside from '../components/home/Inside';
import Opening from '../components/home/Opening';
import Start from '../components/home/Start';
import TokenChain from '../components/home/TokenChain';
import SiteFooter from '../components/SiteFooter';
import './index.css';

export default function Home(): React.ReactElement {
  return (
    <Layout description="Buttons, forms, menus and the other parts an app needs. Free to use, and explained in plain words.">
      <main>
        <Opening />
        <Inside />
        <TokenChain />
        <Accessibility />
        <AgentFacts />
        <Start />
        {/* The build joins the two paddings of a Box, so one without the other gets lost. */}
        <Box paddingX={{ base: 'spacing-layout-page-gutter', large: 'spacing-layout-edge' }} paddingY="spacing-0">
          <Stack align="center">
            <Box width="full" maxWidth="size-container-page">
              <SiteFooter />
            </Box>
          </Stack>
        </Box>
      </main>
    </Layout>
  );
}
