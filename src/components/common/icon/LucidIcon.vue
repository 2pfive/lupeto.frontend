<template>
  <component :is="icon" :stroke-width="strokeWidth" :style="{ width: size + 'px', height: size + 'px' }" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { HousePlug, User, Settings, Eye, Download, Trash2, Wallet, TrendingUpDown, ChartCandlestick, BanknoteX, LayoutDashboard, ArrowLeftRight, ChartBarBig, WalletMinimal, Undo2, ServerCog, Bolt
  ,NotepadTextDashed, Webhook, Search, Bell, ChevronDown, Calendar, RefreshCcw, SquarePlus, Plus, LayoutGrid, FlaskConical, Rocket, AlertTriangle, KeyRound,
  Mail, MessageCircle, CircleCheck, CircleX, ChevronLeft, ChevronRight, SlidersHorizontal, MoreVertical,
  Copy, PauseCircle, Play, ArrowLeft, ShoppingCart, Check,
  LockKeyhole,
  DatabaseZapIcon,
  UserRoundCog,
  Clock,
  Layers,
  Smartphone,
  Store,
  CreditCard,
  GraduationCap,
  Truck,
  Globe,
  TrendingUp,
  TrendingDown,
  SquareCheckBig,
  Timer,
  ShieldCheck,
  BadgeCheck,
  BadgeAlert,
  EyeOff,
  SquarePen,
  Power,
  Filter,
  Link,
  UserPlus
} from 'lucide-vue-next';

const icons = {
  HousePlug,
  User,
  Settings,
  Eye,
  Download,
  Trash2,
  Wallet,
  TrendingUpDown,
  ChartCandlestick,
  BanknoteX,
  LayoutDashboard,
  ArrowLeftRight,
  ChartBarBig,
  WalletMinimal,
  Undo2,
  ServerCog,
  Search,
  Bolt,
  NotepadTextDashed,
  Webhook,
  Bell,
  ChevronDown,
  Calendar,
  RefreshCcw,
  SquarePlus,
  Plus,
  LayoutGrid,
  FlaskConical,
  Rocket,
  AlertTriangle,
  KeyRound,
  Mail,
  MessageCircle,
  CircleCheck,
  CircleX,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  MoreVertical,
  Copy,
  PauseCircle,
  Play,
  ArrowLeft,
  ShoppingCart,
  Check,
  LockKeyhole,
  DatabaseZapIcon,
  UserRoundCog,
  Clock,
  Layers,
  Smartphone,
  Store,
  CreditCard,
  GraduationCap,
  Truck,
  Globe,
  TrendingUp,
  TrendingDown,
  SquareCheckBig,
  Timer,
  ShieldCheck,
  BadgeCheck,
  BadgeAlert,
  EyeOff,
  SquarePen,
  Power,
  Filter,
  Link,
  UserPlus
};

const props = withDefaults(defineProps<{
  name: keyof typeof icons;
  size?: number;
  strokeWidth?: number;
}>(), {
  strokeWidth: 2,
  size: 18,
});

const icon = computed(() => icons[props.name]);
</script>