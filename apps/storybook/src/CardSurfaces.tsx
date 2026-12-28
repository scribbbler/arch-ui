import type { ReactNode } from 'react';
import {
  Accordion,
  AiMessage,
  AiPrompt,
  Alert,
  AppNavBar,
  Avatar,
  Badge,
  Banner,
  BottomNavigation,
  Box,
  Button,
  Calendar,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Code,
  Combobox,
  DataTable,
  Datepicker,
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
  Divider,
  DndList,
  EmptyState,
  FileUpload,
  FloatingButton,
  HeaderNavigation,
  HeaderNavigationLeft,
  Heading,
  Input,
  Label,
  Link,
  List,
  ListHeading,
  ListItem,
  ListItemLabel,
  Menu,
  MenuButton,
  MessageCard,
  MobileHeader,
  Notification,
  Paragraph,
  PaymentCard,
  PhoneInput,
  PinCode,
  ProgressBar,
  SearchField,
  SegmentedControl,
  Select,
  SideNavigation,
  SlideButton,
  SystemBanner,
  Tag,
  TagGroup,
  Textarea,
  Tile,
  Timepicker,
  type OwnColors,
} from '@superuikit/components';
import { FolderIcon, NotificationsIcon } from '@superuikit/icons';
import { pictureUrl } from './Placeholder';

/* What people put in a card with its own colors. visual-tests/card-own-colors.spec.ts measures it. */

const doNothing = () => {};

export const cardColors: Record<'dark' | 'light', OwnColors> = {
  dark: { background: '#0b1f4d', text: '#ffffff' },
  light: { background: '#fff4ec', text: '#7a2e1d' },
};

/** Words in the usual parts of the library, which take their color from the theme. */
const words = (
  <>
    <Heading level={4} styleLevel={6}>Heading</Heading>
    <Paragraph>
      Text with a <Link href="#x">link</Link> and <Code>code</Code>
    </Paragraph>
    <Label>Label</Label>
    <List>
      <ListItem endEnhancer="$1" onClick={doNothing}>Row</ListItem>
      <ListItem><ListItemLabel description="Detail">Name</ListItemLabel></ListItem>
    </List>
    <ProgressBar value={40} showLabel aria-label="Done" />
    <Button size="small">Main</Button>
    <Button size="small" kind="tertiary">Quiet</Button>
    <Button size="small" kind="minimal">Minimal</Button>
  </>
);

const plainCard = (
  <Card>
    <CardHeader eyebrow="Small line" heading="Plain card" amount="$40" paragraph="Text" onClose={doNothing} />
    <CardBody>{words}</CardBody>
    <CardFooter>
      <Button size="small">Main</Button>
      <Button size="small" kind="tertiary">Quiet</Button>
    </CardFooter>
  </Card>
);

/** Everything with a background of its own. In a body of a card, one by one. */
export const surfaces: Record<string, ReactNode> = {
  Card: plainCard,
  'Card that is selected': <Card clickable onClick={doNothing} isSelected><CardHeader heading="Selected" /></Card>,
  'Card with a picture behind it': (
    <Card backgroundImage={pictureUrl}>
      <CardHeader eyebrow="Small line" heading="Picture" paragraph={<>Text <Link href="#x">link</Link></>} onClose={doNothing} />
      <CardFooter><Button size="small">Main</Button><Button size="small" kind="tertiary">Quiet</Button></CardFooter>
    </Card>
  ),
  'Card in a text': <Paragraph as="div">{plainCard}</Paragraph>,
  Box: <Box background="color-surface-raised" padding="spacing-16">{words}</Box>,
  'Box in a row': <List><ListItem endEnhancer={<Box background="color-background-muted">Box</Box>}><Box background="color-background-muted">Box</Box></ListItem></List>,
  'Someone’s own box': (
    <section style={{ background: 'var(--color-surface-raised)', color: 'var(--color-text-default)' }}>
      Words {words}
    </section>
  ),
  'Someone’s own box in a text': (
    <Paragraph>
      Words <span style={{ background: 'var(--color-background-muted)', color: 'var(--color-text-default)' }}>own <Link href="#x">link</Link></span>
    </Paragraph>
  ),
  Tile: <Tile label="Tile" description="Description" onChange={doNothing} />,
  'Tile with texts': <Tile onChange={doNothing}><Heading level={4} styleLevel={6}>Heading</Heading><Paragraph>Text</Paragraph></Tile>,
  Alert: <Alert title="Alert" description={<><Paragraph>Text</Paragraph><Link href="#x">Link</Link></>} actionText="Action" onAction={doNothing} onClose={doNothing} />,
  'Alert, strong': <Alert emphasis="strong" variant="danger" title="Alert" description="Text" onClose={doNothing} />,
  Banner: <Banner title="Banner" onClose={doNothing}>Text <Link href="#x">link</Link></Banner>,
  Notification: <Notification title="Notification" closeable onClose={doNothing}><Paragraph>Text</Paragraph></Notification>,
  SystemBanner: <SystemBanner actionLabel="Action" onAction={doNothing} onClose={doNothing}>System banner</SystemBanner>,
  MessageCard: <MessageCard heading="Message card" paragraph="Text" buttonLabel="Open" onClick={doNothing} onClose={doNothing} />,
  Tag: <><Tag>Tag</Tag> <Tag onRemove={doNothing}>Tag to remove</Tag> <Tag variant="info">Tag <Link href="#x">link</Link></Tag></>,
  Badge: <><Badge>3</Badge> <Badge variant="info">4</Badge> <Badge emphasis="strong">5</Badge></>,
  'Badge and tag in a row': <List><ListItem endEnhancer={<><Badge>3</Badge><Tag>Tag</Tag></>}>Row</ListItem></List>,
  'Badge in a button': <><Button size="small" kind="tertiary" endEnhancer={<Badge>3</Badge>}>Quiet</Button><Button size="small" endEnhancer={<Badge>3</Badge>}>Main</Button></>,
  Code: <><Code>inline</Code><Code block>block</Code></>,
  'Code in a text': <Paragraph>Text <Code>code</Code></Paragraph>,
  'Buttons of the theme': <><Button size="small" kind="secondary">Gray</Button><Button size="small" accent="blue">Accent</Button><FloatingButton size="small" icon={<FolderIcon />} label="Add" showLabel corner="none" /></>,
  Input: <Input aria-label="Name" clearable defaultValue="Ada" startEnhancer={<FolderIcon />} />,
  'Input that is empty': <Input aria-label="Name" placeholder="Name" />,
  SearchField: <SearchField aria-label="Search" defaultValue="Lamp" />,
  Select: <Select aria-label="Country"><option>Canada</option></Select>,
  Textarea: <Textarea aria-label="Comment" defaultValue="Hello" />,
  PhoneInput: <PhoneInput aria-label="Phone" />,
  PinCode: <PinCode aria-label="Code" value="12" />,
  PaymentCard: <PaymentCard aria-label="Card number" value="4111111111111111" />,
  FileUpload: <FileUpload><Paragraph>Drop a file here</Paragraph></FileUpload>,
  AiPrompt: <AiPrompt label="Ask" isLabelHidden onSend={doNothing} defaultValue="Hello" />,
  'AiMessage of a person': <AiMessage from="person">Which plan?</AiMessage>,
  SegmentedControl: <SegmentedControl aria-label="View" options={[{ id: 'a', label: 'Day' }, { id: 'b', label: 'Week' }]} activeId="a" onChange={doNothing} />,
  Menu: <Menu aria-label="Menu" items={[{ label: 'Edit' }, { label: 'Copy' }]} />,
  Avatar: <Avatar name="Ada Lovelace" />,
  AppNavBar: <AppNavBar title="Workspace" items={[{ label: 'Home', href: '#x', active: true }, { label: 'Files', href: '#x' }]} />,
  SideNavigation: <SideNavigation aria-label="Side" activeItemId="a" items={[{ itemId: 'a', title: 'Inbox', icon: <FolderIcon />, badge: 3 }, { itemId: 'b', title: 'Sent' }]} />,
  BottomNavigation: <BottomNavigation activeKey="a" items={[{ key: 'a', label: 'Home', icon: <FolderIcon /> }, { key: 'b', label: 'Search', icon: <FolderIcon /> }]} />,
  MobileHeader: <MobileHeader title="Settings" onBack={doNothing} />,
  HeaderNavigation: <HeaderNavigation><HeaderNavigationLeft><Link href="#x">Workspace</Link></HeaderNavigationLeft></HeaderNavigation>,
  MenuButton: <MenuButton items={[{ label: 'Edit' }]}>Actions</MenuButton>,
  SlideButton: <SlideButton onConfirm={doNothing}>Slide to pay</SlideButton>,
  DndList: <DndList aria-label="Pages" items={[{ id: '1', label: 'Overview' }, { id: '2', label: 'Orders' }]} />,
  TagGroup: <TagGroup tags={[{ id: '1', label: 'Design' }]} aria-label="Topics" />,
  Combobox: <Combobox aria-label="Country" options={[{ id: 'ca', label: 'Canada' }]} value="ca" onChange={doNothing} inputValue="Canada" onInputChange={doNothing} />,
  Datepicker: <Datepicker aria-label="Day" value={new Date(2026, 2, 12)} onChange={doNothing} />,
  Timepicker: <Timepicker aria-label="Time" />,
  'Calendar in a box': <Box background="color-surface-raised"><Calendar aria-label="Day" defaultValue={new Date(2026, 2, 12)} /></Box>,
  'Accordion in a box': <Box background="color-surface-raised"><Accordion items={[{ title: 'Question', content: 'Answer' }]} defaultExpanded={[0]} /></Box>,
  'Checkbox in a box': <Box background="color-surface-raised"><Checkbox>Remember me</Checkbox></Box>,
  'Table in a box': <Box background="color-surface-raised"><DataTable caption="Projects" columns={[{ key: 'name', title: 'Name', sortable: true }]} data={[{ id: '1', name: 'Site' }]} /></Box>,
  'Empty state in a box': <Box background="color-surface-raised"><EmptyState title="No files" description="Upload one." action={<Button size="small">Upload</Button>} /></Box>,
};

/** The parts of the card itself, and what lies directly in them. All of it takes the color of the card. */
export const ownParts = (colors: OwnColors) => (
  <>
    <Card colors={colors}>
      <CardHeader eyebrow="Small line" eyebrowIcon={<NotificationsIcon />} heading="Heading" amount="$40" paragraph={<>Text <Link href="#x">link</Link></>} onClose={doNothing}>
        <Paragraph size="small">More</Paragraph>
      </CardHeader>
      <CardBody hasPadding={false}>
        <List>
          <ListHeading heading="Costs" subHeading="June" />
          <ListItem artwork={<FolderIcon />} endEnhancer="$1">Row</ListItem>
          <ListItem onClick={doNothing} endEnhancer={<Link href="#x">Change</Link>}><ListItemLabel description="Detail">Name</ListItemLabel></ListItem>
        </List>
      </CardBody>
      <CardBody>
        Words of your own
        <Heading level={4} styleLevel={6}>Title</Heading>
        <Paragraph>Text with a <Link href="#x">link</Link></Paragraph>
        <Label>Label</Label>
        <Divider label="or" />
        <DescriptionList><DescriptionTerm>Term</DescriptionTerm><DescriptionDetail>Detail</DescriptionDetail></DescriptionList>
        <ProgressBar value={40} showLabel aria-label="Done" />
        <Link href="#x">Read more</Link>
      </CardBody>
      <CardFooter>
        <Button size="small">Main</Button>
        <Button size="small" kind="secondary">Gray</Button>
        <Button size="small" kind="tertiary">Quiet</Button>
        <Button size="small" kind="minimal">Minimal</Button>
      </CardFooter>
    </Card>
    <Card colors={colors} clickable onClick={doNothing} isSelected><CardHeader heading="Selected" /></Card>
    <Card colors={colors} isLoading><CardHeader eyebrow heading amount paragraph illustration /><CardBody /><CardFooter /></Card>
  </>
);
