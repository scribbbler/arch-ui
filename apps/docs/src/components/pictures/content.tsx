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
import { nothing, type Pictures } from './types';

const block = <Box className="docs-picture__block" background="color-background-inverse" radius="radius-component-sm" />;

const firings = (
  <Table caption="Firings">
    <Thead>
      <Tr>
        <Th scope="col">Firing</Th>
        <Th scope="col">Cone</Th>
        <Th scope="col">Day</Th>
      </Tr>
    </Thead>
    <Tbody>
      <Tr>
        <Td>Bisque</Td>
        <Td>04</Td>
        <Td>Tuesday</Td>
      </Tr>
      <Tr>
        <Td>Glaze</Td>
        <Td>6</Td>
        <Td>Friday</Td>
      </Tr>
      <Tr>
        <Td>Raku</Td>
        <Td>06</Td>
        <Td>Sunday</Td>
      </Tr>
    </Tbody>
  </Table>
);

/** Content, finding your way, page layout, tables, maps and AI. */
export const content: Pictures = {
  accordion: {
    show: () => (
      <Accordion
        defaultExpanded={[0]}
        items={[
          { title: 'How do I wash it?', content: 'By hand, with warm water.' },
          { title: 'What if it breaks?', content: '' },
        ]}
      />
    ),
  },
  avatar: {
    show: () => (
      <Inline gap="spacing-component-md">
        <Avatar name="Ada Park" />
        <Avatar name="Bo Lindqvist" />
        <Avatar />
      </Inline>
    ),
  },
  badge: {
    show: () => (
      <Inline gap="spacing-component-md">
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
        <CardHeader>Wheel throwing</CardHeader>
        <CardBody>Friday, 18:00. Clay and an apron are included.</CardBody>
      </Card>
    ),
  },
  carousel: {
    isFull: true,
    show: () => (
      <div className="docs-picture__row">
        {['First bowls', 'Glazing', 'Raku', 'Mugs'].map((name) => (
          <Card key={name}>
            <CardHeader>{name}</CardHeader>
            <CardBody>Friday, 18:00</CardBody>
          </Card>
        ))}
      </div>
    ),
  },
  divider: {
    show: () => (
      <Stack gap="spacing-component-md">
        <span>Bisque firing, Tuesday</span>
        <Divider />
        <span>Glaze firing, Friday</span>
      </Stack>
    ),
  },
  'draggable-list': {
    show: () => (
      <DndList
        aria-label="Steps"
        onChange={nothing}
        items={[
          { id: 'wedge', label: 'Wedge the clay' },
          { id: 'center', label: 'Center it' },
          { id: 'open', label: 'Open it up' },
        ]}
      />
    ),
  },
  list: {
    show: () => (
      <List>
        <ListItem artwork={<ScheduleIcon />}>
          <ListItemLabel description="Friday, 18:00">Wheel throwing</ListItemLabel>
        </ListItem>
        <ListItem artwork={<ScheduleIcon />}>
          <ListItemLabel description="Sunday, all day">Open studio</ListItemLabel>
        </ListItem>
      </List>
    ),
  },
  'list-item': {
    show: () => (
      <List>
        <ListItem artwork={<ScheduleIcon />} endEnhancer={<Button size="mini" kind="secondary">Book</Button>}>
          <ListItemLabel description="Friday, 18:00">Wheel throwing</ListItemLabel>
        </ListItem>
      </List>
    ),
  },
  'section-heading': {
    show: () => (
      <SectionHeading
        title="This week"
        description="Book by noon the day before."
        endEnhancer={
          <Button kind="secondary" size="compact">
            See all
          </Button>
        }
      />
    ),
  },
  tag: {
    show: () => (
      <Inline gap="spacing-component-sm">
        <Tag>Stoneware</Tag>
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
          { key: 'dates', label: 'Your dates', icon: <CalendarMonthIcon /> },
          { key: 'you', label: 'You', icon: <PersonIcon /> },
        ]}
      />
    ),
  },
  breadcrumbs: { show: () => <Breadcrumbs items={[{ label: 'Shop', href: '#' }, { label: 'Clay', href: '#' }, { label: 'Raku' }]} /> },
  link: { show: () => <Link href="#">See the opening hours</Link> },
  'mobile-header': {
    isFull: true,
    show: () => (
      <MobileHeader title="Blue bowl" onBack={nothing} actions={[{ label: 'Share', icon: <ShareIcon />, onClick: nothing }]} />
    ),
  },
  'navigation-header': {
    isFull: true,
    isWide: true,
    show: () => (
      <HeaderNavigation>
        <HeaderNavigationLeft>
          <strong>Kiln Street</strong>
        </HeaderNavigationLeft>
        <HeaderNavigationRight>
          <Button size="compact" kind="tertiary">
            Classes
          </Button>
          <Button size="compact">Sign in</Button>
        </HeaderNavigationRight>
      </HeaderNavigation>
    ),
  },
  'page-controls': { show: () => <PageControl numPages={5} currentPage={2} onChange={nothing} /> },
  pagination: { show: () => <Pagination aria-label="Classes" totalPages={4} currentPage={2} onChange={nothing} /> },
  'side-navigation': {
    show: () => (
      <SideNavigation
        aria-label="Studio"
        activeItemId="classes"
        onChange={nothing}
        items={[
          { itemId: 'home', title: 'Home', icon: <HomeIcon /> },
          { itemId: 'classes', title: 'Classes', icon: <CalendarMonthIcon /> },
          { itemId: 'teachers', title: 'Teachers', icon: <PersonIcon /> },
        ]}
      />
    ),
  },
  tabs: {
    show: () => (
      <Tabs
        aria-label="Studio"
        activeValue="classes"
        onChange={nothing}
        tabs={[
          { value: 'classes', label: 'Classes', content: 'Twelve classes this week.' },
          { value: 'teachers', label: 'Teachers', content: '' },
          { value: 'kilns', label: 'Kilns', content: '' },
        ]}
      />
    ),
  },
  'top-navigation': {
    isFull: true,
    isWide: true,
    show: () => (
      <AppNavBar
        aria-label="Studio"
        title="Kiln Street"
        items={[
          { label: 'Classes', href: '#', active: true },
          { label: 'Shop', href: '#' },
          { label: 'About us', href: '#' },
        ]}
      />
    ),
  },
  'tree-view': {
    show: () => (
      <TreeView
        aria-label="Recipes"
        showGuides
        selectedId="celadon"
        items={[
          {
            id: 'glazes',
            label: 'Glazes',
            isExpanded: true,
            children: [
              { id: 'celadon', label: 'Celadon' },
              { id: 'shino', label: 'Shino' },
            ],
          },
          { id: 'clays', label: 'Clays', children: [{ id: 'raku', label: 'Raku' }] },
        ]}
      />
    ),
  },

  box: {
    show: () => (
      <Box padding="spacing-component-xl" background="color-background-muted" radius="radius-component-md">
        Bring an apron.
      </Box>
    ),
  },
  grid: {
    show: () => (
      <Grid columns={3} gap="spacing-component-md">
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
        <LayoutHeader>Kiln Street</LayoutHeader>
        <LayoutSidebar aria-label="Pages">Classes</LayoutSidebar>
        <LayoutContent>The classes of this week</LayoutContent>
      </Layout>
    ),
  },
  stack: {
    show: () => (
      <Stack gap="spacing-component-md">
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
        title="Bookings by class"
        summary="Wheel throwing is booked most."
        data={[
          { name: 'Wheel', bookings: 58 },
          { name: 'By hand', bookings: 36 },
          { name: 'Glazing', bookings: 25 },
        ]}
        x="name"
        xName="Class"
        y={[{ key: 'bookings', name: 'Bookings' }]}
      />
    ),
  },
  'data-table': {
    isWide: true,
    show: () => (
      <Stack gap="spacing-component-md">
        <Inline gap="spacing-component-sm">
          <Button size="compact" kind="secondary">
            Filter
          </Button>
          <Tag>Large kiln</Tag>
        </Inline>
        {firings}
      </Stack>
    ),
  },
  'long-list': {
    isFull: true,
    show: () => (
      <List>
        {[4811, 4812, 4813, 4814, 4815].map((number) => (
          <ListItem key={number}>
            <ListItemLabel>Glaze test {number}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    ),
  },
  table: { isWide: true, show: () => firings },
  'table-data': {
    show: () => (
      <Stack gap="spacing-component-sm">
        <strong>2 of 48 glazes</strong>
        <span>Celadon, green, cone 10</span>
        <span>Moss, green, cone 6</span>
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
        <MapMarker hasOutline label="Studio" position={{ x: 180, y: 150 }} />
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
        <MapMarker hasOutline label="Studio" position={{ x: 260, y: 150 }} />
      </PictureMap>
    ),
  },

  'ai-chat': {
    isWide: true,
    show: () => (
      <AiStart
        level={3}
        title="Ask the studio helper"
        description="It knows our classes and kiln times."
        suggestions={['Which class is best for a beginner?']}
        onSelect={nothing}
      />
    ),
  },
  'ai-feedback': { show: () => <AiFeedback /> },
  'ai-message': {
    isWide: true,
    show: () => (
      <Stack gap="spacing-component-lg">
        <AiMessage from="person">Which clay is best for mugs?</AiMessage>
        <AiMessage name="Studio helper">Stoneware is a good choice. It holds heat well.</AiMessage>
      </Stack>
    ),
  },
  'ai-prompt': { show: () => <AiPrompt label="Ask about classes" onSend={nothing} /> },
  'ai-source': {
    show: () => (
      <AiSourceList items={[{ title: 'Firing guide', href: '#', detail: 'Studio handbook, page 12' }]} />
    ),
  },
};
