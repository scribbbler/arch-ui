import { DEFAULT_LABELS as aiChat, DEFAULT_START_LABELS as aiStart, DEFAULT_INTRO_LABELS as aiIntro, DEFAULT_LAUNCHER_LABELS as aiLauncher } from '../AiChat/AiChat.labels';
import { DEFAULT_LABELS as aiFeedback } from '../AiFeedback/AiFeedback.labels';
import { DEFAULT_LABELS as aiMessage } from '../AiMessage/AiMessage.labels';
import { DEFAULT_LABELS as aiPrompt, DEFAULT_SUGGESTIONS_LABELS as aiSuggestions } from '../AiPrompt/AiPrompt.labels';
import { DEFAULT_LABELS as aiSource } from '../AiSource/AiSource.labels';
import { DEFAULT_LABELS as alert } from '../Alert/Alert.labels';
import { DEFAULT_LABELS as appNavBar } from '../AppNavBar/AppNavBar.labels';
import { DEFAULT_LABELS as avatar } from '../Avatar/Avatar.labels';
import { AVATAR_GROUP_WORDS as avatarGroup } from '../AvatarGroup/AvatarGroup.labels';
import { DEFAULT_LABELS as banner } from '../Banner/Banner.labels';
import { DEFAULT_LABELS as bottomNavigation } from '../BottomNavigation/BottomNavigation.labels';
import { BREADCRUMBS_WORDS as breadcrumbs } from '../Breadcrumbs/Breadcrumbs.labels';
import { DEFAULT_LABELS as buttonTimed } from '../ButtonTimed/ButtonTimed.labels';
import { DEFAULT_CALENDAR_LABELS as calendar } from '../Calendar/Calendar.labels';
import { DEFAULT_LABELS as card } from '../Card/Card.labels';
import { DEFAULT_LABELS as carousel } from '../Carousel/Carousel.labels';
import { DEFAULT_CHART_LABELS as charts } from '../Charts/Charts.labels';
import { COMBOBOX_WORDS as combobox } from '../Combobox/Combobox.labels';
import { COUNTRY_PICKER_WORDS as countryPicker } from '../CountryPicker/CountryPicker.labels';
import { DEFAULT_LABELS as datatable } from '../DataTable/DataTable.labels';
import { DATEPICKER_WORDS as datepicker } from '../Datepicker/Datepicker.labels';
import { DIALOG_WORDS as dialog } from '../Dialog/Dialog.labels';
import { DEFAULT_LABELS as dndList } from '../DndList/DndList.labels';
import { DEFAULT_LABELS as drawer } from '../Drawer/Drawer.labels';
import { DEFAULT_DURATION_PICKER_LABELS as durationPicker } from '../DurationPicker/DurationPicker.labels';
import { DEFAULT_LABELS as emptyState } from '../EmptyState/EmptyState.labels';
import { DEFAULT_LABELS as fileupload } from '../FileUpload/FileUpload.labels';
import { FILE_UPLOADER_BASIC_WORDS as fileUploaderBasic } from '../FileUploaderBasic/FileUploaderBasic.labels';
import { DEFAULT_FORM_CONTROL_LABELS as formControl, DEFAULT_FORM_COUNTER_LABELS as formCounter } from '../FormControl/FormControl.labels';
import { HEADER_NAVIGATION_WORDS as headerNavigation } from '../HeaderNavigation/HeaderNavigation.labels';
import { DEFAULT_INPUT_LABELS as input } from '../Input/Input.labels';
import { DEFAULT_LABELS as link } from '../Link/Link.labels';
import { DEFAULT_LABELS as list } from '../List/List.labels';
import { DEFAULT_LABELS as locationDot } from '../LocationDot/LocationDot.labels';
import { DEFAULT_LABELS as mapControls } from '../MapControls/MapControls.labels';
import { DEFAULT_LABELS as mapMarker } from '../MapMarker/MapMarker.labels';
import { DEFAULT_MENU_LABELS as menu } from '../Menu/Menu.labels';
import { DEFAULT_LABELS as messageCard } from '../MessageCard/MessageCard.labels';
import { MOBILE_HEADER_WORDS as mobileHeader } from '../MobileHeader/MobileHeader.labels';
import { DEFAULT_LABELS as modal } from '../Modal/Modal.labels';
import { NOTIFICATION_WORDS as notification } from '../Notification/Notification.labels';
import { DEFAULT_UNSAVED_CHANGES_LABELS as unsavedChanges } from '../OverlayCloseButton/OverlayCloseButton.labels';
import { DEFAULT_LABELS as pageControl } from '../PageControl/PageControl.labels';
import { DEFAULT_LABELS as pagination } from '../Pagination/Pagination.labels';
import { PAYMENT_CARD_WORDS as paymentCard } from '../PaymentCard/PaymentCard.labels';
import { PAYMENT_CARD_CODE_WORDS as paymentCardCode } from '../PaymentCardCode/PaymentCardCode.labels';
import { PAYMENT_CARD_EXPIRY_WORDS as paymentCardExpiry } from '../PaymentCardExpiry/PaymentCardExpiry.labels';
import { DEFAULT_LABELS as phoneInput } from '../PhoneInput/PhoneInput.labels';
import { DEFAULT_PIN_CODE_LABELS as pinCode } from '../PinCode/PinCode.labels';
import { DEFAULT_LABELS as placeMarker } from '../PlaceMarker/PlaceMarker.labels';
import { DEFAULT_PROGRESS_BAR_LABELS as progressBar } from '../ProgressBar/ProgressBar.labels';
import { DEFAULT_COUNTDOWN_LABELS as countdown, DEFAULT_PROGRESS_LABELS as progressCircle } from '../ProgressCircle/ProgressCircle.labels';
import { DEFAULT_PROGRESS_STEPS_LABELS as progressSteps } from '../ProgressSteps/ProgressSteps.labels';
import { defaultRangeSliderLabels as rangeSlider } from '../RangeSlider/RangeSlider.labels';
import { DEFAULT_LABELS as rating } from '../Rating/Rating.labels';
import { DEFAULT_SEARCH_FIELD_LABELS as searchField } from '../SearchField/SearchField.labels';
import { DEFAULT_LABELS as sectionHeading } from '../SectionHeading/SectionHeading.labels';
import { SELECT_WORDS as select } from '../Select/Select.labels';
import { DEFAULT_LABELS as sheet } from '../Sheet/Sheet.labels';
import { SIDE_NAVIGATION_WORDS as sideNavigation } from '../SideNavigation/SideNavigation.labels';
import { DEFAULT_LABELS as skeletonGroup } from '../Skeleton/SkeletonGroup.labels';
import { DEFAULT_LABELS as skipNav } from '../SkipNav/SkipNav.labels';
import { DEFAULT_SLIDE_BUTTON_LABELS as slideButton } from '../SlideButton/SlideButton.labels';
import { DEFAULT_SNACKBAR_PROVIDER_LABELS as snackbar } from '../Snackbar/Snackbar.labels';
import { DEFAULT_LABELS as spinner } from '../Spinner/Spinner.labels';
import { DEFAULT_LABELS as stepper } from '../Stepper/Stepper.labels';
import { DEFAULT_LABELS as systemBanner } from '../SystemBanner/SystemBanner.labels';
import { DEFAULT_TABLE_COLUMN_FILTER_LABELS as tableColumnFilter } from '../Table/TableColumnFilter.labels';
import { DEFAULT_LABELS as tag } from '../Tag/Tag.labels';
import { TAG_GROUP_WORDS as tagGroup } from '../TagGroup/TagGroup.labels';
import { DEFAULT_TEXTAREA_LABELS as textarea } from '../Textarea/Textarea.labels';
import { DEFAULT_LABELS as tile } from '../Tile/Tile.labels';
import { TIMEPICKER_WORDS as timepicker } from '../Timepicker/Timepicker.labels';
import { DEFAULT_TIMEZONE_PICKER_LABELS as timezonePicker } from '../TimezonePicker/TimezonePicker.labels';
import { DEFAULT_PROVIDER_LABELS, DEFAULT_TOAST_LABELS } from '../Toast/Toast.labels';
import { DEFAULT_LABELS as tooltip } from '../Tooltip/Tooltip.labels';
import { DEFAULT_TOUR_LABELS as tour } from '../Tour/Tour.labels';
import type { Locale } from './types';

/** Every built-in word in English. Start a translation from this. */
const en_US: Locale = {
  aiChat,
  aiStart,
  aiIntro,
  aiLauncher,
  aiFeedback,
  aiMessage,
  aiPrompt,
  aiSuggestions,
  aiSource,
  alert,
  appNavBar,
  avatar,
  avatarGroup,
  banner,
  bottomNavigation,
  breadcrumbs,
  buttonTimed,
  calendar,
  card,
  carousel,
  charts,
  combobox,
  countdown,
  countryPicker,
  datatable,
  datepicker,
  dialog,
  dndList,
  drawer,
  durationPicker,
  emptyState,
  fileupload,
  fileUploaderBasic,
  formControl,
  formCounter,
  headerNavigation,
  input,
  link,
  list,
  locationDot,
  mapControls,
  mapMarker,
  menu,
  messageCard,
  mobileHeader,
  modal,
  notification,
  pageControl,
  pagination,
  paymentCard,
  paymentCardCode,
  paymentCardExpiry,
  phoneInput,
  pinCode,
  placeMarker,
  progressBar,
  progressCircle,
  progressSteps,
  rangeSlider,
  rating,
  searchField,
  sectionHeading,
  select,
  sheet,
  sideNavigation,
  skeletonGroup,
  skipNav,
  slideButton,
  snackbar,
  spinner,
  stepper,
  systemBanner,
  tableColumnFilter,
  tag,
  tagGroup,
  textarea,
  tile,
  timepicker,
  timezonePicker,
  toast: { ...DEFAULT_TOAST_LABELS, ...DEFAULT_PROVIDER_LABELS },
  tooltip,
  tour,
  unsavedChanges,
};

export default en_US;
