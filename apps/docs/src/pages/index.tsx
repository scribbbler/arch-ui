import React, { useState } from 'react';
import Layout from '@theme/Layout';
import { Box } from '../../../../packages/components/src/Box';
import { Stack } from '../../../../packages/components/src/Stack';
import { LightTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import AgentFacts from '../components/home/AgentFacts';
import type { HomeAccent } from '../components/home/AccentPicker';
import Opening from '../components/home/Opening';
import StartCards from '../components/home/StartCards';
import StudioScreen from '../components/home/StudioScreen';
import SystemCards from '../components/home/SystemCards';
import SiteFooter from '../components/SiteFooter';
import './index.css';

export default function Home(): React.ReactElement {
  /* The glaze of the pot is the accent of the whole page. */
  const [accent, setAccent] = useState<HomeAccent>('black');
  return (
    <Layout description="Buttons, forms, menus and the other parts an app needs. Free to use, and explained in plain words.">
      <ThemeProvider theme={LightTheme} accent={accent}>
        <main>
          <Opening accent={accent} onAccent={setAccent} />
          <SystemCards />
          <StudioScreen accent={accent} onAccent={setAccent} />
          <AgentFacts />
          <StartCards />
          {/* The build joins the two paddings of a Box, so one without the other gets lost. */}
          <Box paddingX={{ base: 'spacing-layout-page-gutter', large: 'spacing-layout-edge' }} paddingY="spacing-0">
            <Stack align="center">
              <Box width="full" maxWidth="size-container-page">
                <SiteFooter />
              </Box>
            </Stack>
          </Box>
        </main>
      </ThemeProvider>
    </Layout>
  );
}
