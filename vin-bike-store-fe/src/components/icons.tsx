/**
 * Central icon set for the whole app (Phosphor Icons).
 *
 * Every component imports icons from here — never from an icon package directly —
 * so the visual style (library, default weight, size) is controlled in one place.
 * Export names are semantic (Plus, Trash2, ChevronDown…) and map to Phosphor glyphs.
 *
 * Works in both Server and Client Components (uses Phosphor's SSR build).
 */
import { forwardRef, type ComponentType } from 'react';
import type { IconProps as PhosphorProps, IconWeight } from '@phosphor-icons/react';
import {
  ArchiveIcon, ArrowCounterClockwiseIcon, ArrowLeftIcon, ArrowRightIcon, ArrowSquareOutIcon, ArrowsClockwiseIcon, ArrowsOutIcon, ArrowUUpLeftIcon,
  ArrowUUpRightIcon, BookOpenIcon, CalendarBlankIcon, CalendarDotsIcon, CameraIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, ChatCircleDotsIcon,
  CheckCircleIcon, CheckIcon, ChecksIcon, CircleNotchIcon, ClipboardTextIcon, ClockCounterClockwiseIcon, ClockIcon, CodeIcon, CopyIcon, DotsThreeIcon,
  EyeIcon, EyeSlashIcon, FileTextIcon, FloppyDiskIcon, FunnelIcon, GaugeIcon, GearSixIcon, ImageSquareIcon, InfoIcon, LightbulbIcon, LightningIcon,
  LinkSimpleIcon, ListBulletsIcon, ListIcon, MagnifyingGlassIcon, MapPinIcon, MopedIcon, NewspaperIcon, PackageIcon, PaletteIcon, PaperPlaneTiltIcon,
  PencilSimpleIcon, PhoneCallIcon, PhoneIcon, PlusIcon, QuotesIcon, ShareNetworkIcon, ShieldCheckIcon, SignOutIcon, SlidersHorizontalIcon, SparkleIcon,
  SquaresFourIcon, StackIcon, StarIcon, TableIcon, TextBIcon, TextHThreeIcon, TextHTwoIcon, TrashIcon, TrayIcon, UploadSimpleIcon, WarningCircleIcon,
  WarningIcon, XIcon, ImageBrokenIcon, TagIcon,
} from '@phosphor-icons/react/ssr';

/** Default stroke style for every icon in the app. */
const DEFAULT_WEIGHT: IconWeight = 'regular';

export type IconProps = PhosphorProps & {
  /** Compatibility with stroke-based APIs: >= 2.5 renders the bold weight. */
  strokeWidth?: number | string;
};
export type IconComponent = ComponentType<IconProps>;

type PhosphorIcon = ComponentType<PhosphorProps>;

function make(Base: PhosphorIcon, name: string) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(({ strokeWidth, weight, size = 24, ...rest }, ref) => (
    <Base
      ref={ref}
      size={size}
      weight={weight ?? (Number(strokeWidth) >= 2.5 ? 'bold' : DEFAULT_WEIGHT)}
      aria-hidden={rest['aria-label'] || rest.alt ? undefined : true}
      {...rest}
    />
  ));
  Icon.displayName = name;
  return Icon;
}

// Navigation & layout
export const Menu = make(ListIcon, 'Menu');
export const X = make(XIcon, 'X');
export const ChevronDown = make(CaretDownIcon, 'ChevronDown');
export const ChevronLeft = make(CaretLeftIcon, 'ChevronLeft');
export const ChevronRight = make(CaretRightIcon, 'ChevronRight');
export const ArrowLeft = make(ArrowLeftIcon, 'ArrowLeft');
export const ArrowRight = make(ArrowRightIcon, 'ArrowRight');
export const ExternalLink = make(ArrowSquareOutIcon, 'ExternalLink');
export const MoreHorizontal = make(DotsThreeIcon, 'MoreHorizontal');
export const Maximize2 = make(ArrowsOutIcon, 'Maximize2');
export const LayoutDashboard = make(SquaresFourIcon, 'LayoutDashboard');
export const Layers = make(StackIcon, 'Layers');
export const Settings = make(GearSixIcon, 'Settings');
export const LogOut = make(SignOutIcon, 'LogOut');

// Actions
export const Plus = make(PlusIcon, 'Plus');
export const Pencil = make(PencilSimpleIcon, 'Pencil');
export const Trash2 = make(TrashIcon, 'Trash2');
export const Archive = make(ArchiveIcon, 'Archive');
export const Save = make(FloppyDiskIcon, 'Save');
export const Copy = make(CopyIcon, 'Copy');
export const Share2 = make(ShareNetworkIcon, 'Share2');
export const Send = make(PaperPlaneTiltIcon, 'Send');
export const Upload = make(UploadSimpleIcon, 'Upload');
export const ImagePlus = make(ImageSquareIcon, 'ImagePlus');
export const ImageOff = make(ImageBrokenIcon, 'ImageOff');
export const Camera = make(CameraIcon, 'Camera');
export const RefreshCw = make(ArrowsClockwiseIcon, 'RefreshCw');
export const RotateCcw = make(ArrowCounterClockwiseIcon, 'RotateCcw');
export const Undo2 = make(ArrowUUpLeftIcon, 'Undo2');
export const Redo2 = make(ArrowUUpRightIcon, 'Redo2');
export const Search = make(MagnifyingGlassIcon, 'Search');
export const SearchX = make(MagnifyingGlassIcon, 'SearchX');
export const Filter = make(FunnelIcon, 'Filter');
export const SlidersHorizontal = make(SlidersHorizontalIcon, 'SlidersHorizontal');
export const Eye = make(EyeIcon, 'Eye');
export const EyeOff = make(EyeSlashIcon, 'EyeOff');

// Status & feedback
export const Check = make(CheckIcon, 'Check');
export const CheckCheck = make(ChecksIcon, 'CheckCheck');
export const CheckCircle2 = make(CheckCircleIcon, 'CheckCircle2');
export const AlertCircle = make(WarningCircleIcon, 'AlertCircle');
export const CircleAlert = make(WarningCircleIcon, 'CircleAlert');
export const TriangleAlert = make(WarningIcon, 'TriangleAlert');
export const Info = make(InfoIcon, 'Info');
export const Loader2 = make(CircleNotchIcon, 'Loader2');
export const LoaderCircle = make(CircleNotchIcon, 'LoaderCircle');
export const Inbox = make(TrayIcon, 'Inbox');
export const Star = make(StarIcon, 'Star');
export const Sparkles = make(SparkleIcon, 'Sparkles');
export const ShieldCheck = make(ShieldCheckIcon, 'ShieldCheck');
export const Zap = make(LightningIcon, 'Zap');
export const Lightbulb = make(LightbulbIcon, 'Lightbulb');

// Domain
export const Bike = make(MopedIcon, 'Bike');
export const Package = make(PackageIcon, 'Package');
export const PackageSearch = make(PackageIcon, 'PackageSearch');
export const ClipboardList = make(ClipboardTextIcon, 'ClipboardList');
export const Newspaper = make(NewspaperIcon, 'Newspaper');
export const FileText = make(FileTextIcon, 'FileText');
export const BookOpen = make(BookOpenIcon, 'BookOpen');
export const History = make(ClockCounterClockwiseIcon, 'History');
export const Gauge = make(GaugeIcon, 'Gauge');
export const Palette = make(PaletteIcon, 'Palette');
export const Tag = make(TagIcon, 'Tag');
export const Phone = make(PhoneIcon, 'Phone');
export const PhoneCall = make(PhoneCallIcon, 'PhoneCall');
export const MessageCircle = make(ChatCircleDotsIcon, 'MessageCircle');
export const MapPin = make(MapPinIcon, 'MapPin');
export const Calendar = make(CalendarBlankIcon, 'Calendar');
export const CalendarDays = make(CalendarDotsIcon, 'CalendarDays');
export const Clock = make(ClockIcon, 'Clock');
export const Clock3 = make(ClockIcon, 'Clock3');

// Editor
export const Bold = make(TextBIcon, 'Bold');
export const Heading2 = make(TextHTwoIcon, 'Heading2');
export const Heading3 = make(TextHThreeIcon, 'Heading3');
export const List = make(ListBulletsIcon, 'List');
export const Quote = make(QuotesIcon, 'Quote');
export const Link2 = make(LinkSimpleIcon, 'Link2');
export const Table2 = make(TableIcon, 'Table2');
export const Code2 = make(CodeIcon, 'Code2');
