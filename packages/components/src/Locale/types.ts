import type { AiChatLabels, AiStartLabels, AiIntroLabels, AiLauncherLabels } from '../AiChat/AiChat.labels';
import type { AiFeedbackLabels } from '../AiFeedback/AiFeedback.labels';
import type { AiMessageLabels } from '../AiMessage/AiMessage.labels';
import type { AiPromptLabels, AiSuggestionsLabels } from '../AiPrompt/AiPrompt.labels';
import type { AiSourceLabels } from '../AiSource/AiSource.labels';
import type { AlertLabels } from '../Alert/Alert.labels';
import type { AppNavBarLabels } from '../AppNavBar/AppNavBar.labels';
import type { AvatarLabels } from '../Avatar/Avatar.labels';
import type { AvatarGroupWords } from '../AvatarGroup/AvatarGroup.labels';
import type { BannerLabels } from '../Banner/Banner.labels';
import type { BottomNavigationLabels } from '../BottomNavigation/BottomNavigation.labels';
import type { BreadcrumbsWords } from '../Breadcrumbs/Breadcrumbs.labels';
import type { ButtonTimedLabels } from '../ButtonTimed/ButtonTimed.labels';
import type { CalendarLabels } from '../Calendar/Calendar.labels';
import type { CardLabels } from '../Card/Card.labels';
import type { CarouselLabels } from '../Carousel/Carousel.labels';
import type { ChartLabels } from '../Charts/Charts.labels';
import type { ComboboxWords } from '../Combobox/Combobox.labels';
import type { CountryPickerWords } from '../CountryPicker/CountryPicker.labels';
import type { DataTableLabels } from '../DataTable/DataTable.labels';
import type { DatepickerWords } from '../Datepicker/Datepicker.labels';
import type { DialogWords } from '../Dialog/Dialog.labels';
import type { DndListLabels } from '../DndList/DndList.labels';
import type { DrawerLabels } from '../Drawer/Drawer.labels';
import type { DurationPickerLabels } from '../DurationPicker/DurationPicker.labels';
import type { EmptyStateLabels } from '../EmptyState/EmptyState.labels';
import type { FileUploadLabels } from '../FileUpload/FileUpload.labels';
import type { FileUploaderBasicWords } from '../FileUploaderBasic/FileUploaderBasic.labels';
import type { FormControlLabels, FormCounterLabels } from '../FormControl/FormControl.labels';
import type { HeaderNavigationWords } from '../HeaderNavigation/HeaderNavigation.labels';
import type { InputLabels } from '../Input/Input.labels';
import type { LinkLabels } from '../Link/Link.labels';
import type { ListLabels } from '../List/List.labels';
import type { LocationDotLabels } from '../LocationDot/LocationDot.labels';
import type { MapControlsLabels } from '../MapControls/MapControls.labels';
import type { MapMarkerLabels } from '../MapMarker/MapMarker.labels';
import type { MenuLabels } from '../Menu/Menu.labels';
import type { MessageCardLabels } from '../MessageCard/MessageCard.labels';
import type { MobileHeaderWords } from '../MobileHeader/MobileHeader.labels';
import type { ModalLabels } from '../Modal/Modal.labels';
import type { NotificationWords } from '../Notification/Notification.labels';
import type { UnsavedChangesLabels } from '../OverlayCloseButton/OverlayCloseButton.labels';
import type { PageControlLabels } from '../PageControl/PageControl.labels';
import type { PaginationLabels } from '../Pagination/Pagination.labels';
import type { PaymentCardWords } from '../PaymentCard/PaymentCard.labels';
import type { PaymentCardCodeWords } from '../PaymentCardCode/PaymentCardCode.labels';
import type { PaymentCardExpiryWords } from '../PaymentCardExpiry/PaymentCardExpiry.labels';
import type { PhoneInputLabels } from '../PhoneInput/PhoneInput.labels';
import type { PinCodeLabels } from '../PinCode/PinCode.labels';
import type { PlaceMarkerLabels } from '../PlaceMarker/PlaceMarker.labels';
import type { ProgressBarLabels } from '../ProgressBar/ProgressBar.labels';
import type { CountdownLabels, ProgressLabels } from '../ProgressCircle/ProgressCircle.labels';
import type { ProgressStepsLabels } from '../ProgressSteps/ProgressSteps.labels';
import type { RangeSliderLabels } from '../RangeSlider/RangeSlider.labels';
import type { RatingLabels } from '../Rating/Rating.labels';
import type { SearchFieldLabels } from '../SearchField/SearchField.labels';
import type { SectionHeadingLabels } from '../SectionHeading/SectionHeading.labels';
import type { SelectWords } from '../Select/Select.labels';
import type { SheetLabels } from '../Sheet/Sheet.labels';
import type { SideNavigationWords } from '../SideNavigation/SideNavigation.labels';
import type { SkeletonGroupLabels } from '../Skeleton/SkeletonGroup.labels';
import type { SkipNavLabels } from '../SkipNav/SkipNav.labels';
import type { SlideButtonLabels } from '../SlideButton/SlideButton.labels';
import type { SnackbarProviderLabels } from '../Snackbar/Snackbar.labels';
import type { SpinnerLabels } from '../Spinner/Spinner.labels';
import type { StepperLabels } from '../Stepper/Stepper.labels';
import type { SystemBannerLabels } from '../SystemBanner/SystemBanner.labels';
import type { TableColumnFilterLabels } from '../Table/TableColumnFilter.labels';
import type { TagLabels } from '../Tag/Tag.labels';
import type { TagGroupWords } from '../TagGroup/TagGroup.labels';
import type { TextareaLabels } from '../Textarea/Textarea.labels';
import type { TileLabels } from '../Tile/Tile.labels';
import type { TimepickerWords } from '../Timepicker/Timepicker.labels';
import type { TimezonePickerLabels } from '../TimezonePicker/TimezonePicker.labels';
import type { ToastLabels, ToastProviderLabels } from '../Toast/Toast.labels';
import type { TooltipLabels } from '../Tooltip/Tooltip.labels';
import type { TourLabels } from '../Tour/Tour.labels';

/**
 * Every word that is built into the components, also those that only screen readers say. There is
 * one part for each component. To translate them, copy `en_US`, write your words, and give them to
 * `AppProvider` or `LocaleProvider`. What a word is for is in the notes of each part.
 *
 * Dates, countries and units are not here. They follow the `lang` of the page.
 * See decisions/0054-keep-every-word-in-one-list.md.
 */
export interface Locale {
  aiChat: AiChatLabels;
  aiStart: AiStartLabels;
  aiIntro: AiIntroLabels;
  aiLauncher: AiLauncherLabels;
  aiFeedback: AiFeedbackLabels;
  /** `ai` is also the word of `AiLabel`. */
  aiMessage: AiMessageLabels;
  aiPrompt: AiPromptLabels;
  aiSuggestions: AiSuggestionsLabels;
  /** Also for `AiSourceList`. */
  aiSource: AiSourceLabels;
  alert: AlertLabels;
  appNavBar: AppNavBarLabels;
  avatar: AvatarLabels;
  avatarGroup: AvatarGroupWords;
  banner: BannerLabels;
  bottomNavigation: BottomNavigationLabels;
  breadcrumbs: BreadcrumbsWords;
  buttonTimed: ButtonTimedLabels;
  /** Also for the calendar of `Datepicker` and `DateRangePicker`. */
  calendar: CalendarLabels;
  /** For `CardHeader` and `CardMedia`. */
  card: CardLabels;
  carousel: CarouselLabels;
  /** For every chart. */
  charts: ChartLabels;
  /** Also for `CountryPicker`, except its placeholder. */
  combobox: ComboboxWords;
  countdown: CountdownLabels;
  countryPicker: CountryPickerWords;
  /** Also for `TableLoadingRows` and `useTableData`. */
  datatable: DataTableLabels;
  /** Also for `DateRangePicker`. The words of the calendar in them are in `calendar`. */
  datepicker: DatepickerWords;
  dialog: DialogWords;
  dndList: DndListLabels;
  drawer: DrawerLabels;
  /** The units are in the language of the page, so `units` can stay empty. */
  durationPicker: DurationPickerLabels;
  emptyState: EmptyStateLabels;
  fileupload: FileUploadLabels;
  fileUploaderBasic: FileUploaderBasicWords;
  /** For `FormLabel`. */
  formControl: FormControlLabels;
  formCounter: FormCounterLabels;
  headerNavigation: HeaderNavigationWords;
  input: InputLabels;
  link: LinkLabels;
  list: ListLabels;
  locationDot: LocationDotLabels;
  mapControls: MapControlsLabels;
  mapMarker: MapMarkerLabels;
  /** Also for `MenuButton`. */
  menu: MenuLabels;
  messageCard: MessageCardLabels;
  mobileHeader: MobileHeaderWords;
  modal: ModalLabels;
  notification: NotificationWords;
  pageControl: PageControlLabels;
  pagination: PaginationLabels;
  paymentCard: PaymentCardWords;
  paymentCardCode: PaymentCardCodeWords;
  paymentCardExpiry: PaymentCardExpiryWords;
  phoneInput: PhoneInputLabels;
  pinCode: PinCodeLabels;
  placeMarker: PlaceMarkerLabels;
  progressBar: ProgressBarLabels;
  progressCircle: ProgressLabels;
  progressSteps: ProgressStepsLabels;
  rangeSlider: RangeSliderLabels;
  rating: RatingLabels;
  searchField: SearchFieldLabels;
  sectionHeading: SectionHeadingLabels;
  select: SelectWords;
  sheet: SheetLabels;
  sideNavigation: SideNavigationWords;
  skeletonGroup: SkeletonGroupLabels;
  skipNav: SkipNavLabels;
  slideButton: SlideButtonLabels;
  snackbar: SnackbarProviderLabels;
  spinner: SpinnerLabels;
  stepper: StepperLabels;
  systemBanner: SystemBannerLabels;
  tableColumnFilter: TableColumnFilterLabels;
  tag: TagLabels;
  tagGroup: TagGroupWords;
  textarea: TextareaLabels;
  tile: TileLabels;
  timepicker: TimepickerWords;
  timezonePicker: TimezonePickerLabels;
  /** For a toast, and for the place where they show. */
  toast: ToastLabels & ToastProviderLabels;
  tooltip: TooltipLabels;
  tour: TourLabels;
  /** The question before `Modal`, `Drawer` and `Sheet` lose changes. */
  unsavedChanges: UnsavedChangesLabels;
}

/** Any part of the list. What you leave out stays in English. */
export type PartialLocale = { [Section in keyof Locale]?: PartialWords<Locale[Section]> };

/** Words are text, functions that give text, or a list of them. Some come in groups. */
export type PartialWords<Words> = {
  [Key in keyof Words]?: Words[Key] extends string | ((...args: never[]) => string) | readonly string[] | undefined
    ? Words[Key]
    : PartialWords<Words[Key]>;
};

/** Names from before the list was complete. They still work, and will go. */
export interface OldLocale {
  /** @deprecated Use `dismiss`. */
  alert?: { close?: string };
  /** @deprecated Use `loading`. */
  datatable?: { loadingState?: string };
  /** @deprecated Use `calendar`. */
  datepicker?: { previousMonth?: string; nextMonth?: string };
  /** @deprecated Use `previousPage`, `nextPage` and `ofPages`. */
  pagination?: { prev?: string; next?: string; preposition?: string };
  /** @deprecated Use `dismiss`. */
  toast?: { close?: string };
}
