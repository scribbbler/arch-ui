import React from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { LocalCafeIcon } from '@superuikit/icons/LocalCafeIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Accordion } from '../../../../../packages/components/src/Accordion';
import { AiFeedback } from '../../../../../packages/components/src/AiFeedback';
import { AiMessage } from '../../../../../packages/components/src/AiMessage';
import { AiPrompt } from '../../../../../packages/components/src/AiPrompt';
import { AiSourceList } from '../../../../../packages/components/src/AiSource';
import { AiStart } from '../../../../../packages/components/src/AiChat';
import { AppNavBar } from '../../../../../packages/components/src/AppNavBar';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Badge } from '../../../../../packages/components/src/Badge';
import { BottomNavigation } from '../../../../../packages/components/src/BottomNavigation';
import { Box } from '../../../../../packages/components/src/Box';
import { Breadcrumbs } from '../../../../../packages/components/src/Breadcrumbs';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader } from '../../../../../packages/components/src/Card';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Divider } from '../../../../../packages/components/src/Divider';
import { DndList } from '../../../../../packages/components/src/DndList';
import { Grid } from '../../../../../packages/components/src/Grid';
import { HeaderNavigation, HeaderNavigationLeft, HeaderNavigationRight } from '../../../../../packages/components/src/HeaderNavigation';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Layout, LayoutContent, LayoutHeader, LayoutSidebar } from '../../../../../packages/components/src/Layout';
import { Link } from '../../../../../packages/components/src/Link';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { LocationDot } from '../../../../../packages/components/src/LocationDot';
import { MapControls } from '../../../../../packages/components/src/MapControls';
import { MapLabel } from '../../../../../packages/components/src/MapLabel';
import { MapMarker } from '../../../../../packages/components/src/MapMarker';
import { MapRoute } from '../../../../../packages/components/src/MapRoute';
import { MobileHeader } from '../../../../../packages/components/src/MobileHeader';
import { PageControl } from '../../../../../packages/components/src/PageControl';
import { Pagination } from '../../../../../packages/components/src/Pagination';
import { PlaceMarker } from '../../../../../packages/components/src/PlaceMarker';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { SideNavigation } from '../../../../../packages/components/src/SideNavigation';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../../packages/components/src/Table';
import { Tabs } from '../../../../../packages/components/src/Tabs';
import { Tag } from '../../../../../packages/components/src/Tag';
import { TreeView } from '../../../../../packages/components/src/TreeView';
import { PictureMap } from '../../../../../packages/components/src/test-utils/PictureMap';
import { ExampleBadge } from '../ExampleBadge';
import { nothing, type Pictures } from './types';

const block = <Box className="docs-picture__block" background="color-background-inverse" radius="radius-component-small" />;

const orders = (
  <Table caption="Orders">
    <Thead>
      <Tr>
        <Th scope="col">Order</Th>
        <Th scope="col">Status</Th>
        <Th scope="col">Day</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>1041</Td>
        <Td>Paid</Td>
        <Td>Tuesday</Td>
      </Tr>
      <Tr>
        <Td>1042</Td>
        <Td>Sent</Td>
        <Td>Friday</Td>
      </Tr>
      <Tr>
        <Td>1043</Td>
        <Td>Overdue</Td>
        <Td>Sunday</Td>
      </Tr>
    </Tbody>
  </Table>
);

/** Content display, navigation, layout, tables, maps and AI. */
export const content: Pictures = {
  accordion: {
    show: () => (
      <Accordion
        defaultExpanded={[0]}
        items={[
          { title: 'When will it arrive?', content: 'In two or three days.' },
          { title: 'Can I send it back?', content: '' },
        ]}
      />
    ),
  },
  avatar: {
    show: () => (
      <Inline gap="spacing-component-medium">
        <Avatar name="Ada Reed" />
        <Avatar name="Omar Haddad" />
        <Avatar />
      </Inline>
    ),
  },
  badge: {
    show: () => (
      <Inline gap="spacing-component-medium">
        <Badge variant="success">Open</Badge>
        <Badge variant="danger" emphasis="strong">
          3
        </Badge>
        <Badge>12</Badge>
      </Inline>
    ),
  },
  card: {
    show: () => (
      <Card>
        <CardHeader
          heading="Team meeting"
          paragraph="Friday, 10 AM"
          illustration={<ExampleBadge name="calendar" size={56} />}
        />
      </Card>
    ),
  },
  carousel: {
    isFull: true,
    show: () => (
      <div className="docs-picture__row">
        {['Beach', 'City', 'Forest', 'Garden'].map((name) => (
          <Card key={name}>
            <CardHeader>{name}</CardHeader>
            <CardBody>12 photos</CardBody>
          </Card>
        ))}
      </div>
    ),
  },
  divider: {
    show: () => (
      <Stack gap="spacing-component-medium">
        <span>Project review, Tuesday</span>
        <Divider />
        <span>Team meeting, Friday</span>
      </Stack>
    ),
  },
  'draggable-list': {
    show: () => (
      <DndList
        aria-label="Steps"
        onChange={nothing}
        items={[
          { id: 'draft', label: 'Write a draft' },
          { id: 'review', label: 'Ask for a review' },
          { id: 'publish', label: 'Publish' },
        ]}
      />
    ),
  },
  list: {
    show: () => (
      <List>
        <ListItem artwork={<ScheduleIcon />}>
          <ListItemLabel description="Tuesday, 2 PM">Project review</ListItemLabel>
        </ListItem>
        <ListItem artwork={<ScheduleIcon />}>
          <ListItemLabel description="Friday, 10 AM">Team meeting</ListItemLabel>
        </ListItem>
      </List>
    ),
  },
  'list-item': {
    show: () => (
      <List>
        <ListItem artwork={<ScheduleIcon />} endEnhancer={<Button size="xsmall" kind="secondary">Join</Button>}>
          <ListItemLabel description="Friday, 10 AM">Team meeting</ListItemLabel>
        </ListItem>
      </List>
    ),
  },
  'section-heading': {
    show: () => (
      <SectionHeading
        title="This week"
        description="Three meetings and two deadlines."
        endEnhancer={
          <Button kind="secondary" size="small">
            See all
          </Button>
        }
      />
    ),
  },
  tag: {
    show: () => (
      <Inline gap="spacing-component-small">
        <Tag>Office</Tag>
        <Tag variant="success">In stock</Tag>
        <Tag variant="warning">Last two</Tag>
      </Inline>
    ),
  },

  'bottom-navigation': {
    isFull: true,
    show: () => (
      <BottomNavigation
        aria-label="App"
        activeKey="home"
        onChange={nothing}
        items={[
          { key: 'home', label: 'Home', icon: <HomeIcon filled /> },
          { key: 'dates', label: 'Calendar', icon: <CalendarMonthIcon /> },
          { key: 'you', label: 'You', icon: <PersonIcon /> },
        ]}
      />
    ),
  },
  breadcrumbs: { show: () => <Breadcrumbs items={[{ label: 'Files', href: '#' }, { label: 'Photos', href: '#' }, { label: 'Summer' }]} /> },
  link: { show: () => <Link href="#">See the opening hours</Link> },
  'mobile-header': {
    isFull: true,
    show: () => (
      <MobileHeader title="Order 1042" onBack={nothing} actions={[{ label: 'Share', icon: <ShareIcon />, onClick: nothing }]} />
    ),
  },
  'navigation-header': {
    isFull: true,
    isWide: true,
    show: () => (
      <HeaderNavigation>
        <HeaderNavigationLeft>
          <strong>My app</strong>
        </HeaderNavigationLeft>
        <HeaderNavigationRight>
          <Button size="small" kind="tertiary">
            Projects
          </Button>
          <Button size="small">Sign in</Button>
        </HeaderNavigationRight>
      </HeaderNavigation>
    ),
  },
  'page-controls': { show: () => <PageControl numPages={5} currentPage={2} onChange={nothing} /> },
  pagination: { show: () => <Pagination totalPages={4} currentPage={2} onChange={nothing} /> },
  'side-navigation': {
    show: () => (
      <SideNavigation
        aria-label="Main"
        activeItemId="projects"
        onChange={nothing}
        items={[
          { itemId: 'home', title: 'Home', icon: <HomeIcon /> },
          { itemId: 'projects', title: 'Projects', icon: <CalendarMonthIcon />, activeIcon: <CalendarMonthIcon filled /> },
          { itemId: 'people', title: 'People', icon: <PersonIcon /> },
        ]}
      />
    ),
  },
  tabs: {
    show: () => (
      <Tabs
        aria-label="Project"
        activeValue="tasks"
        onChange={nothing}
        tabs={[
          { value: 'tasks', label: 'Tasks', content: 'Twelve tasks this week.' },
          { value: 'files', label: 'Files', content: '' },
          { value: 'people', label: 'People', content: '' },
        ]}
      />
    ),
  },
  'top-navigation': {
    isFull: true,
    isWide: true,
    show: () => (
      <AppNavBar
        aria-label="Main"
        title="My app"
        items={[
          { label: 'Projects', href: '#', active: true },
          { label: 'Reports', href: '#' },
          { label: 'Settings', href: '#' },
        ]}
      />
    ),
  },
  'tree-view': {
    show: () => (
      <TreeView
        aria-label="Files"
        showGuides
        selectedId="summer"
        items={[
          {
            id: 'photos',
            label: 'Photos',
            isExpanded: true,
            children: [
              { id: 'summer', label: 'Summer' },
              { id: 'team', label: 'Team' },
            ],
          },
          { id: 'invoices', label: 'Invoices', children: [{ id: 'march', label: 'March' }] },
        ]}
      />
    ),
  },

  box: {
    show: () => (
      <Box padding="spacing-component-xlarge" background="color-background-muted" radius="radius-component-medium">
        Your trial ends on Friday.
      </Box>
    ),
  },
  grid: {
    show: () => (
      <Grid columns={3} gap="spacing-component-medium">
        {[1, 2, 3, 4, 5, 6].map((number) => (
          <React.Fragment key={number}>{block}</React.Fragment>
        ))}
      </Grid>
    ),
  },
  layout: {
    isWide: true,
    show: () => (
      <Layout className="docs-picture__layout">
        <LayoutHeader>My app</LayoutHeader>
        <LayoutSidebar aria-label="Pages">Projects</LayoutSidebar>
        <LayoutContent>All projects</LayoutContent>
      </Layout>
    ),
  },
  stack: {
    show: () => (
      <Stack gap="spacing-component-medium">
        {block}
        {block}
        {block}
      </Stack>
    ),
  },

  charts: {
    isWide: true,
    show: () => (
      <BarChart
        title="Orders by country"
        summary="Most orders come from Spain."
        data={[
          { name: 'Spain', orders: 58 },
          { name: 'Japan', orders: 36 },
          { name: 'Kenya', orders: 25 },
        ]}
        x="name"
        xName="Country"
        y={[{ key: 'orders', name: 'Orders' }]}
      />
    ),
  },
  'data-table': {
    isWide: true,
    show: () => (
      <Stack gap="spacing-component-medium">
        <Inline gap="spacing-component-small">
          <Button size="small" kind="secondary">
            Filter
          </Button>
          <Tag>This week</Tag>
        </Inline>
        {orders}
      </Stack>
    ),
  },
  'long-list': {
    isFull: true,
    show: () => (
      <List>
        {[4811, 4812, 4813, 4814, 4815].map((number) => (
          <ListItem key={number}>
            <ListItemLabel>Invoice {number}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    ),
  },
  table: { isWide: true, show: () => orders },
  'table-data': {
    show: () => (
      <Stack gap="spacing-component-small">
        <strong>2 of 48 products</strong>
        <span>Desk lamp, green, €45</span>
        <span>Office chair, green, €189</span>
      </Stack>
    ),
  },

  'location-dot': {
    isFull: true,
    show: () => (
      <PictureMap>
        <LocationDot position={{ x: 160, y: 100 }} accuracyRadius={48} heading={60} />
      </PictureMap>
    ),
  },
  'map-controls': {
    isFull: true,
    show: () => (
      <PictureMap>
        <MapControls corner="top-end" onZoomIn={nothing} onZoomOut={nothing} />
      </PictureMap>
    ),
  },
  'map-labels': {
    isFull: true,
    show: () => (
      <PictureMap>
        <MapLabel text="12 min" detail="By the river" icon={<DirectionsWalkIcon />} position={{ x: 150, y: 150 }} isSelected />
      </PictureMap>
    ),
  },
  'map-markers': {
    isFull: true,
    show: () => (
      <PictureMap>
        <PlaceMarker name="Café" icon={<LocalCafeIcon />} position={{ x: 56, y: 60 }} />
        <MapMarker hasOutline label="Library" position={{ x: 180, y: 150 }} />
      </PictureMap>
    ),
  },
  'map-routes': {
    isFull: true,
    show: () => (
      <PictureMap>
        <MapRoute
          variant="chosen"
          points={[
            { x: 40, y: 40 },
            { x: 92, y: 40 },
            { x: 92, y: 150 },
            { x: 260, y: 150 },
          ]}
        />
        <LocationDot position={{ x: 40, y: 40 }} />
        <MapMarker hasOutline label="Library" position={{ x: 260, y: 150 }} />
      </PictureMap>
    ),
  },

  'ai-chat': {
    isWide: true,
    show: () => (
      <AiStart
        level={3}
        title="Ask the help assistant"
        description="It knows our help pages."
        suggestions={['How do I share a file?']}
        onSelect={nothing}
      />
    ),
  },
  'ai-feedback': { show: () => <AiFeedback /> },
  'ai-message': {
    isWide: true,
    show: () => (
      <Stack gap="spacing-component-large">
        <AiMessage from="person">When is the report due?</AiMessage>
        <AiMessage name="Help assistant">On Friday, March 6. Mei still has to review it.</AiMessage>
      </Stack>
    ),
  },
  'ai-prompt': { show: () => <AiPrompt label="Ask about this report" onSend={nothing} /> },
  'ai-source': {
    show: () => (
      <AiSourceList items={[{ title: 'Travel costs', href: '#', detail: 'Staff handbook, page 12' }]} />
    ),
  },
};
