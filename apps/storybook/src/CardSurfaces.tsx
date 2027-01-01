import type { ReactNode } from 'react';
import {
  Accordion,
  AiFeedback,
  AiMessage,
  AiPrompt,
  AiSource,
  Alert,
  AppNavBar,
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  BottomNavigation,
  Box,
  Button,
  ButtonGroup,
  ButtonTimed,
  Calendar,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardMedia,
  Checkbox,
  CheckboxV2,
  Code,
  Combobox,
  DataTable,
  Datepicker,
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
  Divider,
  DndList,
  DurationPicker,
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
  PageControl,
  Pagination,
  Paragraph,
  PaymentCard,
  PhoneInput,
  PinCode,
  ProgressBar,
  ProgressCircle,
  ProgressSteps,
  Radio,
  RadioV2,
  RangeSlider,
  Rating,
  SearchField,
  SegmentedControl,
  Select,
  SideNavigation,
  SlideButton,
  Slider,
  Stack,
  Stepper,
  SystemBanner,
  Table,
  TableGrid,
  TableGridCell,
  TableGridHeader,
  TableGridRow,
  TableSemantic,
  Tabs,
  TabsMotion,
  Tag,
  TagGroup,
  Tbody,
  Td,
  Textarea,
  Th,
  Thead,
  Tile,
  Timepicker,
  TimezonePicker,
  Toggle,
  Tr,
  TreeView,
  type OwnColors,
} from '@superuikit/components';
import { FolderIcon, NotificationsIcon } from '@superuikit/icons';
import { pictureUrl } from './Placeholder';
import './CardSurfaces.css';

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
  'Boxes deep in a row': (
    <List>
      <ListItem endEnhancer={<Box><Box background="color-background-muted">End</Box></Box>}><Box><Box background="color-background-muted">Box</Box></Box></ListItem>
      <ListItem><Box><Box><Box><Box background="color-background-muted">Box in three boxes</Box></Box></Box></Box></ListItem>
      <ListItem><ListItemLabel description={<Box><Box background="color-background-muted">Description</Box></Box>}><Box><Box background="color-background-muted">Name</Box></Box></ListItemLabel></ListItem>
      <ListItem><Paragraph>Text <Box as="span" background="color-background-muted">box in a text</Box></Paragraph></ListItem>
      <ListItem><Box color="color-text-inverse" background="color-background-inverse"><Box background="color-background-inverse">Box in a dark box</Box></Box></ListItem>
      <ListHeading heading={<Box><Box background="color-background-muted">Heading</Box></Box>} />
      <li><Box background="color-background-muted">Box in a plain row</Box></li>
      <li><Stack><Box><Box background="color-background-muted">Deep in a plain row</Box></Box></Stack></li>
    </List>
  ),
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
  'Row with colors of its own': (
    <List>
      <li><Box background="color-background-muted" color="color-text-default" padding="spacing-8">Box <Link href="#x">link</Link></Box></li>
      <ListItem className="card-surfaces-own-row" endEnhancer={<Link href="#x">Link</Link>}><ListItemLabel description={<Paragraph>Text</Paragraph>}>Name</ListItemLabel></ListItem>
      <ListHeading className="card-surfaces-own-row" heading="Costs" endEnhancer={<Button size="small" kind="tertiary">Quiet</Button>} />
      <ListItem className="card-surfaces-own-row" endEnhancer={<Button size="small">Main</Button>}><Button size="small" kind="tertiary">Quiet</Button></ListItem>
      <ListItem className="card-surfaces-own-row" endEnhancer={<Button size="small" kind="minimal">Minimal</Button>}><Button size="small">Main</Button><Button size="small" kind="secondary">Gray</Button></ListItem>
      <ListItem className="card-surfaces-own-row"><Button size="small" kind="dangerPrimary">Danger</Button><Button size="small" kind="dangerSecondary">Quiet danger</Button><Button size="small" kind="dangerTertiary">Quietest danger</Button></ListItem>
      <ListItem className="card-surfaces-own-row" onClick={doNothing}>Row that opens</ListItem>
      <ListItem className="card-surfaces-own-row" disabled endEnhancer={<Label>Label at the end</Label>}><ListItemLabel description={<Paragraph>Text</Paragraph>}><Label>Label</Label></ListItemLabel></ListItem>
    </List>
  ),
  'Surfaces in a row': (
    <List>
      <ListItem endEnhancer={<Input aria-label="Name" defaultValue="Ada" />}><ListItemLabel description={<Box background="color-background-muted">Box</Box>}>Name <Code>code</Code></ListItemLabel></ListItem>
      <ListItem endEnhancer={<Tag variant="info">Tag</Tag>}><Paragraph>Text <Code>code</Code></Paragraph></ListItem>
      <ListItem><Box background="color-surface-raised">{words}</Box></ListItem>
      <ListItem>{plainCard}</ListItem>
    </List>
  ),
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
  TimezonePicker: <TimezonePicker aria-label="Timezone" value="Europe/Paris" onChange={doNothing} />,
  DurationPicker: <DurationPicker aria-label="Duration" defaultValue={90} />,
  ButtonGroup: <ButtonGroup selected={0} aria-label="Size"><Button>Small</Button><Button>Large</Button></ButtonGroup>,
  ButtonTimed: <ButtonTimed initialTime={600} onTimeout={doNothing}>Undo</ButtonTimed>,
  AvatarGroup: <AvatarGroup max={2}><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /></AvatarGroup>,
  'AiMessage in a box': (
    <Box background="color-surface-raised">
      <AiMessage name="Help" actions={<AiFeedback />}>It takes 3 days. <AiSource number={1} title="Delivery" href="#x" /></AiMessage>
    </Box>
  ),
  Timepicker: <Timepicker aria-label="Time" />,
  'Calendar in a box': <Box background="color-surface-raised"><Calendar aria-label="Day" defaultValue={new Date(2026, 2, 12)} /></Box>,
  'Accordion in a box': <Box background="color-surface-raised"><Accordion items={[{ title: 'Question', content: 'Answer' }]} defaultExpanded={[0]} /></Box>,
  'Choices in a box': (
    <Box background="color-surface-raised">
      <Checkbox>Remember me</Checkbox>
      <CheckboxV2>Remember me</CheckboxV2>
      <Radio value="a">Small</Radio>
      <RadioV2 value="b">Large</RadioV2>
      <Toggle checked onChange={doNothing}>Wifi</Toggle>
      <Slider aria-label="Volume" defaultValue={40} />
      <RangeSlider aria-label="Price" value={[20, 60]} onChange={doNothing} />
      <Rating aria-label="Rating" value={3} onChange={doNothing} />
      <Stepper aria-label="Guests" defaultValue={2} />
    </Box>
  ),
  'Steps and pages in a box': (
    <Box background="color-surface-raised">
      <Tabs aria-label="Views" activeValue="a" onChange={doNothing} tabs={[{ value: 'a', label: 'Overview', content: 'Content' }, { value: 'b', label: 'Settings', content: 'Content' }]} />
      <TabsMotion aria-label="More views" activeKey="a" onChange={doNothing} tabs={[{ key: 'a', label: 'Overview' }, { key: 'b', label: 'Settings' }]} />
      <Pagination totalPages={3} currentPage={2} onChange={doNothing} />
      <PageControl numPages={3} currentPage={1} onChange={doNothing} />
      <ProgressSteps steps={[{ label: 'Account' }, { label: 'Payment' }]} currentStep={1} />
      <ProgressCircle label="Storage" value={40} showValue />
      <TreeView aria-label="Folders" items={[{ id: '1', label: 'Photos', isExpanded: true, children: [{ id: '2', label: 'June' }] }]} />
    </Box>
  ),
  'Table in a box': <Box background="color-surface-raised"><DataTable caption="Projects" columns={[{ key: 'name', title: 'Name', sortable: true }]} data={[{ id: '1', name: 'Site' }]} /></Box>,
  'Other tables in a box': (
    <Box background="color-surface-raised">
      <Table caption="Sales" striped><Thead><Tr><Th scope="col">Month</Th></Tr></Thead><Tbody><Tr><Td>May</Td></Tr><Tr><Td>June</Td></Tr></Tbody></Table>
      <TableSemantic striped><thead><tr><th>Month</th></tr></thead><tbody><tr><td>May</td></tr><tr><td>June</td></tr></tbody></TableSemantic>
      <TableGrid columns="1fr 1fr" aria-label="Events"><TableGridRow><TableGridHeader>Event</TableGridHeader><TableGridHeader>Day</TableGridHeader></TableGridRow><TableGridRow><TableGridCell>Demo</TableGridCell><TableGridCell>Monday</TableGridCell></TableGridRow></TableGrid>
    </Box>
  ),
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
      <CardBody hasPadding={false}>
        <List>
          <ListHeading heading={<>Costs <Link href="#x">Link</Link></>} subHeading={<Paragraph>June</Paragraph>} endEnhancer={<Link href="#x">All</Link>} endEnhancerDescription="4 rows" />
          <ListItem endEnhancer={<Label>Label at the end</Label>}><Label>Label</Label></ListItem>
          <ListItem endEnhancer={<Paragraph>Text at the end</Paragraph>}><Paragraph>Text <Link href="#x">link</Link> <strong>bold <Link href="#x">link</Link></strong></Paragraph></ListItem>
          <ListItem endEnhancer={<ListItemLabel description={<Link href="#x">Link</Link>}><Paragraph>Text</Paragraph></ListItemLabel>}>
            <ListItemLabel description={<>By <Link href="#x">Ada</Link> <Label>Label</Label></>}><Link href="#x">Name</Link></ListItemLabel>
          </ListItem>
          <ListHeading heading={<Box>Heading in a box</Box>} />
          <ListItem endEnhancer={<Box>End in a box</Box>}><ListItemLabel description={<Box>Description in a box</Box>}><Box>Name in a box</Box></ListItemLabel></ListItem>
          <ListItem><Box>Words in a box</Box></ListItem>
          <ListItem disabled endEnhancer={<Paragraph>Text in a disabled row</Paragraph>}><Link href="#x">Link in a disabled row</Link></ListItem>
          <ListItem href="#x" endEnhancer={<><Button size="small">Main</Button><Button size="small" kind="tertiary">Quiet</Button></>}><Link href="#x">Link in a row that opens</Link></ListItem>
          <ListItem control={<Checkbox />}><Paragraph>Text in a row to choose</Paragraph></ListItem>
        </List>
      </CardBody>
      <CardBody>
        Words of your own <strong>and bold <Link href="#x">link</Link></strong>
        <Heading level={4} styleLevel={6}>Title</Heading>
        <Paragraph>Text with a <Link href="#x">link</Link> and <strong>a bold <Link href="#x">link</Link></strong></Paragraph>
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
    <Card colors={colors}>
      <CardHeader heading={<>Heading <Link href="#x">link</Link></>} paragraph={<strong>Bold <Link href="#x">link</Link></strong>}>
        <List><ListItem artwork={<FolderIcon />} endEnhancer="$1">Row in the header</ListItem></List>
        <ProgressBar value={40} showLabel aria-label="Done" />
      </CardHeader>
      <CardMedia><Paragraph>Text in the media <Link href="#x">link</Link></Paragraph><Link href="#x">Link in the media</Link></CardMedia>
      <CardMedia onPlay={doNothing} alt="Boat"><img src={pictureUrl} alt="" /></CardMedia>
    </Card>
    <Card colors={colors} clickable onClick={doNothing} isSelected><CardHeader heading="Selected" /></Card>
    <Card colors={colors} isLoading><CardHeader eyebrow heading amount paragraph illustration /><CardBody /><CardFooter /></Card>
  </>
);
