import { ReactNode } from "react";
import {
  BbdcService,
  CdcLessonsService,
  CdcService,
  CdcSimulatorService,
  CdcTestsService,
  GoogleAnalyticsEvent,
  JapanVisaType,
  Routes,
  SavingsAccountsSortKey,
  SortDirection,
  SsdcService,
  SsdcTestsService,
  SubscriptionTopic,
  TelegramChannel,
  TopicTitle,
} from "./enums";

export type SubscriptionTopics = Array<SubscriptionTopic>;
export type Subscription = {
  user: {
    email: string;
  };
  topics: SubscriptionTopics;
};

export type TelegramPublicChannel = {
  id: TelegramChannel;
  title: string;
  description: ReactNode;
  topicRoute?: Routes;
};
export type TelegramPublicChannels = Array<TelegramPublicChannel>;

export type NotificationSetting = {
  id: SubscriptionTopic;
  title: string;
  description: ReactNode;
  topicRoute?: Routes;
  hasTelegramChannel?: boolean;
};
export type NotificationSettings = Array<NotificationSetting>;

export type EventSubscribeFormSubmit = {
  event: GoogleAnalyticsEvent.SUBSCRIBE_FORM_SUBMIT;
  buttonText: string;
};

export type EventUnsubscribeFormSubmit = {
  event: GoogleAnalyticsEvent.UNSUBSCRIBE_FORM_SUBMIT;
  buttonText: string;
};

export type EventTopicClick = {
  event: GoogleAnalyticsEvent.TOPIC_CLICK;
  topicTitle: string;
  linkText?: string;
  linkUrl: string;
};

export type EventTopicPageClick = {
  event: GoogleAnalyticsEvent.TOPIC_PAGE_CLICK;
  topicTitle: string;
  linkText: string;
  linkUrl: string;
};

export type EventToastOpen = {
  event: GoogleAnalyticsEvent.TOAST_OPEN;
  toastTitle: string;
  buttonText: string;
};

export type EventToastClose = {
  event: GoogleAnalyticsEvent.TOAST_CLOSE;
  toastTitle: string;
  buttonText: string;
};

export type EventToastClick = {
  event: GoogleAnalyticsEvent.TOAST_CLICK;
  toastTitle: string;
  buttonText: string;
};

export type EventScrollClick = {
  event: GoogleAnalyticsEvent.SCROLL_CLICK;
  buttonText: string;
};

export type DepositRate = {
  tenure: number;
  rate: number;
  previousRate?: number;
  bank: string;
  minDeposit: number;
  endDate: string;
  link: string;
  isNotFixedDeposit?: boolean;
};

export type DepositRates = Array<DepositRate>;

export type DepositRatesInfo = {
  items: DepositRates;
  updatedAt: string;
};

export type DepositRatesChartDataPoint = {
  date: string;
  [bank: string]: string | number;
};

export type DepositRatesChartConfigEntry = {
  label: string;
};

export type DepositRatesChartData = {
  chartData: Array<DepositRatesChartDataPoint>;
  chartConfig: Record<string, DepositRatesChartConfigEntry>;
};

export type ChartTooltipPayloadItem = {
  value?: number | string;
  dataKey?: string | number;
  color?: string;
  name?: string;
};

export type Flight = {
  id: string;
  shareUrl: string;
  destinationCityCode: string;
  destinationCityName: string;
  currency: string;
  price: number;
  previousPrice?: number;
  departureDate: string;
  returnDate: string;
  isNoLongerAvailable?: boolean;
};

export type Flights = Array<Flight>;

export type FlightsInfo = {
  items: Flights;
  updatedAt: string;
};

export type FlightPriceChartDataPoint = {
  date: string;
  price: number;
};

export type FlightPriceChartConfigEntry = {
  label: string;
};

export type FlightPriceChartData = {
  chartData: Array<FlightPriceChartDataPoint>;
  chartConfig: Record<string, FlightPriceChartConfigEntry>;
  destinationCityName: string;
  currency: string;
};

export type CoeBidding = {
  category: string;
  title: string;
  quota: number;
  qp: number;
  previousQp?: number;
  pqp: number;
  previousPqp?: number;
};

export type CoeBiddings = Array<CoeBidding>;

export type CoeBiddingsInfo = {
  items: CoeBiddings;
  updatedAt: string;
};

export type TrainTimeSlot = {
  id: string;
  date: string;
  day: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  slotsCount: number;
  bookingLink: string;
};

export type TrainTimeSlots = Array<TrainTimeSlot>;

export type TrainTimeSlotsInfo = {
  items: TrainTimeSlots;
  updatedAt: string;
  lastAvailableDate: string;
};

export type JapanVisaSlotsDatesMap = Record<JapanVisaType, string>;

export type JapanVisaSlotsInfoItem = {
  type: JapanVisaType;
  title: string;
  lastAvailableDate: string;
  topicLink: string;
  topicTitle:
    | TopicTitle.JapanVisaTourism
    | TopicTitle.JapanVisaBusiness
    | TopicTitle.JapanVisaOthers;
};
export type JapanVisaSlotsInfoItems = Array<JapanVisaSlotsInfoItem>;

export type CdcSlotsDatesMap = Record<CdcService, string>;

export type CdcSlotsDatesInfo = {
  datesMap: CdcSlotsDatesMap;
  updatedAt: string;
};

export type CdcSlotsInfo = {
  service: CdcService;
  title: string;
  lastAvailableDate: string;
  telegramChannel:
    | TelegramChannel.CdcEyesightTest
    | TelegramChannel.CdcCounterServices;
  topicTitle: TopicTitle.CdcEyesightTest | TopicTitle.CdcCounterServices;
};
export type CdcSlotsInfoItems = Array<CdcSlotsInfo>;

export type CdcLessonSlotsDatesMap = Record<CdcLessonsService, string>;

export type CdcLessonSlotsDatesInfo = {
  datesMap: CdcLessonSlotsDatesMap;
  updatedAt: string;
};

export type CdcLessonSlotsInfo = {
  service: CdcLessonsService;
  title: string;
  lastAvailableDate: string;
  telegramChannel:
    | TelegramChannel.CdcLessonsAutoCar
    | TelegramChannel.CdcLessonsAutoCarTampines
    | TelegramChannel.CdcLessonsManualCar;
  topicTitle:
    | TopicTitle.CdcPracticalLessonSlotsAuto
    | TopicTitle.CdcPracticalLessonSlotsAutoTampines
    | TopicTitle.CdcPracticalLessonSlotsManual;
};
export type CdcLessonSlotsInfoItems = Array<CdcLessonSlotsInfo>;

export type CdcLessonRelease = {
  service: CdcLessonsService.AUTO_CAR | CdcLessonsService.MANUAL_CAR;
  slotsCount: number;
  earliestDate?: string;
  detectedAt: string;
};

export type CdcLessonReleasesInfo = {
  items: Array<CdcLessonRelease>;
};

export type CdcClass2LessonSlotsInfo = {
  service: CdcLessonsService;
  title: string;
  lastAvailableDate: string;
};
export type CdcClass2SlotsInfoItems = Array<CdcClass2LessonSlotsInfo>;

export type CdcTestSlotsDatesMap = Record<CdcTestsService, string>;

export type CdcTestSlotsInfo = {
  service: CdcTestsService;
  title: string;
  lastAvailableDate: string;
  telegramChannel:
    | TelegramChannel.CdcTestsPrivate
    | TelegramChannel.CdcTestsAutoCar
    | TelegramChannel.CdcTestsManualCar
    | TelegramChannel.CdcTestsClass2B;
  topicTitle:
    | TopicTitle.CdcPracticalTestSlotsPrivate
    | TopicTitle.CdcPracticalTestSlotsAuto
    | TopicTitle.CdcPracticalTestSlotsManual
    | TopicTitle.CdcPracticalTestSlotsClass2B;
};
export type CdcTestSlotsInfoItems = Array<CdcTestSlotsInfo>;

export type CdcSimulatorSlotsDatesMap = Record<CdcSimulatorService, string>;

export type CdcSimulatorSlotsInfo = {
  service: CdcSimulatorService;
  title: string;
  lastAvailableDate: string;
  telegramChannel:
    | TelegramChannel.CdcSimulatorBike
    | TelegramChannel.CdcSimulatorCar;
  topicTitle:
    | TopicTitle.CdcSimulatorCourseSlotsBike
    | TopicTitle.CdcSimulatorCourseSlotsCar;
};
export type CdcSimulatorSlotsInfoItems = Array<CdcSimulatorSlotsInfo>;

export type SsdcSlotsDatesMap = Record<SsdcService, string>;

export type SsdcSlotsInfo = {
  service: SsdcService;
  title: string;
  lastAvailableDate: string;
  topicLink: string;
  topicTitle:
    | TopicTitle.SsdcPracticalLessonBooking
    | TopicTitle.SsdcPrivateLearners
    | TopicTitle.SsdcEnrolmentWeekend
    | TopicTitle.SsdcOtherCoursesEnrolment
    | TopicTitle.SsdcForeignLicenceWeekend;
};
export type SsdcSlotsInfoItems = Array<SsdcSlotsInfo>;

export type SsdcTestSlotsDatesMap = Record<SsdcTestsService, string>;

export type SsdcTestSlotsDatesInfo = {
  datesMap: SsdcTestSlotsDatesMap;
  updatedAt: string;
};

export type SsdcTestSlotsInfo = {
  service: SsdcTestsService;
  title: string;
  lastAvailableDate: string;
  telegramChannel:
    | TelegramChannel.SsdcTestsPrivate
    | TelegramChannel.SsdcTestsAutoCar
    | TelegramChannel.SsdcTestsManualCar;
  topicTitle:
    | TopicTitle.SsdcPracticalTestSlotsPrivate
    | TopicTitle.SsdcPracticalTestSlotsAuto
    | TopicTitle.SsdcPracticalTestSlotsManual;
};
export type SsdcTestSlotsInfoItems = Array<SsdcTestSlotsInfo>;

export type BbdcSlotsDatesMap = Record<BbdcService, string>;

export type BbdcSlotsInfo = {
  service: BbdcService;
  title: string;
  lastAvailableDate: string;
  calendarLink: string;
};
export type BbdcSlotsInfoItems = Array<BbdcSlotsInfo>;

export type TravelDeal = {
  title: string;
  description: string;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  link: string;
  duration: string;
};
export type TravelDeals = Array<TravelDeal>;
export type TravelDealInfo = {
  items: TravelDeals;
  updatedAt: string;
  lastAvailableAt: string;
};

export type FacilitySlot = {
  id: string;
  date: string;
  time: string;
  bookingLink: string;
};

export type FacilitySlots = Array<FacilitySlot>;

export type FacilitySlotsInfo = {
  items: FacilitySlots;
  updatedAt: string;
  lastAvailableDate: string;
};

export type DonationTestimonial = {
  firstName: string;
  lastName: string;
  message: string;
  date: string;
};
export type DonationTestimonials = Array<DonationTestimonial>;

export type Facility = {
  id: string;
  name: string;
  operatingStatus: string;
  isOperating: boolean;
  previousOperatingStatus?: string;
  dpaStatus: string | null;
  previousDpaStatus?: string;
  fsStatus: string | null;
  previousFsStatus?: string;
  standByTime: string | false;
  standByTimeNum: number;
  lastUpdatedTime: string;
};
export type Facilities = Array<Facility>;
export type ThemeParkInfo = {
  items: Facilities;
  updatedAt: string;
};

export type LotteryJackpotInfo = {
  prize: number;
  drawDate: string;
  hasDrawn: boolean;
  resultsLink: string;
};

export type LotteryDraw = {
  drawNumber: number;
  drawDate: string;
  group1Prize: number;
  group1Winners: number;
};

export type LotteryDrawsInfo = {
  items: Array<LotteryDraw>;
};

export type Movie = {
  title: string;
  language: string;
  genres: Array<string>;
  link: string;
  rating: string;
  year: number;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
};
export type Movies = Array<Movie>;

export type MoviesInfo = {
  items: Movies;
  updatedAt: string;
};

export type Concert = {
  id: string;
  dateTime: string;
  title: string;
  venue: string;
  imageUrl: string;
  bookingLink: string;
};

export type ConcertsInfo = {
  items: Array<Concert>;
  updatedAt: string;
};

export type RestaurantSlot = {
  tableName: string;
  mealTypeName: string;
  slotsCount: number;
  earliestDate: string;
  link: string;
};

export type RestaurantSlots = Array<RestaurantSlot>;

export type RestaurantSlotsInfo = {
  items: RestaurantSlots;
  updatedAt: string;
  lastAvailableDate: string;
};

export type EventItem = {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  address: string;
  area: string;
  link: string;
};

export type EventItems = Array<EventItem>;

export type EventsInfo = {
  items: EventItems;
  updatedAt: string;
};

export type Announcement = {
  title: string;
  date: string;
  description?: string;
  imageUrl?: string;
  link: string;
};

export type Announcements = Array<Announcement>;

export type AnnouncementsInfo = {
  items: Announcements;
  updatedAt: string;
};

export type MilesPerDollar = {
  local: number;
  overseas: number;
  bonusCategories?: string;
};

export type MinimumAnnualIncome = {
  currency: "SGD";
  locals?: number;
  foreigners?: number;
  notes?: string;
};

export type MilesCreditCard = {
  id: string;
  bank: string;
  name: string;
  tier: string;
  milesBonus: number;
  previousMilesBonus?: number;
  milesBonusDescription: string;
  milesPerDollar: MilesPerDollar;
  annualFee: number;
  annualFeeWaiver?: string;
  minimumAnnualIncome?: MinimumAnnualIncome;
  promoEndDate: string;
  link: string;
};

export type MilesCreditCards = Array<MilesCreditCard>;

export type MilesCreditCardsInfo = {
  items: MilesCreditCards;
  updatedAt: string;
};

export type SavingsRateTier = {
  upTo: number | null;
  rate: number;
};

export type SavingsRequirements = {
  details: string;
  salary?: number;
  spend?: number;
  spendBelow?: number;
  totalTransactionsMin?: number;
  totalTransactionsBelow?: number;
  monthlySavingsIncrease?: number;
  minimumBalance?: number;
  eligibleCards?: string;
};

export type SavingsRoute = {
  id: string;
  requirements: SavingsRequirements;
  tiers: Array<SavingsRateTier>;
  referenceBalance: number;
  annualisedRate: number;
  effectiveFrom?: string;
  effectiveTo?: string;
};

export type SavingsAccount = {
  id: string;
  bank: string;
  name: string;
  link: string;
  sourceLinks: Array<string>;
  minimumBalance: number;
  fallBelowFee: number;
  feeDetails: string;
  verifiedAt: string;
  routes: Array<SavingsRoute>;
  upcomingRoutes: Array<SavingsRoute>;
};

export type SavingsAccountsInfo = {
  items: Array<SavingsAccount>;
  updatedAt: string;
};

export type SavingsAccountsSort = {
  key: SavingsAccountsSortKey;
  direction: SortDirection;
};
